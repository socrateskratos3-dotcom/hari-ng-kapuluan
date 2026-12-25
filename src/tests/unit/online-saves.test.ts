import { afterEach, describe, expect, it, vi } from 'vitest';
import { OnlineError, type KingdomServer, type Notes, type OnlineProblem } from '../../application/ports';
import { ServerClock } from '../../infrastructure/clock/server-clock';
import { OnlineSaves } from '../../infrastructure/online/online-saves';
import { Supabase } from '../../platform/web/supabase';
import type { SaveDocument } from '../../application/save-document';
import { fresh, repo } from '../fixtures/game';

const doc = (kahoy: number): SaveDocument => { const d = fresh(); return { ...d, economy: { ...d.economy, resources: { ...d.economy.resources, kahoy } } }; };
const kahoy = (d: SaveDocument | null): number | undefined => d?.economy.resources.kahoy;
const notes = (): Notes => { const m = new Map<string, string>(); return { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v), remove: (k) => void m.delete(k) }; };

/** The rules of supabase/setup.sql, for one account. */
function world() {
  const row = { save: null as string | null, revision: 0, device: '', savedBy: null as string | null };
  const net = { up: true, loseAnswer: false, sent: 0 };
  const server: KingdomServer = {
    open: async (device) => { if (!net.up) throw new OnlineError('offline'); row.device = device; return { ...row, nowUtcMs: 5 }; },
    save: async (device, revision, text) => {
      if (!net.up) throw new OnlineError('offline');
      if (row.device !== device || revision <= row.revision) throw new OnlineError('other_device');
      Object.assign(row, { save: text, revision, savedBy: device });
      net.sent++;
      if (net.loseAnswer) throw new OnlineError('offline');
      return { nowUtcMs: 5 };
    },
  };
  /** A browser: its saves and notes outlive the page. */
  const device = (name: string) => {
    const local = repo();
    const n = notes();
    return () => {
      const timers: { ms: number; f: () => void }[] = [];
      const ends: OnlineProblem[] = [];
      const saves = new OnlineSaves<SaveDocument>({ local, server, notes: n, playerId: 'p', device: name, heardTime: () => undefined, onEnd: (w) => ends.push(w),
        after: (ms, f) => { const t = { ms, f }; timers.push(t); return () => void timers.splice(timers.indexOf(t), 1); } });
      return { saves, timers, ends };
    };
  };
  return { row, net, device };
}

describe('online saves', () => {
  it('a new account starts empty, and its kingdom opens on another device', async () => {
    const w = world();
    const a = w.device('phone')();
    expect((await a.saves.open()).kingdom).toBeNull();
    await a.saves.save(doc(1));
    expect(a.saves.sync).toBe('pending');
    expect(await a.saves.flush()).toBe(true);
    expect(a.saves.sync).toBe('synced');
    expect(kahoy((await w.device('laptop')().saves.open()).kingdom)).toBe(1);
  });
  it('sends only the newest save, and not more often than needed', async () => {
    const w = world();
    const a = w.device('phone')();
    await a.saves.open();
    for (let i = 1; i <= 5; i++) await a.saves.save(doc(i));
    expect(a.timers).toHaveLength(1);
    a.timers.splice(0)[0]!.f();
    await vi.waitFor(() => expect(a.saves.sync).toBe('synced'));
    await a.saves.save(doc(6));
    expect(w.net.sent).toBe(1);
    expect(a.timers.map((t) => t.ms)).toEqual([20_000]);
  });
  it('progress made without a connection is kept and sent later, also after closing the page', async () => {
    const w = world();
    const phone = w.device('phone');
    const a = phone();
    await a.saves.open();
    await a.saves.save(doc(1));
    await a.saves.flush();
    w.net.up = false;
    await a.saves.save(doc(2));
    expect(await a.saves.flush()).toBe(false);
    expect(a.saves.sync).toBe('offline');
    expect(a.timers).toHaveLength(1); // tries again
    await expect(phone().saves.open()).rejects.toMatchObject({ problem: 'offline' });
    w.net.up = true;
    const b = phone();
    const { kingdom } = await b.saves.open();
    expect(kahoy(kingdom)).toBe(2);
    await b.saves.save(kingdom!);
    expect(await b.saves.flush()).toBe(true);
    expect(w.row).toMatchObject({ savedBy: 'phone', revision: 3 }); // the failed upload used a number
  });
  it('an upload whose answer was lost does not undo later progress', async () => {
    const w = world();
    const phone = w.device('phone');
    const a = phone();
    await a.saves.open();
    w.net.loseAnswer = true;
    await a.saves.save(doc(1));
    await a.saves.flush();
    await a.saves.save(doc(2));
    w.net.loseAnswer = false;
    expect(kahoy((await phone().saves.open()).kingdom)).toBe(2);
  });
  it('opening it elsewhere ends the first device, and what was built there wins', async () => {
    const w = world();
    const phone = w.device('phone');
    const a = phone();
    await a.saves.open();
    await a.saves.save(doc(1));
    await a.saves.flush();
    const b = w.device('laptop')();
    await b.saves.open();
    await a.saves.save(doc(9));
    expect(await a.saves.flush()).toBe(false);
    expect(a.ends).toEqual(['other_device']);
    await a.saves.save(doc(10));
    expect(a.timers).toEqual([]);
    // The laptop has not built on it yet: the phone may continue with its own progress.
    expect(kahoy((await phone().saves.open()).kingdom)).toBe(9);
    await b.saves.save(doc(5));
    await b.saves.flush();
    expect(b.ends).toEqual(['other_device']);
    const c = w.device('tablet')();
    await c.saves.open();
    await c.saves.save(doc(7));
    await c.saves.flush();
    expect(kahoy((await phone().saves.open()).kingdom)).toBe(7);
  });
  it('a damaged online copy is never replaced silently', async () => {
    const w = world();
    const a = w.device('phone')();
    await a.saves.open();
    await a.saves.save(doc(1));
    await a.saves.flush();
    w.row.save = w.row.save!.replace('kahoy', 'kahox');
    await expect(w.device('laptop')().saves.open()).rejects.toThrow('checksum');
    expect(w.row.revision).toBe(1);
  });
  it('trusts the server clock only when the device is clearly wrong', () => {
    const t = { now: 1_000_000 };
    const c = new ServerClock({ nowUtcMs: () => t.now, monotonicMs: () => 0, utcOffsetMin: () => 0 });
    c.heard(1_010_000);
    expect(c.nowUtcMs()).toBe(1_000_000);
    t.now += 86_400_000; // set a day ahead
    c.heard(1_020_000);
    expect(c.nowUtcMs()).toBe(1_020_000);
    t.now = 1_030_000;
    c.heard(1_031_000);
    expect(c.nowUtcMs()).toBe(1_030_000);
  });
});

describe('the Supabase connection', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const user = { id: 'u1', email: 'a@example.com' };
  const session = (n: number, expires_in = 3600): object => ({ access_token: `access${n}`, refresh_token: `refresh${n}`, expires_in, user });
  /** Answers each request in turn and records it. */
  const answers = (...list: ([number, object] | 'down')[]) => {
    const seen: { url: string; auth: string | undefined; body: unknown }[] = [];
    vi.stubGlobal('fetch', async (url: string, o: { headers: Record<string, string>; body: string }) => {
      seen.push({ url, auth: o.headers.authorization, body: JSON.parse(o.body) });
      const a = list.shift() ?? 'down';
      if (a === 'down') throw new TypeError('Failed to fetch');
      return new Response(JSON.stringify(a[1]), { status: a[0] });
    });
    return seen;
  };
  const make = (n = notes()): Supabase => new Supabase('https://x.test', 'public-key', n);

  it('signs in, stays signed in, and signs out', async () => {
    const n = notes();
    answers([200, session(1)], [200, {}]);
    expect(await make(n).signIn('a@example.com', 'secret123')).toEqual(user);
    expect([...'x'].map(() => make(n).current())).toEqual([user]);
    expect(n.get('session')).not.toContain('secret123');
    await make(n).signOut();
    expect(make(n).current()).toBeNull();
  });
  it('says what is wrong with a sign-in', async () => {
    for (const [status, error_code, problem] of [[400, 'invalid_credentials', 'wrong_login'], [422, 'user_already_exists', 'email_taken'], [422, 'weak_password', 'weak_password'], [429, 'x', 'too_many'], [503, 'x', 'offline'], [400, 'x', 'refused']] as const) {
      answers([status, { error_code }]);
      await expect(make().signIn('a@example.com', 'x')).rejects.toMatchObject({ problem });
    }
    answers('down');
    await expect(make().signIn('a@example.com', 'x')).rejects.toMatchObject({ problem: 'offline' });
    answers([200, user]);
    expect(await make().signUp('a@example.com', 'secret123')).toBeNull(); // must open the email first
  });
  it('renews an old session once, and ends it only when the server says so', async () => {
    const old = notes();
    answers([200, session(1, 10)]);
    await make(old).signIn('a@example.com', 'x');
    const s = make(old);
    let seen = answers([200, session(2)], [200, { ok: true, now: 7 }], [200, { ok: true, now: 7 }]);
    await Promise.all([s.save('device-1', 1, 'a', false), s.save('device-1', 2, 'b', false)]);
    expect(seen.map((x) => x.auth)).toEqual([undefined, 'Bearer access2', 'Bearer access2']);
    seen = answers([401, {}], 'down');
    await expect(s.open('device-1')).rejects.toMatchObject({ problem: 'offline' });
    expect(s.current()).toEqual(user);
    answers([401, {}], [400, { error_code: 'refresh_token_not_found' }]);
    await expect(s.open('device-1')).rejects.toMatchObject({ problem: 'signed_out' });
    expect(s.current()).toBeNull();
  });
  it('a password link signs in only once a new password is set', async () => {
    const n = notes();
    const s = make(n);
    const link = (email: string): string => `#access_token=h.${btoa(JSON.stringify({ email }))}.s&refresh_token=r9&expires_in=3600&token_type=bearer&type=recovery`;
    expect(s.openLink('')).toBeNull();
    expect(s.openLink('#access_token=a.b.c&refresh_token=r&type=signup')).toBeNull();
    expect(s.openLink('#error=access_denied&error_code=otp_expired')).toBe('old_link');
    expect(s.openLink('#access_token=nonsense&refresh_token=r&type=recovery')).toBe('old_link');
    await expect(s.setPassword('new-secret')).rejects.toMatchObject({ problem: 'old_link' });
    expect(s.openLink(link('a@example.com'))).toEqual({ email: 'a@example.com' });
    expect(s.current()).toBeNull();
    answers([422, { error_code: 'same_password' }], [200, user], [200, {}]);
    await expect(s.setPassword('old-secret')).rejects.toMatchObject({ problem: 'same_password' });
    expect(await s.setPassword('new-secret')).toEqual(user);
    expect(make(n).current()).toEqual(user);
    expect(n.get('session')).not.toContain('new-secret');
    s.openLink(link('a@example.com'));
    answers([403, { error_code: 'session_not_found' }]);
    await expect(s.setPassword('new-secret')).rejects.toMatchObject({ problem: 'old_link' });
  });
  it('asks for a password link', async () => {
    let seen = answers([200, {}]);
    await make().forgot('a@example.com', 'https://game.test/x/');
    expect(seen[0]).toMatchObject({ url: 'https://x.test/auth/v1/recover?redirect_to=https%3A%2F%2Fgame.test%2Fx%2F', body: { email: 'a@example.com' } });
    seen = answers([429, { error_code: 'over_email_send_rate_limit' }]);
    await expect(make().forgot('a@example.com', 'x')).rejects.toMatchObject({ problem: 'too_many' });
    answers([500, { error_code: 'unexpected_failure', msg: 'Error sending recovery email' }], [502, {}]);
    await expect(make().forgot('a@example.com', 'x')).rejects.toMatchObject({ problem: 'not_sent' });
    await expect(make().forgot('a@example.com', 'x')).rejects.toMatchObject({ problem: 'offline' });
  });
  it('tells a kingdom opened elsewhere from any other refusal', async () => {
    const s = make();
    answers([200, session(1)], [200, { ok: false, now: 7 }], [400, {}]);
    await s.signIn('a@example.com', 'x');
    await expect(s.save('device-1', 1, 'a', false)).rejects.toMatchObject({ problem: 'other_device' });
    await expect(s.save('device-1', 1, 'a', false)).rejects.toMatchObject({ problem: 'refused' });
  });
});
