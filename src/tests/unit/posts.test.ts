import { describe, expect, it } from 'vitest';
import { settleKingdom } from '../../application/commands/settle-kingdom';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, trainQuote } from '../../application/view';
import { advisorBonus, appoint, checkBattle, postBonuses, recall, tutorSubject, type Outcome } from '../../core/index';
import { G, T0, army, commander, fresh, harness, levels, rich, withTroops, upgrade } from '../fixtures/game';

const H = 3_600_000;
const R = G.heroes;
const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const kl = (n: number, won = 1): SaveDocument => ({ ...rich(levels(fresh(), { bahayHari: n, minahan: 1 }, 1)), stageStars: [won, 0, 0, 0] });

describe('advisor bonus (SYS §13)', () => {
  it('matches the formula, the worked example and the 30% limit', () => {
    expect(advisorBonus(R, 'bagwis', 'sanayan')).toBeCloseTo(0.04575, 10);
    expect(advisorBonus(R, 'bagwis', 'palayan')).toBeCloseTo(0.01525, 10);
    const at = (h: object) => ({ ...R, roster: { ...R.roster, bagwis: { ...R.roster.bagwis, ...h } } });
    expect(advisorBonus(at({ heroClass: 'babaylan', rarity: 'dakila', level: 30 }), 'bagwis', 'palayan')).toBeCloseTo(0.1425, 10);
    expect(advisorBonus(at({ heroClass: 'babaylan', rarity: 'alamat', level: 500 }), 'bagwis', 'palayan')).toBe(0.3);
    expect(advisorBonus(R, 'bagwis', 'pandayan')).toBe(0);
  });
  it('raises production and shortens training, in the game and in what the player is shown', () => {
    const wood = ok(appoint(G, kl(2), 'kahuyan', 'lapuLapu', T0));
    const low = { ...wood, economy: { ...wood.economy, resources: { ...wood.economy.resources, kahoy: 0 } } };
    const after = settleKingdom(low, T0 + H, G, postBonuses(R, low).production).document.economy.resources.kahoy;
    expect(after).toBeCloseTo(70 * 1.02525, 6);
    expect(kingdomView(G, low, commander).resources.find((r) => r.id === 'kahoy')?.perHour).toBeCloseTo(after, 6);
    const drill = ok(appoint(G, kl(2), 'sanayan', 'lapuLapu', T0));
    expect(trainQuote(G, drill, 'talim', 10).timeMs).toBe(Math.round(80_000 * (1 - 0.07575)));
  });
});

describe('Marikit and Habagat', () => {
  it('join on their stages and are best at their own posts and lessons', () => {
    const joined = (won: number[]): string[] => kingdomView(G, { ...kl(2), stageStars: won }, commander).heroes.filter((h) => h.joined).map((h) => h.id);
    expect(joined([0, 0, 0, 0])).toEqual(['bagwis']);
    expect(joined([1, 1, 0, 0])).toEqual(['bagwis', 'lapuLapu', 'marikit']);
    expect(joined([1, 1, 1, 0])).toEqual(['bagwis', 'lapuLapu', 'marikit', 'habagat']);
    expect(advisorBonus(R, 'marikit', 'bulwagan')).toBeCloseTo(0.07575, 10);
    expect(advisorBonus(R, 'habagat', 'pantalan')).toBeCloseTo(0.07575, 10);
    expect([tutorSubject(G, 'marikit'), tutorSubject(G, 'habagat')]).toEqual(['pamamahala', 'kalakalan']);
  });
});

describe('appointing', () => {
  it('needs a seat, a building and a hero who has joined', () => {
    expect(appoint(G, kl(1), 'sanayan', 'bagwis', T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 2 });
    expect(appoint(G, kl(2, 0), 'sanayan', 'lapuLapu', T0)).toMatchObject({ code: 'HERO_ABSENT' });
    expect(appoint(G, kl(2), 'pantalan', 'bagwis', T0)).toMatchObject({ code: 'NEEDS_BUILDING' });
    expect(appoint(G, kl(2), 'pandayan', 'bagwis', T0)).toMatchObject({ code: 'HERO_ABSENT' });
    const one = ok(appoint(G, kl(2), 'sanayan', 'bagwis', T0));
    expect(appoint(G, one, 'sanayan', 'bagwis', T0)).toMatchObject({ code: 'ALREADY_POSTED' });
    expect(appoint(G, one, 'palayan', 'lapuLapu', T0)).toMatchObject({ code: 'SEATS_FULL' });
    expect(ok(appoint(G, one, 'sanayan', 'lapuLapu', T0)).posts.seats).toEqual({ sanayan: 'lapuLapu' });
    expect(ok(appoint(G, one, 'palayan', 'bagwis', T0)).posts.seats).toEqual({ palayan: 'bagwis' });
    expect(Object.keys(ok(appoint(G, { ...one, economy: kl(5).economy }, 'palayan', 'lapuLapu', T0)).posts.seats)).toHaveLength(2);
  });
  it('is free once per 24 h, then costs 20 Dangal; calling back is always free', () => {
    const one = ok(appoint(G, kl(2), 'sanayan', 'bagwis', T0));
    expect(one.economy.resources.dangal).toBe(100);
    const two = ok(appoint(G, one, 'palayan', 'bagwis', T0 + 24 * H - 1));
    expect(two.economy.resources.dangal).toBe(80);
    expect(two.posts.lastFreeUtcMs).toBe(T0);
    expect(ok(appoint(G, two, 'kahuyan', 'bagwis', T0 + 24 * H)).economy.resources.dangal).toBe(80);
    const poor = { ...one, economy: { ...one.economy, resources: { ...one.economy.resources, dangal: 19 } } };
    expect(appoint(G, poor, 'palayan', 'bagwis', T0)).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { dangal: 1 } });
    expect(ok(recall(poor, 'sanayan')).posts).toEqual({ seats: {}, lastFreeUtcMs: T0 });
    expect(recall(poor, 'palayan')).toMatchObject({ code: 'HERO_ABSENT' });
  });
  it('a posted commander cannot march, and can again once called back', () => {
    const order = { stage: 1, troops: army(10), formation: 'hanay' as const };
    const d = ok(appoint(G, withTroops(kl(2), army(10)), 'sanayan', 'bagwis', T0));
    expect(checkBattle(G, d, order, commander)).toMatchObject({ code: 'COMMANDER_AWAY' });
    expect(checkBattle(G, ok(recall(d, 'sanayan')), order, commander)).toBeUndefined();
    expect(checkBattle(G, ok(appoint(G, d, 'sanayan', 'lapuLapu', T0)), order, commander)).toBeUndefined();
  });
});

describe('posts in saves', () => {
  it('migrates v3 and rejects impossible posts', () => {
    const { posts: _posts, ...rest } = fresh();
    expect(parseSaveDocument(upgrade(rest, 3), G)).toEqual(fresh());
    const d = kl(5);
    const put = (seats: object, over: object = {}) => () => parseSaveDocument({ ...d, posts: { seats, lastFreeUtcMs: null }, ...over }, G);
    expect(put({ sanayan: 'bagwis', palayan: 'lapuLapu' })).not.toThrow();
    for (const s of [{ sanayan: 'bagwis', palayan: 'bagwis' }, { pantalan: 'bagwis' }, { pandayan: 'bagwis' }, { sanayan: 'toString' }, { sanayan: 1 }]) {
      expect(put(s), JSON.stringify(s)).toThrow();
    }
    expect(put({ sanayan: 'lapuLapu' }, { stageStars: [0, 0, 0, 0] })).toThrow();
    expect(() => parseSaveDocument({ ...kl(2), posts: { seats: { sanayan: 'bagwis', palayan: 'lapuLapu' }, lastFreeUtcMs: null } }, G)).toThrow();
  });
  it('Lapu-Lapu joins with the first win, takes a post and keeps it after a restart', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    s.upgrade('sanayan');
    s.train('firstMuster');
    expect(kingdomView(G, s.document, commander).heroes.map((x) => x.joined)).toEqual([true, false, false, false]);
    s.fight(1, army(40, 40), 'hanay');
    expect(kingdomView(G, s.document, commander).heroes.map((x) => x.joined)).toEqual([true, true, true, false]);
    s.upgrade('bahayHari');
    h.time.pass(6 * 60_000);
    s.tick();
    expect(s.appoint('sanayan', 'lapuLapu').ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.posts).toEqual(s.document.posts);
  });
});
