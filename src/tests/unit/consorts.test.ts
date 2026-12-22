import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { Scene } from '../../content/court/consorts';
import { meet, productionBonuses, shareMeal, type Bond, type Outcome } from '../../core/index';
import { migrateV4ToV5 } from '../../infrastructure/migrations/v4-to-v5';
import { CONSORT } from '../../ui/consort-text';
import { G, T0, commander, fresh, harness, rich } from '../fixtures/game';

const H = 3_600_000;
const HIYAS = G.consorts.people.hiyas;
const TIDE = HIYAS.scenes.length - 1;
const at = (b: Partial<Bond>, over: Partial<SaveDocument> = {}): SaveDocument => { const d = rich(fresh()); return { ...d, ...over, consorts: { hiyas: { ...d.consorts.hiyas, ...b } } }; };
const code = (r: Outcome<SaveDocument>): string => (r.ok ? 'ok' : r.code);
/** Every way through a scene, as lists of choices. */
const paths = (s: Scene, n = 0): number[][] => (s.exchanges[n] ?? []).flatMap((c, i) => (c.next === null ? [[i]] : paths(s, c.next).map((p) => [i, ...p])));

describe('meetings', () => {
  it('a finished meeting adds its trust, moves the story and starts the wait', () => {
    const r = meet(G, at({}), 'hiyas', 'arrival', [1, 0, 0], T0);
    if (!r.ok) throw new Error(r.code);
    expect(r).toMatchObject({ trust: 9, parting: 'talked' });
    expect(r.state.consorts.hiyas).toEqual({ trust: 9, scenes: 1, meals: 0, lastMetUtcMs: T0, status: 'guest' });
    expect(code(shareMeal(G, r.state, 'hiyas', T0 + 12 * H - 1))).toBe('NOT_FREE_TO_MEET');
    expect(code(shareMeal(G, r.state, 'hiyas', T0 + 12 * H))).toBe('ok');
  });
  it('refuses unfinished, overlong or invented conversations', () => {
    for (const p of [[], [1], [1, 0], [1, 0, 0, 0], [9], [-1], [0.5]]) expect(code(meet(G, at({}), 'hiyas', 'arrival', p, T0)), String(p)).toBe('STORY_LOCKED');
    expect(code(meet(G, at({}), 'hiyas', 'river', [0, 0], T0))).toBe('STORY_LOCKED');
    expect(code(meet(G, at({}), 'toString' as never, 'arrival', [1, 0, 0], T0))).toBe('STORY_LOCKED');
  });
  it('later scenes wait for a victory, judgments or trust', () => {
    expect(code(meet(G, at({ scenes: 1 }), 'hiyas', 'river', [0, 0], T0))).toBe('STORY_LOCKED');
    expect(code(meet(G, at({ scenes: 1 }, { stageStars: [1, 1, 0, 0] }), 'hiyas', 'river', [0, 0], T0))).toBe('ok');
    expect(code(meet(G, at({ scenes: 2 }), 'hiyas', 'hall', [0, 0], T0))).toBe('STORY_LOCKED');
    expect(code(meet(G, at({ scenes: 2 }, { court: { ...fresh().court, judged: 3 } }), 'hiyas', 'hall', [0, 2], T0))).toBe('ok');
    expect(code(meet(G, at({ scenes: 3, trust: 11 }), 'hiyas', 'pearl', [0, 0], T0))).toBe('STORY_LOCKED');
  });
  it('trust stays within 0 and 100, and a meal needs Palay', () => {
    const low = meet(G, at({ scenes: 2 }, { court: { ...fresh().court, judged: 3 } }), 'hiyas', 'hall', [0, 2], T0);
    expect(low.ok && low.trust).toBe(0);
    const top = shareMeal(G, at({ trust: 98 }), 'hiyas', T0);
    expect(top.ok && [top.trust, top.state.consorts.hiyas.trust, top.state.economy.resources.palay]).toEqual([2, 100, 1460]);
    const d = at({});
    expect(code(shareMeal(G, { ...d, economy: { ...d.economy, resources: { ...d.economy.resources, palay: 39 } } }, 'hiyas', T0))).toBe('NOT_ENOUGH_RESOURCES');
  });
});

describe('the proposal', () => {
  const ask = (trust: number, choice: number) => {
    const r = meet(G, at({ scenes: TIDE, trust }), 'hiyas', 'tide', [choice], T0);
    if (!r.ok) throw new Error(r.code);
    return r;
  };
  it('she can say not yet, and can be asked again', () => {
    const r = ask(49, 0);
    expect(r.parting).toBe('notYet');
    expect(r.state.consorts.hiyas).toMatchObject({ status: 'guest', scenes: TIDE, trust: 49 });
  });
  it('she accepts at 50 trust, and Ginto income rises by 5%', () => {
    const r = ask(50, 0);
    expect(r.state.consorts.hiyas).toMatchObject({ status: 'consort', scenes: TIDE + 1 });
    const ginto = (d: SaveDocument): number => kingdomView(G, d, commander).resources.find((x) => x.id === 'ginto')?.perHour ?? 0;
    expect(ginto(r.state)).toBeCloseTo(ginto(at({})) * 1.05, 10);
    expect(productionBonuses(G, r.state)).toMatchObject({ ginto: 0.05, tahananTax: 0.05, palay: 0 });
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
  });
  it('friendship and letting her go keep the question open and add no bonus', () => {
    expect(ask(60, 1).state.consorts.hiyas).toMatchObject({ status: 'friend', scenes: TIDE });
    expect(ask(60, 2).state.consorts.hiyas).toMatchObject({ status: 'guest', scenes: TIDE });
    expect(productionBonuses(G, ask(60, 1).state).ginto).toBe(0);
  });
});

describe('content and saves', () => {
  it('every consort is an adult, and every conversation has words all the way through', () => {
    for (const [id, def] of Object.entries(G.consorts.people)) {
      expect(def.age).toBeGreaterThanOrEqual(21);
      const text = CONSORT[id as keyof typeof CONSORT];
      for (const s of def.scenes) {
        const t = text.scenes[s.id] ?? [];
        expect(t.map((x) => x.says.length), s.id).toEqual(s.exchanges.map((x) => x.length));
        s.exchanges.forEach((x, i) => x.forEach((c, j) => expect(Boolean(t[i]?.says[j]?.[1]), `${s.id} ${i}.${j}`).toBe(c.next === null)));
        expect(paths(s).length).toBeGreaterThan(0);
      }
    }
  });
  it('migrates v4 and rejects impossible relationships', () => {
    const { consorts: _consorts, ...rest } = fresh();
    expect(parseSaveDocument(migrateV4ToV5({ ...rest, schemaVersion: 4 }), G)).toEqual(fresh());
    for (const b of [{ trust: 101 }, { trust: -1 }, { scenes: 9 }, { status: 'wife' }, { status: 'consort' }, { scenes: TIDE + 1 }, { lastMetUtcMs: 'x' }]) {
      expect(() => parseSaveDocument(at(b as Partial<Bond>), G), JSON.stringify(b)).toThrow();
    }
  });
  it('a meeting survives a restart', async () => {
    const h = harness();
    const s = h.make();
    await s.start();
    expect(s.meet('hiyas', 'arrival', [0, 1, 0]).ok).toBe(true);
    await s.suspend();
    const again = h.make();
    await again.start();
    expect(again.document.consorts.hiyas).toMatchObject({ trust: 8, scenes: 1 });
  });
});
