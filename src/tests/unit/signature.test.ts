import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import type { HeroId } from '../../content/heroes/roster';
import { NO_RANKS, armyCap, buildMs, commanderFor, courtSignature, playerSide, settleBattle, signature, tradeRate, troopTotal, upgradeTimeMs, voyageMs } from '../../core/index';
import { simulate } from '../../core/battle/api';
import { HISTORICAL, IMAGINED, LEGEND, SIGNATURE } from '../../ui/hero-text';
import { G, T0, army, fresh, upgrade } from '../fixtures/game';

const ALL = Object.keys(G.heroes.roster) as HeroId[];
const CALLED = ALL.filter((id) => G.heroes.roster[id].joinsAfterStage === null);
const court = (leader: HeroId, ...called: HeroId[]): SaveDocument => {
  const d = fresh();
  return { ...d, leader, summon: { ...d.summon, called }, economy: { ...d.economy, troops: 400 }, army: { available: army(100, 100, 100, 100), ranks: NO_RANKS, wounded: [] } };
};

describe('signatures', () => {
  it('belong to every hero who can be called, and each is told in one place', () => {
    for (const id of CALLED) {
      expect(G.heroes.roster[id].signature, id).toBeDefined();
      expect(SIGNATURE[id], id).toBeTruthy();
      expect([HISTORICAL[id], LEGEND[id], IMAGINED[id]].filter(Boolean), id).toHaveLength(1);
    }
    expect(CALLED).toHaveLength(32);
  });
  it('army and might work only for the leader', () => {
    const [diego, waits] = [court('diego', 'diego'), court('bagwis', 'diego')];
    const plain = (d: SaveDocument) => G.armyCap.base + G.armyCap.perPamumuno * commanderFor(G, d, d.leader).attributes.pamumuno;
    expect(armyCap(G, diego)).toBe(Math.floor(plain(diego) * 1.08 + 1e-9));
    expect(armyCap(G, waits)).toBe(Math.floor(plain(waits) + 1e-9));
    const o = { stage: 1, troops: army(10, 10, 10, 10), formation: 'hanay' as const };
    expect(playerSide(G, court('labaw', 'labaw'), o, T0).quality?.talim).toBeCloseTo(1.06);
    expect(playerSide(G, court('bagwis', 'labaw'), o, T0).quality?.talim).toBe(1);
  });
  it('Lam-ang brings more of the fallen home', () => {
    const o = { stage: 6, troops: army(50, 50, 50, 50), formation: 'hanay' as const };
    const result = simulate(G.battle, { stage: 6, player: playerSide(G, court('lamang', 'lamang'), o, T0) }, 3);
    const back = (leader: HeroId) => settleBattle(G, court(leader, 'lamang'), o, result, T0).own;
    const [a, b] = [back('lamang'), back('bagwis')];
    expect(troopTotal(a.wounded)).toBeGreaterThan(troopTotal(b.wounded));
    expect(troopTotal(a.wounded) + troopTotal(a.dead)).toBe(troopTotal(b.wounded) + troopTotal(b.dead));
  });
  it('voyages follow the captain; trade and building follow everyone at court', () => {
    const day = G.sea.places; const to = Object.keys(day)[0] as keyof typeof day;
    expect([voyageMs(G, to, 'humadapnon'), voyageMs(G, to, 'bagwis')]).toEqual([Math.round(day[to].ms * 0.85), day[to].ms]);
    const d = court('bagwis', 'humabon', 'lakandula', 'bernardo');
    expect(courtSignature(G, d, 'trade')).toBeCloseTo(0.07);
    expect(signature(G, 'humabon', 'build')).toBe(0);
    const f = Object.keys(d.ties)[0] as keyof SaveDocument['ties'];
    expect(tradeRate(G, d, f, 'palay').rate / tradeRate(G, court('bagwis'), f, 'palay').rate).toBeCloseTo(1.07);
    expect(buildMs(G, d, 'palayan', 3)).toBe(Math.round(upgradeTimeMs(G, 'palayan', 3) * 0.94));
  });
});

it('kingdoms of version 35 meet Sumuroy, Magat Salamat, Bantugan, Handyong, Tambuli and Naimas as strangers', () => {
  const d = fresh();
  const NEW = ['sumuroy', 'salamat', 'bantugan', 'handyong', 'tambuli', 'naimas', 'sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
  const less = <T extends object>(o: T): object => Object.fromEntries(Object.entries(o).filter(([k]) => !NEW.includes(k)));
  const old = { ...d, heroXp: { ...less(d.heroXp), bagwis: 100 }, heroStars: less(d.heroStars), heroSkills: less(d.heroSkills), weapons: { ...less(d.weapons), bagwis: 2 } };
  expect(parseSaveDocument(upgrade(old, 35), G)).toEqual({ ...d, heroXp: { ...d.heroXp, bagwis: 100 }, weapons: { ...d.weapons, bagwis: 2 } });
});

it('kingdoms of version 33 meet Dagohoy, Urduja, Aliguyon, Nurjana, Taray and Anwar as strangers', () => {
  const d = fresh();
  const NEW = ['dagohoy', 'urduja', 'aliguyon', 'nurjana', 'taray', 'anwar', 'sumuroy', 'salamat', 'bantugan', 'handyong', 'tambuli', 'naimas', 'sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
  const less = <T extends object>(o: T): object => Object.fromEntries(Object.entries(o).filter(([k]) => !NEW.includes(k)));
  const old = { ...d, heroXp: { ...less(d.heroXp), bagwis: 100 }, heroStars: less(d.heroStars), heroSkills: less(d.heroSkills), weapons: { ...less(d.weapons), bagwis: 2 } };
  expect(parseSaveDocument(upgrade(old, 33), G)).toEqual({ ...d, heroXp: { ...d.heroXp, bagwis: 100 }, weapons: { ...d.weapons, bagwis: 2 } });
});

it('older saves meet the new heroes as strangers', () => {
  const d = fresh();
  const NEW = ['humabon', 'diego', 'lamang', 'humadapnon', 'labaw', 'bernardo', 'dagohoy', 'urduja', 'aliguyon', 'nurjana', 'taray', 'anwar', 'sumuroy', 'salamat', 'bantugan', 'handyong', 'tambuli', 'naimas', 'sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
  const less = <T extends object>(o: T): object => Object.fromEntries(Object.entries(o).filter(([k]) => !NEW.includes(k)));
  expect(parseSaveDocument(upgrade({ ...d, heroXp: less(d.heroXp), heroStars: less(d.heroStars), heroSkills: less(d.heroSkills) }, 26), G)).toEqual(d);
});

it('kingdoms of version 38 meet Sikatuna, Kalangitan, Palaris, Tuwaang, Agyu and Kuyag as strangers', () => {
  const d = fresh();
  const NEW = ['sikatuna', 'kalangitan', 'palaris', 'tuwaang', 'agyu', 'kuyag'];
  const less = <T extends object>(o: T): object => Object.fromEntries(Object.entries(o).filter(([k]) => !NEW.includes(k)));
  const old = { ...d, heroXp: { ...less(d.heroXp), bagwis: 100 }, heroStars: less(d.heroStars), heroSkills: less(d.heroSkills), weapons: { ...less(d.weapons), bagwis: 2 } };
  expect(parseSaveDocument(upgrade(old, 38), G)).toEqual({ ...d, heroXp: { ...d.heroXp, bagwis: 100 }, weapons: { ...d.weapons, bagwis: 2 } });
});
