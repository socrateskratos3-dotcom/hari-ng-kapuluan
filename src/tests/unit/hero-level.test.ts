import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { appoint, aralFor, armyCap, commanderFor, fightStage, heroLevel, heroLevelCap, postBonuses, setLeader, useAral, xpAt, xpToNext, type Outcome } from '../../core/index';
import { G, T0, army, fresh, harness, levels, repo, rich, upgrade, withTroops, won } from '../fixtures/game';

const ok = (r: Outcome<SaveDocument>): SaveDocument => { if (!r.ok) throw new Error(r.code); return r.state; };
const d: SaveDocument = { ...rich(withTroops(levels(fresh(), { bahayHari: 2 }, 1), army(60, 60))), stageStars: won(1, 1), inventory: { ...fresh().inventory, aralSmall: 30 } };
const withXp = (s: SaveDocument, xp: number): SaveDocument => ({ ...s, heroXp: { ...s.heroXp, bagwis: xp } });

describe('hero leveling (SYS §10)', () => {
  it('follows the XP curve and its worked examples', () => {
    expect([1, 10, 30, 49].map((l) => xpToNext(G, l))).toEqual([40, 1265, 6573, 13720]);
    expect([xpAt(G, 30), xpAt(G, 50)]).toEqual([75613, 275808]); // SYS §10 rounds these to about 79,000 and 283,000
    expect([39, 40, 152, 153].map((xp) => heroLevel(G, withXp(d, xp), 'bagwis'))).toEqual([1, 2, 2, 3]);
  });
  it('stops at 5 levels per Kingdom Level and 50, and keeps the extra XP', () => {
    expect([1, 4, 10].map((kl) => heroLevelCap(G, levels(d, { bahayHari: kl })))).toEqual([5, 20, 50]);
    const extra = withXp(d, xpAt(G, 13));
    expect(heroLevel(G, extra, 'bagwis')).toBe(10);
    expect(heroLevel(G, levels(extra, { bahayHari: 3 }), 'bagwis')).toBe(13);
    expect(heroLevel(G, levels(withXp(d, 9e6), { bahayHari: 10 }), 'bagwis')).toBe(50);
  });
  it('makes a hero stronger in battle, in army size and at a court post', () => {
    const l5 = withXp(d, xpAt(G, 5));
    expect(commanderFor(G, l5, 'bagwis').attributes).toEqual({ lakas: 16, liksi: 16, tatag: 10.4, talino: 10.4, pamumuno: 10.4 });
    expect([armyCap(G, d), armyCap(G, l5)]).toEqual([240, 252]);
    // Marikit's Pamumuno grows by 1.3, so 5 x 17.3 = 86.5: the limit stays a whole number.
    const marikit = ok(setLeader(G, { ...d, heroXp: { ...d.heroXp, marikit: 40 } }, 'marikit'));
    expect(armyCap(G, marikit)).toBe(286);
    const posted = ok(appoint(G, { ...l5, leader: 'lapuLapu' }, 'sanayan', 'bagwis', T0));
    expect(postBonuses(G, posted).trainingTime).toBeCloseTo((0.03 + 0.0005 * 5) * 1.5, 10);
  });
});

describe('Small Aral', () => {
  it('gives 100 XP each and is used up', () => {
    const r = useAral(G, d, 'bagwis', 2);
    expect(r).toMatchObject({ ok: true, level: 3, state: { heroXp: { bagwis: 200, lapuLapu: 0 }, inventory: { aralSmall: 28, panawagan: 3 } } });
  });
  it('is refused for absent heroes, bad amounts, missing items and past the level limit', () => {
    const code = (r: Outcome<SaveDocument>): string => (r.ok ? 'ok' : r.code);
    expect(code(useAral(G, d, 'habagat', 1))).toBe('HERO_ABSENT');
    expect(code(useAral(G, d, 'toString' as never, 1))).toBe('HERO_ABSENT');
    for (const n of [0, -1, 1.5, NaN]) expect(code(useAral(G, d, 'bagwis', n))).toBe('INVALID_AMOUNT');
    expect(code(useAral(G, { ...d, inventory: { ...fresh().inventory, aralSmall: 1 } }, 'bagwis', 2))).toBe('NOT_ENOUGH_ARAL');
    const most = aralFor(G, { ...d, ...levels(d, { bahayHari: 1 }) }, 'bagwis', 5);
    const kl1 = levels(d, { bahayHari: 1 });
    expect(code(useAral(G, kl1, 'bagwis', most + 1))).toBe('HERO_AT_CAP');
    const top = ok(useAral(G, kl1, 'bagwis', most));
    expect(heroLevel(G, top, 'bagwis')).toBe(5);
    expect(useAral(G, top, 'bagwis', 1)).toMatchObject({ code: 'HERO_AT_CAP', amount: 5 });
  });
  it('is shown to the player with the amount still needed', () => {
    const b = kingdomView(G, withXp(d, 50)).heroes.find((h) => h.id === 'bagwis');
    expect(b).toMatchObject({ level: 2, levelCap: 10, xp: 10, xpNeeded: 113, aralToNext: 2 });
    const top = kingdomView(G, withXp(d, xpAt(G, 10))).heroes.find((h) => h.id === 'bagwis');
    expect(top).toMatchObject({ level: 10, aralToNext: 0, aralToCap: 0 });
  });
});

describe('battle XP', () => {
  const win = { stage: 1, troops: army(60, 60), formation: 'hanay' as const };
  it('goes to the leader in full on a first win and a quarter after', () => {
    const first = fightStage(G, { ...d, stageStars: won() }, win, T0);
    if (!first.ok) throw new Error(first.code);
    expect(first.report).toMatchObject({ leader: 'bagwis', reward: { heroXp: 70 }, party: [{ id: 'bagwis', before: 1, after: 2 }] });
    expect(first.state.heroXp).toMatchObject({ bagwis: 70, lapuLapu: 0, marikit: 0, habagat: 0 });
    const again = fightStage(G, d, win, T0);
    if (!again.ok) throw new Error(again.code);
    expect(again.report).toMatchObject({ repeat: true, reward: { heroXp: 17.5 }, party: [{ id: 'bagwis', before: 1, after: 1 }] });
    expect(again.state.heroXp).toMatchObject({ ...d.heroXp, bagwis: 17.5 });
  });
});

describe('saves', () => {
  it('older saves give the leader the XP of stages already won', () => {
    const { heroXp: _xp, ...old } = { ...d, leader: 'marikit' as const, stageStars: won(3, 1) };
    expect(parseSaveDocument(upgrade(old, 7), G).heroXp).toMatchObject({ bagwis: 0, lapuLapu: 0, marikit: 70 + 90, habagat: 0 });
  });
  it('checks XP on load and keeps it', async () => {
    for (const heroXp of [undefined, {}, { ...d.heroXp, bagwis: -1 }, { ...d.heroXp, bagwis: 1.3 }, { ...d.heroXp, habagat: 10 }, { ...d.heroXp, x: 0 }]) {
      expect(() => parseSaveDocument({ ...d, heroXp }, G)).toThrow();
    }
    const h = harness();
    const s = h.make();
    await s.start();
    await s.importSave(await repo().exportText(d));
    expect(s.useAral('lapuLapu', 1)).toMatchObject({ ok: true, level: 2 });
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.heroXp.lapuLapu).toBe(100);
    expect(again.document.inventory.aralSmall).toBe(29);
  });
});
