import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { ConsortId } from '../../content/court/consorts';
import type { HeroId } from '../../content/heroes/roster';
import { arrived, commanderFor, giveTitle, makeRoom, meetInTown, productionBonuses, shareMeal, standBehind, supportOf, supporterOf, townIds, walksLeft, womanOut, type Bond } from '../../core/index';
import { CONSORT } from '../../ui/consort-text';
import { AT_COURT, FAMILY } from '../../ui/family-text';
import { G, T0, fresh, rich, upgrade, seasoned } from '../fixtures/game';

const IDS = Object.keys(G.consorts.people) as ConsortId[];
const F = G.family;
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const at = (bonds: Partial<Record<ConsortId, Partial<Bond>>>, friends = 0): SaveDocument => {
  const d = rich(fresh());
  const met = Object.fromEntries(townIds(G).map((id, i) => [id, i < friends ? 3 : 0])) as SaveDocument['visits']['met'];
  return { ...d, economy: { ...d.economy, buildings: { ...d.economy.buildings, bahayHari: 5 } }, visits: { met, fullAtUtcMs: friends ? T0 : null }, consorts: Object.fromEntries(IDS.map((id) => [id, { ...d.consorts[id], ...bonds[id] }])) as SaveDocument['consorts'] };
};
const WED: Partial<Bond> = { status: 'consort', scenes: 6, trust: 60, bond: 240 };
const reads = (d: SaveDocument): SaveDocument => parseSaveDocument(JSON.parse(JSON.stringify(d)), G);

describe('women met in town', () => {
  it('come out one at a time, once the king has friends there', () => {
    expect([0, 1, 3].map((n) => womanOut(G, at({}, n)))).toEqual([null, 'himig', 'himig']);
    expect(womanOut(G, at({ himig: { street: 3 } }, 2))).toBeNull();
    expect(womanOut(G, at({ himig: { street: 3 } }, 3))).toBe('sidlak');
    expect(womanOut(G, at({ himig: { street: 3 }, sidlak: { street: 3 } }, 4))).toBeNull();
    expect(womanOut(G, at({ himig: { street: 3 }, sidlak: { street: 3 } }, 5))).toBe('marilag');
    expect(womanOut(G, at({ himig: { street: 3 }, sidlak: { street: 3 }, marilag: { street: 3 } }, 7))).toBe('luningning');
  });
  it('take one walk for each talk, and come to court after the last', () => {
    let d = at({}, 1);
    const before = walksLeft(G, d, T0);
    for (const [talk, comes] of [[0, false], [1, false], [2, true]] as const) {
      const r = must(meetInTown(G, d, 'himig', talk, 1, T0));
      expect(r.comes).toBe(comes);
      d = reads(r.state);
    }
    expect([before - walksLeft(G, d, T0), arrived(G, d, 'himig'), d.consorts.himig.trust]).toEqual([3, true, 9]);
    expect(kingdomView(G, d).consorts.himig).toMatchObject({ arrived: true, trust: 9, town: { done: 3, total: 3 } });
  });
  it('refuse a wrong talk, a wrong answer, an unknown woman, and a tired king', () => {
    const d = at({}, 1);
    expect(code(meetInTown(G, d, 'himig', 1, 0, T0))).toBe('STORY_LOCKED');
    expect(code(meetInTown(G, d, 'himig', 0, 2, T0))).toBe('STORY_LOCKED');
    expect(code(meetInTown(G, d, 'sidlak', 0, 0, T0))).toBe('STORY_LOCKED');
    expect(code(meetInTown(G, d, 'hiyas', 0, 0, T0))).toBe('STORY_LOCKED');
    expect(code(meetInTown(G, { ...d, visits: { ...d.visits, fullAtUtcMs: T0 + G.visits.max * G.visits.everyMs } }, 'himig', 0, 0, T0))).toBe('NO_WALKS');
  });
});

describe('her place at court', () => {
  it('a room needs a close bond and a woman who stays, is paid once, and makes meals mean more', () => {
    expect(code(makeRoom(G, at({ hiyas: { scenes: 3, bond: 240 } }), 'hiyas'))).toBe('STORY_LOCKED');
    expect(code(makeRoom(G, at({ hiyas: { ...WED, bond: 59 } }), 'hiyas'))).toBe('STORY_LOCKED');
    const d = at({ hiyas: WED });
    const s = must(makeRoom(G, d, 'hiyas')).state;
    expect(s.economy.resources.kahoy).toBe(d.economy.resources.kahoy - F.room.cost.kahoy!);
    expect(code(makeRoom(G, s, 'hiyas'))).toBe('STORY_LOCKED');
    const meal = (x: SaveDocument): number => must(shareMeal(G, x, 'hiyas', T0)).state.consorts.hiyas.bond - x.consorts.hiyas.bond;
    expect(meal(s) - meal(d)).toBe(F.room.meal);
    expect(reads(s).consorts.hiyas.room).toBe(true);
  });
  it('a title adds to her bonus and to her help', () => {
    const d = at({ hiyas: WED });
    const s = must(giveTitle(G, d, 'hiyas')).state;
    expect(productionBonuses(G, s, T0).ginto - productionBonuses(G, d, T0).ginto).toBeCloseTo(F.title.bonus);
    expect(supportOf(G, s, 'hiyas') - supportOf(G, d, 'hiyas')).toBeCloseTo(F.title.support);
    expect(code(giveTitle(G, { ...d, economy: { ...d.economy, resources: { ...d.economy.resources, ginto: 0 } } }, 'hiyas'))).toBe('NOT_ENOUGH_RESOURCES');
  });
  it('a hero grows only in what she teaches, and has one woman behind them', () => {
    const d = at({ hiyas: { ...WED, bond: 0 }, ligaya: { ...WED, bond: 0 } });
    const w = { ...d, stageStars: d.stageStars.map((n, i) => (i < 2 ? 1 : n)) } as SaveDocument;
    const s = must(standBehind(G, w, 'hiyas', 'bagwis')).state;
    const [a, b] = [commanderFor(G, w, 'bagwis').attributes, commanderFor(G, s, 'bagwis').attributes];
    expect([b.pamumuno / a.pamumuno, b.talino / a.talino, b.lakas / a.lakas].map((n) => Math.round(n * 1000) / 1000)).toEqual([1.03, 1.015, 1]);
    const t = must(standBehind(G, s, 'ligaya', 'bagwis')).state;
    expect([supporterOf(t, 'bagwis'), t.consorts.hiyas.hero]).toEqual(['ligaya', null]);
    expect(kingdomView(G, t).heroes.find((h) => h.id === 'bagwis')?.behind?.her).toBe('ligaya');
    expect(must(standBehind(G, t, 'ligaya', null)).state.consorts.ligaya.hero).toBeNull();
  });
  it('refuses a guest, and a hero who has not joined', () => {
    expect(code(standBehind(G, at({ hiyas: { scenes: 3 } }), 'hiyas', 'bagwis'))).toBe('STORY_LOCKED');
    expect(code(standBehind(G, at({ hiyas: WED }), 'hiyas', 'urduja'))).toBe('HERO_ABSENT');
    expect(code(standBehind(G, at({ hiyas: WED }), 'hiyas', 'constructor' as HeroId))).toBe('HERO_ABSENT');
  });
});

describe('words and saves', () => {
  it('every woman is an adult and has all her words', () => {
    for (const id of IDS) {
      expect(G.consorts.people[id].age).toBeGreaterThanOrEqual(21);
      expect([AT_COURT[id].room[0], AT_COURT[id].title[0], AT_COURT[id].skill[0]].every((x) => x.length > 0)).toBe(true);
      expect((CONSORT[id].street ?? []).map((t) => t.says.length)).toEqual((G.consorts.people[id].town?.talks ?? []).map((t) => t.length));
      expect(FAMILY[id].talks).toHaveLength(F.talksAt.length);
      expect([...F.support.skills[id]].length).toBe(new Set(F.support.skills[id]).size);
    }
    expect(new Set(IDS.map((id) => F.support.skills[id].join())).size).toBe(IDS.length);
  });
  it('v35 keeps what an old save had, and refuses made-up places at court', () => {
    const d = at({ hiyas: WED });
    const old = JSON.parse(JSON.stringify(d)) as { schemaVersion: number; consorts: Record<string, Record<string, unknown>> };
    delete old.consorts.himig; delete old.consorts.sidlak; delete old.consorts.marilag; delete old.consorts.luningning;
    for (const b of Object.values(old.consorts)) for (const k of ['street', 'room', 'title', 'hero']) delete b[k];
    expect(parseSaveDocument(upgrade(old, 34), G)).toEqual(seasoned(d));
    for (const bad of [{ ...WED, bond: 59, room: true }, { ...WED, bond: 239, title: true }, { room: true, bond: 240 }, { ...WED, hero: 'urduja' as HeroId }, { street: 1 }]) expect(() => reads(at({ hiyas: bad }))).toThrow();
    expect(() => reads(at({ himig: { street: 4 } }, 1))).toThrow();
    expect(() => reads(at({ himig: { trust: 5 } }, 1))).toThrow();
    expect(() => reads(at({ hiyas: { ...WED, hero: 'bagwis' }, ligaya: { ...WED, hero: 'bagwis' } }))).toThrow();
  });
});
