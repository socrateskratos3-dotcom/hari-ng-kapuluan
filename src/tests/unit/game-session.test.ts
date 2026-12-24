import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument } from '../../application/save-document';
import { kingdomView, prepView, suggestedArmy, trainQuote } from '../../application/view';
import { NO_BONUSES } from '../../core/index';
import { MemoryBlobStore } from '../../infrastructure/persistence/memory-blob-store';
import { WebCryptoHasher } from '../../infrastructure/persistence/sha256-hasher';
import { G, T0, army, fresh, harness, levels, repo, rich, withTroops, won, NEW_RULER_BONUS } from '../fixtures/game';

const MIN = 60_000;
const H = 60 * MIN;

describe('settling with queues (SYS §27)', () => {
  it('a building produces only from its completion', () => {
    const d = { ...levels(fresh(), { bahayHari: 2 }), builder: { building: 'minahan' as const, toLevel: 1, startUtcMs: T0, endUtcMs: T0 + H, paid: {} } };
    const r = settleKingdom(d, T0 + 3 * H, G, NO_BONUSES);
    expect(r.built).toEqual([{ building: 'minahan', level: 1 }]);
    expect(r.document.economy.resources.bakal).toBeCloseTo(100 + 2 * 40, 6);
  });
  it('queues finish in real time beyond the credited hours; production does not', () => {
    const d = { ...levels(fresh(), { bahayHari: 2 }), builder: { building: 'minahan' as const, toLevel: 1, startUtcMs: T0, endUtcMs: T0 + 20 * H, paid: {} } };
    const r = settleKingdom(d, T0 + 30 * H, G, NO_BONUSES);
    expect(r.creditedMs).toBe(8 * H);
    expect(r.document.economy.buildings.minahan).toBe(1);
    expect(r.document.economy.resources.bakal).toBe(100);
  });
  it('split sessions equal one session across completions', () => {
    const d = {
      ...withTroops(levels(rich(fresh()), {}, 1), army(20)),
      training: { troops: army(30, 5), rank: 1 as const, from: 0 as const, startUtcMs: T0, endUtcMs: T0 + 47 * MIN + 13 },
      builder: { building: 'kamalig' as const, toLevel: 1, startUtcMs: T0, endUtcMs: T0 + 33 * MIN + 7, paid: {} },
    };
    const whole = settleKingdom(d, T0 + 3 * H, G, NO_BONUSES).document;
    let s = d as typeof whole;
    for (let t = 7 * MIN + 11; t < 3 * H; t += 7 * MIN + 11) s = settleKingdom(s, T0 + t, G, NO_BONUSES).document;
    s = settleKingdom(s, T0 + 3 * H, G, NO_BONUSES).document;
    expect(s).toEqual(whole);
  });
});

describe('save schema v2', () => {
  const ok = withTroops(fresh(), army(3));
  it('round-trips and rejects inconsistent documents', () => {
    expect(parseSaveDocument(JSON.parse(JSON.stringify(ok)), G)).toEqual(ok);
    const bad: object[] = [
      { stageStars: won(0, 3) }, { stageStars: [1] }, { stageStars: won(4) }, { army: { available: army(4), wounded: [] } },
      { army: { available: army(-1), wounded: [] } }, { facilities: { sanayan: 11, pandayan: 0 } }, { battleSeed: 2 ** 33 },
      { builder: { building: 'toString', toLevel: 1, startUtcMs: 1, endUtcMs: 1, paid: {} } },
      { builder: { building: 'palayan', toLevel: 9, startUtcMs: 1, endUtcMs: 1, paid: {} } },
      { inventory: { panawagan: 1000, aralSmall: 0 } }, { flags: {} }, { training: { troops: army(1) } },
    ];
    for (const b of bad) expect(() => parseSaveDocument({ ...ok, ...b }, G), JSON.stringify(b)).toThrow();
  });
  it('migrates a stored v1 save and keeps its economy', async () => {
    const store = new MemoryBlobStore();
    const f = fresh();
    const payload = JSON.stringify({
      schemaVersion: 1, lastSavedUtcMs: T0, clockChangeFlag: false, settleRemainderMs: 0,
      economy: { ...f.economy, resources: { ...f.economy.resources, palay: 777 } },
    });
    const sha256 = await new WebCryptoHasher().sha256Hex(payload);
    await store.put('save/g0000000001', JSON.stringify({ format: 1, generation: 1, schemaVersion: 1, sha256, payload }));
    const r = await repo(store).load();
    if (r.status !== 'loaded') throw new Error(r.status);
    expect(r.document.economy.resources.palay).toBe(777);
    expect(r.document.stageStars).toEqual(won());
  });
});

describe('GameSession', () => {
  it('plays the opening loop and survives a restart', async () => {
    const h = harness();
    const s = h.make();
    expect(await s.start()).toEqual({ status: 'ready' });
    expect(s.upgrade('sanayan').ok).toBe(true);
    expect(s.train('firstMuster').ok).toBe(true);
    const r = s.fight(1, army(40, 40), 'hanay');
    if (!r.ok) throw new Error(r.code);
    expect(r.report.result.winner).toBe('player');
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document).toEqual(s.document);
    expect(again.document.stageStars[0]).toBeGreaterThan(0);
  });
  it('a refused command changes nothing', async () => {
    const s = harness().make();
    await s.start();
    const before = s.document;
    expect(s.upgrade('minahan')).toMatchObject({ ok: false });
    expect(s.document).toEqual(before);
  });
  it('ticks complete the queue and raise one notice', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('kamalig');
    for (let i = 0; i < 61; i++) { h.time.pass(1000); s.tick(); }
    expect(s.document.economy.buildings.kamalig).toBe(1);
    expect(s.takeNotices()).toEqual([{ type: 'built', building: 'kamalig', level: 1 }]);
    expect(s.takeNotices()).toEqual([]);
  });
  it('welcomes the player back with the credited limit', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    await s.suspend();
    h.time.pass(24 * H);
    const b = h.make();
    await b.start();
    const w = b.takeWelcomeBack();
    expect(w).toMatchObject({ awayMs: 24 * H, creditedMs: 8 * H });
    expect(w!.change.kahoy).toBeCloseTo(8 * 70 * (1 + NEW_RULER_BONUS), 6);
    expect(b.takeWelcomeBack()).toBeNull();
  });
  it('a clock set back earns nothing, warns once and does not freeze the session', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    await s.suspend();
    h.time.wall -= 5 * H;
    const b = h.make();
    await b.start();
    expect(b.takeClockWarning()).toBe(true);
    expect(b.document.lastSavedUtcMs).toBe(T0);
    expect(b.document.clockChangeFlag).toBe(true);
    h.time.pass(10 * MIN);
    b.tick();
    expect(b.document.lastSavedUtcMs).toBe(T0 + 10 * MIN);
    expect(b.document.economy.resources.kahoy).toBeGreaterThan(300);
  });
  it('device sleep (wall far ahead of the monotonic clock) counts as time away', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    h.time.wall += 24 * H;
    s.tick();
    expect(s.takeWelcomeBack()).toMatchObject({ creditedMs: 8 * H });
    expect(s.document.lastSavedUtcMs).toBe(T0 + 24 * H);
  });
  it('reports a failed save, keeps playing, and recovers', async () => {
    const store = new MemoryBlobStore();
    const h = harness(store);
    const s = h.make();
    await s.start();
    const real = store.putIfAbsent.bind(store);
    store.putIfAbsent = () => Promise.reject(new Error('quota'));
    s.upgrade('sanayan');
    await s.save();
    await new Promise((r) => setTimeout(r, 20));
    expect(s.saveStatus.state).toBe('failed');
    store.putIfAbsent = real;
    await s.save();
    expect(s.saveStatus.state).toBe('saved');
    const again = h.make();
    await again.start();
    expect(again.document.facilities.sanayan).toBe(1);
  });
  it('exports, imports, and rejects damaged text without changing the game', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('sanayan');
    const text = await s.exportSave();
    await s.newGame();
    expect(s.document.facilities.sanayan).toBe(0);
    const before = s.document;
    for (const bad of ['', 'null', '{}', text.replace('\\"sanayan\\":1', '\\"sanayan\\":9')]) await expect(s.importSave(bad)).rejects.toThrow();
    expect(s.document).toBe(before);
    await s.importSave(text);
    expect(s.document.facilities.sanayan).toBe(1);
  });
  it('unreadable or newer saves are reported, not replaced', async () => {
    const store = new MemoryBlobStore();
    await store.put('save/g0000000001', 'garbage');
    expect(await harness(store).make().start()).toEqual({ status: 'recovery_required' });
    expect(await store.get('save/g0000000001')).toBe('garbage');
  });
});

describe('views', () => {
  it('explain why an upgrade is blocked and what it improves', () => {
    const v = kingdomView(G, fresh());
    const b = (id: string) => v.buildings.find((x) => x.id === id)!;
    expect(b('minahan').next?.refusal).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL' });
    expect(b('kamalig').next?.effect).toEqual([['storage', 1500, 2500], ['offlineHours', 8, 8.5]]);
    expect(b('sanayan').next?.instant).toBe(true);
    expect(v.bakalReserve).toBe(30);
    expect(v.resources[0]).toMatchObject({ gainPerHour: 90 * (1 + NEW_RULER_BONUS), usePerHour: 20, perHour: 90 * (1 + NEW_RULER_BONUS) - 20 });
  });
  it('quote training and battle preparation from the rules', () => {
    const d = withTroops(levels(rich(fresh()), {}, 1), army(200, 100));
    expect(trainQuote(G, d, 'bantay', 10)).toMatchObject({ cost: { palay: 60, kahoy: 30, bakal: 20 }, max: 250, refusal: null });
    const p = prepView(G, d, { stage: 1, troops: army(150, 90), formation: 'hanay' });
    expect(p).toMatchObject({ enemy: { total: 75, strength: 1 }, cap: 240, outlook: 'likely', refusal: null });
    expect(p.counters.talim).toBe('bantay');
    const s = suggestedArmy(kingdomView(G, d).army.byRank, 240);
    expect(s).toEqual(army(160, 80));
  });
});
