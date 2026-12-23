import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { nextWalkIn, outside, townIds, visitOffers, visitPerson, walksLeft } from '../../core/index';
import type { TownId } from '../../content/court/visits';
import { TOWNSFOLK } from '../../ui/visit-text';
import { G, T0, fresh, levels, rich, upgrade } from '../fixtures/game';

const V = G.visits;
const IDS = townIds(G);
const ready = (kl = 2): SaveDocument => levels(rich(fresh()), { bahayHari: kl, kamalig: 5 });
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };
const met = (d: SaveDocument, m: Partial<Record<TownId, number>>, rest = 0): SaveDocument =>
  ({ ...d, visits: { fullAtUtcMs: T0, met: Object.fromEntries(IDS.map((id) => [id, m[id] ?? rest])) as Record<TownId, number> } });

describe('walks', () => {
  it('start full, are used one at a time, and come back one by one', () => {
    let d = ready();
    expect(walksLeft(G, d, T0)).toBe(V.max);
    for (let i = V.max; i > 0; i--) { d = must(visitPerson(G, d, outside(G, d)[0]!, 0, 1, T0)).state; expect(walksLeft(G, d, T0)).toBe(i - 1); }
    expect(code(visitPerson(G, d, outside(G, d)[0]!, 0, 1, T0))).toBe('NO_WALKS');
    expect(nextWalkIn(G, d, T0)).toBe(V.everyMs);
    expect([V.everyMs - 1, V.everyMs, 2 * V.everyMs, 99 * V.everyMs].map((t) => walksLeft(G, d, T0 + t))).toEqual([0, 1, 2, V.max]);
    expect(nextWalkIn(G, d, T0 + V.everyMs + 1000)).toBe(V.everyMs - 1000);
    expect(nextWalkIn(G, d, T0 + 99 * V.everyMs)).toBe(0);
  });
  it('do not lose the time already rested', () => {
    const one = must(visitPerson(G, ready(), 'uhay', 0, 0, T0)).state;
    const two = must(visitPerson(G, one, 'agos', 0, 0, T0 + V.everyMs - 1)).state;
    expect(walksLeft(G, two, T0 + V.everyMs)).toBe(V.max - 1);
  });
  it('need Kingdom 2', () => expect(visitPerson(G, ready(1), 'uhay', 0, 0, T0)).toMatchObject({ code: 'NEEDS_KINGDOM_LEVEL', amount: 2 }));
});

describe('people', () => {
  it('someone new comes each time until all are known', () => {
    let d = ready();
    const seen = new Set<TownId>();
    for (let i = 0; i < IDS.length; i++) { const id = outside(G, d)[Math.min(2, IDS.length - 1 - i)]!; seen.add(id); d = must(visitPerson(G, d, id, 0, 1, T0 + i * V.everyMs)).state; }
    expect(seen.size).toBe(IDS.length);
  });
  it('only those outside can be visited, and only for the story they are telling', () => {
    expect(code(visitPerson(G, ready(), 'tukod', 0, 0, T0))).toBe('STORY_LOCKED');
    expect(code(visitPerson(G, ready(), 'uhay', 1, 0, T0))).toBe('STORY_LOCKED');
    expect(code(visitPerson(G, ready(), 'uhay', 0, 2, T0))).toBe('STORY_LOCKED');
  });
  it('gifts and costs grow with the kingdom, Dangal and items do not', () => {
    expect(visitOffers(G, ready(4), 'uhay')[0]?.gain.resources).toEqual({ palay: 160 });
    expect(visitOffers(G, ready(4), 'uhay')[1]?.gain.resources).toEqual({ dangal: 2 });
  });
  it('a choice with a cost is paid, and refused without the means', () => {
    const d = met(ready(3), { uhay: 1 }, 1);
    const r = must(visitPerson(G, d, 'uhay', 1, 0, T0));
    expect(r.state.economy.resources.ginto).toBe(d.economy.resources.ginto - 60);
    expect(r.state.economy.resources.palay).toBe(d.economy.resources.palay + 240);
    const poor = { ...d, economy: { ...d.economy, resources: { ...d.economy.resources, ginto: 0 } } };
    expect(visitPerson(G, poor, 'uhay', 1, 0, T0)).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { ginto: 60 } });
  });
  it('the last story makes a friend once, then the stories begin again', () => {
    const r = must(visitPerson(G, met(ready(), {}, 2), 'laot', 2, 0, T0));
    expect(r.friend?.items).toEqual({ panawagan: 1 });
    expect(must(visitPerson(G, met(ready(), {}, 5), 'laot', 2, 0, T0)).friend).toBeNull();
    expect(must(visitPerson(G, met(ready(), {}, 3), 'laot', 0, 0, T0)).friend).toBeNull();
  });
  it('every person has words for every story, and every story a free choice', () => {
    expect(Object.keys(TOWNSFOLK)).toEqual([...IDS]);
    for (const id of IDS) {
      expect(TOWNSFOLK[id].tales).toHaveLength(V.people[id].stories.length);
      for (const s of V.people[id].stories) expect(s.some((o) => !o.cost)).toBe(true);
      for (const t of TOWNSFOLK[id].tales) expect([t.line, ...t.says.flat()].every((x) => x.length > 3)).toBe(true);
    }
  });
});

it('the view shows walks, people and choices', () => {
  const v = kingdomView(G, ready()).visits;
  expect(v).toMatchObject({ open: true, left: 5, nextSeconds: 0 });
  expect(v.people.filter((p) => p.outside).map((p) => p.id)).toEqual(['uhay', 'agos', 'laot']);
});

it('saves: version 29 starts with nobody met, and damaged visits are refused', () => {
  const d = fresh();
  const { visits, ...old } = d;
  expect(parseSaveDocument(upgrade(old, 29), G)).toEqual(d);
  const used = must(visitPerson(G, ready(), 'uhay', 0, 0, T0)).state;
  expect(parseSaveDocument(JSON.parse(JSON.stringify(used)), G).visits).toEqual(used.visits);
  for (const bad of [{ ...visits, fullAtUtcMs: 5 }, { ...visits, met: {} }, { ...visits, met: { ...visits.met, uhay: -1 } }, { ...visits, met: { ...visits.met, uhay: 1 } }]) {
    expect(() => parseSaveDocument({ ...d, visits: bad }, G)).toThrow();
  }
});
