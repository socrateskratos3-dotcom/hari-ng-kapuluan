import { afterEach, describe, expect, it, vi } from 'vitest';
import { GAME_RULES as R } from '../../content/game/rules';
import { NO_TROOPS, TROOP_TYPES, arenaBattle, arenaReport, arenaSide, checkBattle, type SideSetup } from '../../core/index';
import type { SaveDocument } from '../../application/save-document';
import { arenaServer } from '../../infrastructure/online/arena-server';
import { fresh, repo } from '../fixtures/game';

const withTroops = (bantay: number): SaveDocument => { const d = fresh(); const available = { ...NO_TROOPS, bantay }; return { ...d, army: { ...d.army, available }, economy: { ...d.economy, troops: bantay } }; };
const side = (n: number): SideSetup => {
  const r = arenaSide(R, withTroops(n), { troops: { ...NO_TROOPS, bantay: n }, formation: 'hanay' }, 0);
  if (!r.ok) throw new Error(r.code);
  return r.side;
};

describe('the Arena', () => {
  it('uses the limits of the campaign', () => {
    const d = withTroops(60);
    const go = (bantay: number, formation: 'hanay' | 'sibat' = 'hanay') => arenaSide(R, d, { troops: { ...NO_TROOPS, bantay }, formation }, 0);
    expect(go(60)).toMatchObject({ ok: true, army: { leader: d.leader, troops: { bantay: 60 } } });
    expect(go(61)).toMatchObject({ code: 'NOT_ENOUGH_TROOPS' });
    expect(go(0)).toMatchObject({ code: 'EMPTY_ARMY' });
    expect(go(1.5)).toMatchObject({ code: 'INVALID_AMOUNT' });
    expect(go(10, 'sibat')).toMatchObject({ code: 'FORMATION_LOCKED' });
    expect(arenaSide(R, withTroops(99_999), { troops: { ...NO_TROOPS, bantay: 99_999 }, formation: 'hanay' }, 0)).toMatchObject({ code: 'OVER_ARMY_CAP' });
    expect(checkBattle(R, d, { stage: 2, troops: { ...NO_TROOPS, bantay: 5 }, formation: 'hanay' })).toMatchObject({ code: 'STAGE_LOCKED' });
  });
  it('passes on nothing else from a request', () => {
    const troops = { ...NO_TROOPS, bantay: 5, evil: '<script>' };
    const r = arenaSide(R, withTroops(5), { troops, formation: 'hanay' }, 0);
    expect(JSON.stringify(r)).not.toContain('script');
  });
  it('is won by the stronger army, the same way for the same seed, and nobody dies', () => {
    const strong = arenaBattle(R, side(100), side(20), 7);
    expect(strong).toMatchObject({ winner: 'player', stage: 0 });
    expect(arenaBattle(R, side(100), side(20), 7)).toEqual(strong);
    expect(arenaBattle(R, side(20), side(100), 7).winner).toBe('enemy');
    const d = withTroops(100);
    const report = arenaReport(strong, { leader: d.leader, troops: { ...NO_TROOPS, bantay: 100 }, formation: 'hanay' }, { name: 'Lakan', leader: d.leader });
    expect(report.own).toMatchObject({ wounded: NO_TROOPS, dead: NO_TROOPS });
    expect(TROOP_TYPES.every((t) => report.own.standing[t] === strong.player.remainingTroops[t])).toBe(true);
  });
  it('gives neither side a lasting advantage', () => {
    let wins = 0;
    for (let i = 0; i < 400; i++) if (arenaBattle(R, side(80), side(80), i).winner === 'player') wins++;
    expect(wins).toBeGreaterThan(120);
    expect(wins).toBeLessThan(280);
  });
});

describe('the Arena server', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const setup = async (d: SaveDocument, over: Record<string, unknown> = {}) => {
    const save = await repo().exportText(d);
    const calls: { fn: string; body: Record<string, unknown>; headers: Record<string, string> }[] = [];
    vi.stubGlobal('fetch', async (url: string, o: { headers: Record<string, string>; body?: string }) => {
      if (url.endsWith('/auth/v1/user')) return new Response(JSON.stringify({ id: 'me' }), { status: o.headers.authorization === 'Bearer good' ? 200 : 401 });
      const fn = url.split('/').pop() ?? '';
      calls.push({ fn, body: JSON.parse(o.body ?? '{}') as Record<string, unknown>, headers: o.headers });
      const foe = { side: side(10), army: { leader: d.leader, troops: { ...NO_TROOPS, bantay: 10 }, formation: 'hanay' }, name: 'Lakan' };
      return new Response(JSON.stringify(over[fn] ?? { arena_load: { save, ...foe }, arena_defend: {}, arena_finish: { change: 20, points: 1020 }, war_load: { save, ...foe, name: null }, war_finish: {}, giant_load: { save, giant: 'buwaya', level: 2, hp: 5000, done: 100 }, giant_finish: { before: 150, done: 900, hp: 5000 } }[fn]));
    });
    const serve = arenaServer({ url: 'https://x.test', secret: { apikey: 'secret' }, now: () => 0, seed: () => 7 });
    const send = async (body: unknown, token = 'good') => {
      const r = await serve(new Request('https://x.test/functions/v1/arena', { method: 'POST', headers: { authorization: `Bearer ${token}`, apikey: 'public' }, body: JSON.stringify(body) }));
      return { status: r.status, body: await r.json() as Record<string, unknown> };
    };
    return { calls, send };
  };
  const order = (bantay: number) => ({ troops: { ...NO_TROOPS, bantay }, formation: 'hanay' });

  it('fights with the stored armies and records its own result', async () => {
    const { calls, send } = await setup(withTroops(100));
    const r = await send({ action: 'fight', tag: 't', order: order(100), won: true, side: 'mine' });
    expect(r).toMatchObject({ status: 200, body: { change: 20, points: 1020, report: { rival: { name: 'Lakan' }, result: { winner: 'player' } } } });
    expect(calls.map((c) => [c.fn, c.headers.apikey])).toEqual([['arena_load', 'secret'], ['arena_finish', 'secret']]);
    expect(calls[1]?.body).toEqual({ p_user: 'me', p_tag: 't', p_won: true });
    expect(JSON.stringify(r.body)).not.toContain('secret');
  });
  it('refuses troops the stored kingdom does not have, and records nothing', async () => {
    const { calls, send } = await setup(withTroops(5));
    expect((await send({ action: 'fight', tag: 't', order: order(100) })).body).toEqual({ problem: 'bad_army' });
    expect((await send({ action: 'defend', order: order(100) })).body).toEqual({ problem: 'bad_army' });
    expect(calls.every((c) => c.fn === 'arena_load')).toBe(true);
  });
  it('refuses strangers, broken requests, and a result that came too late', async () => {
    const { calls, send } = await setup(withTroops(50), { arena_finish: { problem: 'no_fights' } });
    expect(await send({ action: 'defend', order: order(5) }, 'bad')).toEqual({ status: 401, body: { problem: 'signed_out' } });
    for (const b of [{}, { action: 'fight', order: order(5) }, { action: 'defend' }, { action: 'defend', order: {} }]) expect((await send(b)).body).toEqual({ problem: 'refused' });
    expect(calls).toEqual([]);
    expect((await send({ action: 'fight', tag: 't', order: order(5) })).body).toEqual({ problem: 'no_fights' });
  });
  it('fights the giant with the stored army, and tells the database only the damage', async () => {
    const { calls, send } = await setup(withTroops(100));
    const r = await send({ action: 'giant', order: order(100), damage: 9e9 }) as unknown as { body: { done: number; report: { giant: { damage: number } } } };
    expect(r.body).toMatchObject({ done: 900, report: { giant: { id: 'buwaya', level: 2, hp: 5000, before: 150 } } });
    expect(calls.map((c) => c.fn)).toEqual(['giant_load', 'giant_finish']);
    expect(calls[1]?.body).toEqual({ p_user: 'me', p_damage: r.body.report.giant.damage });
    expect(r.body.report.giant.damage).toBeGreaterThan(100);
  });
  it('fights in a war with the stored armies, and gives the stars itself', async () => {
    const { calls, send } = await setup(withTroops(100));
    const r = await send({ action: 'war', tag: 't', order: order(100), stars: 0 });
    expect(r.body).toMatchObject({ report: { war: { stars: 3 }, rival: { name: 'A ruler' } } });
    expect(calls.map((c) => c.fn)).toEqual(['war_load', 'war_finish']);
    expect(calls[1]?.body).toMatchObject({ p_user: 'me', p_tag: 't', p_stars: 3 });
    expect(calls[1]?.body.p_share).toBeGreaterThan(50);
    expect((await send({ action: 'war', order: order(5) })).body).toEqual({ problem: 'refused' });
  });
  it('says so when a kingdom comes from a newer game', async () => {
    const { send } = await setup(withTroops(5), { arena_load: { save: JSON.stringify({ kind: 'hari-ng-kapuluan-save', schemaVersion: 999, sha256: 'x', payload: '{}' }) } });
    expect((await send({ action: 'defend', order: order(5) })).body.problem).toMatch(/server_old|refused/);
  });
});
