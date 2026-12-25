import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import { decide, fightStage, firstClearReward, type Outcome } from '../../core/index';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const stars = (n: number): number[] => won(...Array<number>(n).fill(1));
const at = (n: number, kl = 6): SaveDocument => ({ ...withTroops(rich(levels(fresh(), { bahayHari: kl, kamalig: 5 }, kl)), army(100, 100, 60)), stageStars: stars(n) });

describe('Chapter 3', () => {
  it('opens at Kingdom Level 5 after Stage 10', () => {
    const order = { stage: 11, troops: army(100, 100, 60), formation: 'hanay' as const };
    expect(fightStage(G, at(10, 4), order, T0)).toEqual({ ok: false, code: 'NEEDS_KINGDOM_LEVEL', amount: 5 });
    expect(fightStage(G, at(10, 5), order, T0).ok).toBe(true);
    expect(fightStage(G, at(9, 5), order, T0)).toMatchObject({ code: 'STAGE_LOCKED' });
    expect(kingdomView(G, at(10, 4)).stages[10]).toEqual({ stage: 11, chapter: 3, weather: null, fire: null, fog: null, stars: 0, unlocked: false, needsKL: 5 });
    expect(firstClearReward(G, 15)).toMatchObject({ panawagan: 10, resources: { palay: 435, kahoy: 435, ginto: 530 }, aralSmall: 7 });
  });
  it('is added to older saves, not yet won, with no choice made', () => {
    const { choices: _c, ...old } = at(10);
    expect(parseSaveDocument(upgrade(old, 20), G)).toEqual(seasoned(at(10)));
  });
});

describe('story choices', () => {
  it('are asked once the stage is won, and made only once', () => {
    expect(kingdomView(G, at(10)).choices).toEqual([]);
    expect(decide(G, at(10), 'rations', 0)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(kingdomView(G, at(11)).choices).toMatchObject([{ id: 'rations', chosen: null, options: [{ refusal: null }, {}, {}] }]);
    const r = must(decide(G, at(11), 'rations', 0));
    expect(r.state.economy.resources.palay).toBe(at(11).economy.resources.palay - 300);
    expect(r.state.court.habag).toBe(5);
    expect(r.state.ties).toEqual(at(11).ties);
    expect(decide(G, r.state, 'rations', 1)).toMatchObject({ code: 'CHOICE_LOCKED' });
    expect(parseSaveDocument(r.state, G)).toEqual(r.state);
    expect(decide(G, at(11), 'rations', 3)).toMatchObject({ code: 'CHOICE_LOCKED' });
  });
  it('about the stolen rice change the friendship of every people, within its limits', () => {
    const base = at(14);
    const d: SaveDocument = { ...base, ties: { ...base.ties, ilaya: { ...base.ties.ilaya, ugnayan: 98, gained: 15 }, amihan: { ...base.ties.amihan, ugnayan: -98 } } };
    const send = must(decide(G, d, 'aid', 0)).state;
    expect([send.ties.ilaya.ugnayan, send.ties.amihan.ugnayan, send.ties.hagdanan.ugnayan]).toEqual([100, -93, 5]);
    const keep = must(decide(G, d, 'aid', 2)).state;
    expect([keep.ties.ilaya.ugnayan, keep.ties.amihan.ugnayan, keep.ties.hagdanan.ugnayan]).toEqual([93, -100, -5]);
    expect(parseSaveDocument(keep, G)).toEqual(keep);
  });
  it('always leave a free option, and never cost what the player does not have', () => {
    const poor = { ...at(14), economy: { ...at(14).economy, resources: { palay: 0, kahoy: 0, bakal: 0, ginto: 0, dangal: 0 } } };
    expect(decide(G, poor, 'rations', 0)).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES' });
    expect(decide(G, poor, 'rations', 2).ok && decide(G, poor, 'aid', 0).ok).toBe(true);
  });
  it('are checked in saves', () => {
    for (const choices of [undefined, {}, { rations: 3, aid: null }, { rations: 0, aid: 0 }, { rations: -1, aid: null }]) expect(() => parseSaveDocument({ ...at(11), choices }, G)).toThrow();
  });
});
