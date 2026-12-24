import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { ConsortId } from '../../content/court/consorts';
import type { DateId, GiftId } from '../../content/court/family';
import { STRANGER, bondLevel, eveningOf, goOut, hearTalk, momentNow, offerGift, productionBonuses, shareMoment, tasteOf, wear, type Bond } from '../../core/index';
import { FAMILY, GIFT, MOMENT, PLACE } from '../../ui/family-text';
import { G, T0, fresh, rich, upgrade, won, NEW_RULER_BONUS } from '../fixtures/game';

const H = 3_600_000;
const F = G.family;
const IDS = Object.keys(G.consorts.people) as ConsortId[];
const at = (bonds: Partial<Record<ConsortId, Partial<Bond>>>, over: Partial<SaveDocument> = {}): SaveDocument => {
  const d = rich(fresh());
  return { ...d, ...over, consorts: Object.fromEntries(IDS.map((id) => [id, { ...d.consorts[id], ...bonds[id] }])) as SaveDocument['consorts'] };
};
const WED: Partial<Bond> = { status: 'consort', scenes: 6, trust: 60, bond: 120 };
const code = (r: { ok: boolean; code?: string }): string => (r.ok ? 'ok' : r.code ?? '');
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error(JSON.stringify(r)); return r as Extract<T, { ok: true }>; };

describe('bonds', () => {
  it('levels rise with points and add to her bonus only while she is consort', () => {
    expect([0, 59, 60, 1259, 1260, 9999].map((n) => bondLevel(G, n))).toEqual([1, 1, 2, 9, 10, 10]);
    expect(productionBonuses(G, at({ hiyas: { ...WED, bond: 0 } }), T0).ginto).toBeCloseTo(0.05 + NEW_RULER_BONUS, 6);
    expect(productionBonuses(G, at({ hiyas: { ...WED, bond: 1260 } }), T0).ginto).toBeCloseTo(0.095 + NEW_RULER_BONUS, 6);
    expect(productionBonuses(G, at({ hiyas: { scenes: 5, bond: 1260 } }), T0).ginto).toBe(NEW_RULER_BONUS);
  });
});

describe('evenings out', () => {
  const d = at({ hiyas: { scenes: 2, bond: 40 } });
  it('cost what they say, wait 20 hours, and reward the better answer', () => {
    const r = must(goOut(G, d, 'hiyas', 'river', 0, T0));
    expect([r.liked, r.bond, r.level, r.levelUp]).toEqual([2, 30, 2, true]);
    expect(r.state.economy.resources.ginto).toBe(d.economy.resources.ginto - 60);
    expect(r.state.consorts.hiyas).toMatchObject({ trust: 4, dates: 1, lastDateUtcMs: T0, scenes: 2 });
    expect(must(goOut(G, d, 'hiyas', 'river', 2, T0)).bond).toBe(12);
    expect(code(goOut(G, r.state, 'hiyas', 'river', 0, T0 + 20 * H - 1))).toBe('NOT_FREE_TO_MEET');
    expect(eveningOf(G, r.state, 'hiyas', 'river')).toBe(1);
    expect(code(goOut(G, r.state, 'hiyas', 'river', 0, T0 + 20 * H))).toBe('ok');
  });
  it('need her story to have begun, a close enough bond, a real answer and the means', () => {
    expect(code(goOut(G, at({ hiyas: { scenes: 1 } }), 'hiyas', 'river', 0, T0))).toBe('STORY_LOCKED');
    expect(code(goOut(G, d, 'hiyas', 'market', 0, T0))).toBe('STORY_LOCKED');
    expect(code(goOut(G, d, 'hiyas', 'river', 3, T0))).toBe('STORY_LOCKED');
    expect(code(goOut(G, at({ mayumi: { scenes: 2 } }), 'mayumi', 'river', 0, T0))).toBe('STORY_LOCKED');
    expect(code(goOut(G, d, 'constructor' as ConsortId, 'river', 0, T0))).toBe('STORY_LOCKED');
    expect(code(goOut(G, { ...d, economy: { ...d.economy, resources: { ...d.economy.resources, ginto: 59 } } }, 'hiyas', 'river', 0, T0))).toBe('NOT_ENOUGH_RESOURCES');
  });
});

describe('gifts and private talks', () => {
  it('a favorite means most, once every 20 hours, and the king remembers how she took it', () => {
    const d = at({});
    const r = must(offerGift(G, d, 'hiyas', 'song', T0));
    expect([r.taste, r.bond, r.state.consorts.hiyas.gifts]).toEqual(['love', 24, ['song']]);
    expect(must(offerGift(G, d, 'hiyas', 'pearl', T0)).bond).toBe(7);
    expect(code(offerGift(G, r.state, 'hiyas', 'cloth', T0 + H))).toBe('NOT_FREE_TO_MEET');
    expect(must(offerGift(G, r.state, 'hiyas', 'song', T0 + 20 * H)).state.consorts.hiyas.gifts).toEqual(['song']);
    expect(kingdomView(G, d).consorts.hiyas.gifts.list.every((g) => g.taste === null)).toBe(true);
    expect(kingdomView(G, r.state).consorts.hiyas.gifts.list.find((g) => g.id === 'song')?.taste).toBe('love');
  });
  it('talks open at their levels, each once; festival clothes at level 5', () => {
    const d = at({ hiyas: { scenes: 2, bond: 140 } });
    const r = must(hearTalk(G, d, 'hiyas'));
    expect(r.state.consorts.hiyas).toMatchObject({ talks: 1, bond: 140 });
    expect(code(hearTalk(G, r.state, 'hiyas'))).toBe('STORY_LOCKED');
    expect(code(hearTalk(G, at({ hiyas: { bond: 2000, talks: 3 } }), 'hiyas'))).toBe('STORY_LOCKED');
    expect([code(wear(G, d, 'hiyas', true)), code(wear(G, at({ hiyas: { bond: 360 } }), 'hiyas', true))]).toEqual(['STORY_LOCKED', 'ok']);
  });
});

describe('moments at home', () => {
  const heir = { name: 'Amihan', parent: 'hiyas' as const, bornUtcMs: T0, born: { pamamahala: 50, digma: 100, kalakalan: 50 }, taughtMs: { pamamahala: 0, digma: 0, kalakalan: 0 }, tutor: null, role: null, renown: 0, journeys: 0, journey: null, lastBattleUtcMs: null };
  it('happen only to those who are there, and take turns', () => {
    expect(momentNow(G, at({ hiyas: { bond: 500 } }), T0)).toBeNull();
    const ids = (d: SaveDocument): Set<string> => new Set(F.moments.map((_, i) => momentNow(G, { ...d, family: { moments: i, lastUtcMs: T0 } }, T0)?.moment.id ?? ''));
    expect(ids(at({ hiyas: WED }))).toEqual(new Set(['roof', 'letter', 'fever']));
    expect(ids(at({ hiyas: WED, ligaya: WED }, { heirs: [heir] })).size).toBe(8);
    const two = momentNow(G, at({ hiyas: WED, ligaya: WED }, { family: { moments: 1, lastUtcMs: T0 } }), T0);
    expect([two?.moment.id, two?.her, two?.other]).toEqual(['recipe', 'ligaya', 'hiyas']);
  });
  it('bring both women closer, teach the heir without passing 100, and wait 44 hours', () => {
    const both = at({ hiyas: WED, ligaya: WED }, { family: { moments: 1, lastUtcMs: T0 - 50 * H } });
    const r = must(shareMoment(G, both, 'recipe', 1, T0));
    expect([r.state.consorts.hiyas.bond, r.state.consorts.ligaya.bond, r.state.family]).toEqual([128, 128, { moments: 2, lastUtcMs: T0 }]);
    expect(code(shareMoment(G, r.state, momentNow(G, r.state, T0)?.moment.id ?? '', 0, T0 + 44 * H - 1))).toBe('NOT_FREE_TO_MEET');
    expect(code(shareMoment(G, both, 'roof', 0, T0))).toBe('STORY_LOCKED');
    const child = at({ hiyas: WED }, { heirs: [heir], family: { moments: 1, lastUtcMs: T0 - 50 * H } });
    expect(must(shareMoment(G, child, 'kite', 0, T0)).state.heirs[0]?.born).toEqual({ pamamahala: 50, digma: 100, kalakalan: 50 });
    expect(must(shareMoment(G, child, 'kite', 1, T0)).state.heirs[0]?.born.pamamahala).toBe(51);
  });
});

describe('content and saves', () => {
  it('every evening, gift, talk and moment has its words', () => {
    for (const id of IDS) {
      for (const place of Object.keys(F.dates) as DateId[]) {
        expect(FAMILY[id].dates[place].map((e) => e.says.length), `${id} ${place}`).toEqual(F.answers[id][place].map((a) => a.length));
        for (const a of F.answers[id][place]) expect([...a].sort()).toEqual([0, 1, 2]);
        expect(PLACE[place][0]).toBeTruthy();
      }
      expect(FAMILY[id].talks.length).toBe(F.talksAt.length);
      expect((Object.keys(F.gifts) as GiftId[]).filter((g) => tasteOf(G, id, g) === 'love').length).toBe(1);
      expect(F.tastes[id].like).not.toContain(F.tastes[id].love);
    }
    expect(Object.keys(GIFT)).toEqual(Object.keys(F.gifts));
    for (const m of F.moments) {
      const t = MOMENT[m.id];
      expect(t?.options.length, m.id).toBe(m.options.length);
      const all = JSON.stringify(t);
      expect([all.includes('{other}'), all.includes('{heir}')], m.id).toEqual([m.needs.consorts === 2, m.needs.heir === true]);
      expect(m.options.some((o) => !o.cost), m.id).toBe(true);
    }
  });
  it('broken bonds are refused', () => {
    const save = (b: Partial<Bond>, over: Partial<SaveDocument> = {}): SaveDocument => at({ hiyas: { scenes: 2, ...b } }, over);
    const good = { dates: 1, lastDateUtcMs: T0, lastGiftUtcMs: T0, gifts: ['song'] as GiftId[], bond: 360, talks: 1, festival: true };
    expect(parseSaveDocument(save(good), G).consorts.hiyas.festival).toBe(true);
    for (const b of [{ bond: -1 }, { bond: 1.5 }, { bond: 359 }, { bond: 100, festival: false }, { talks: 2 }, { gifts: ['gold' as GiftId] }, { gifts: ['song', 'song'] as GiftId[] }, { gifts: [] }, { lastDateUtcMs: null }, { dates: 0 }, { scenes: 1 }]) {
      expect(() => parseSaveDocument(save({ ...good, ...b }), G), JSON.stringify(b)).toThrow();
    }
    expect(() => parseSaveDocument(save({}, { family: { moments: 1, lastUtcMs: null } }), G)).toThrow();
    expect(() => parseSaveDocument(at({ sinag: { bond: 5 } }), G)).toThrow();
  });
  it('older saves count the scenes and meals already shared, and gain Mayumi and Sinag', () => {
    const d = { ...at({}), stageStars: won(1, 1) };
    const old = { hiyas: { trust: 60, scenes: 6, meals: 3, lastMetUtcMs: T0, status: 'consort' }, ligaya: { trust: 0, scenes: 0, meals: 0, lastMetUtcMs: null, status: 'guest' } };
    const { family: _f, ...rest } = d;
    const now = parseSaveDocument(upgrade({ ...rest, consorts: old }, 24), G);
    expect(now.consorts.hiyas).toEqual({ ...STRANGER, ...old.hiyas, bond: 144 });
    expect([now.consorts.mayumi, now.consorts.sinag, now.family]).toEqual([STRANGER, STRANGER, { moments: 0, lastUtcMs: null }]);
  });
  it('Mayumi comes after Stage 6 and Sinag after Stage 9', () => {
    const v = (n: number): boolean[] => { const c = kingdomView(G, { ...fresh(), stageStars: Array.from({ length: fresh().stageStars.length }, (_, i) => (i < n ? 1 : 0)) } as SaveDocument).consorts; return [c.mayumi.arrived, c.sinag.arrived]; };
    expect([v(5), v(6), v(9)]).toEqual([[false, false], [true, false], [true, true]]);
  });
});
