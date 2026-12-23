import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView } from '../../application/view';
import type { IsleId, IsleTaleId } from '../../content/game/isles';
import { armyCap, answerTale, baonLeft, battleNumber, canReach, checkChallenge, explore, fightChallenge, isleBattle, isleIds, isleNow, isleWhole, neighborsOf, placesOf, setGuide, taleAt } from '../../core/index';
import { ISLE, ISLE_TALE, isleChief } from '../../ui/isle-text';
import { G, fresh, levels } from '../fixtures/game';

const code = (r: { ok: boolean; code?: string } | undefined): string => (!r || r.ok ? 'ok' : r.code ?? '');
const got = <T>(r: { ok: boolean; state?: T }): T => { if (!r.ok) throw new Error(JSON.stringify(r)); return r.state as T; };
const NOW = fresh().lastSavedUtcMs;
const HOUR = 3_600_000;
/** A kingdom with a strong army and a very able hero. */
const home = (kl = 9): SaveDocument => {
  const d = levels(fresh(), { bahayHari: kl, kamalig: Math.min(kl, 6) }, 5);
  return { ...d, stageStars: d.stageStars.map((_, i) => (i < 10 ? 3 : 0)), heroXp: { ...d.heroXp, bagwis: 9e6 }, army: { ...d.army, available: { bantay: 200, talim: 200, mamamana: 200, sagwan: 0 } }, economy: { ...d.economy, troops: 600 } } as SaveDocument;
};
const order = (n: number) => ({ mode: 'isle' as const, stage: n, troops: { bantay: 30, talim: 30, mamamana: 30, sagwan: 0 }, formation: 'hanay' as const });
const TALE = 'tale';
const most = (d: SaveDocument) => { const n = Math.floor(armyCap(G, d) / 3); return { bantay: n, talim: n, mamamana: n, sagwan: 0 }; };

describe('unknown islands', () => {
  it('are whole maps: every place can be reached, and every sign has its content and words', () => {
    for (const id of isleIds(G)) {
      const isle = G.isles.all[id];
      const places = placesOf(isle);
      expect(places.length).toBe(35);
      expect(isle.rows.every((r) => r.length === G.isles.columns && /^[~S.ftxb]+$/.test(r))).toBe(true);
      const count = (p: string): number => places.filter((x) => x === p).length;
      expect([count('landing'), count('find'), count(TALE), count('battle') + 1, count('chief')], id).toEqual([1, isle.finds.length, isle.tales.length, isle.battles.length, 1]);
      const seen = new Set([places.indexOf('landing')]);
      for (const t of seen) for (const k of neighborsOf(G, isle, t)) if (places[k] !== 'sea') seen.add(k);
      expect(seen.size, id).toBe(35 - count('sea'));
      expect(ISLE[id].paths.length).toBeGreaterThan(2);
    }
    const tales = isleIds(G).flatMap((id) => G.isles.all[id].tales);
    expect(new Set(tales).size).toBe(tales.length);
    expect([...tales].sort()).toEqual(Object.keys(ISLE_TALE).sort());
    for (const t of tales) { const o = G.isles.tales[t as IsleTaleId]; expect(o.length).toBe(2); expect(o[1]!.need).toBeUndefined(); }
  });
  it('open with the kingdom, one step at a time, for one baon each', () => {
    expect(code(explore(G, home(2), 'alitaptap', 27, NOW))).toBe('NEEDS_KINGDOM_LEVEL');
    expect(code(explore(G, home(), 'toString' as IsleId, 27, NOW))).toBe('NOT_READY');
    let d = home();
    expect(code(explore(G, d, 'alitaptap', 5, NOW))).toBe('TOO_FAR');
    expect(code(explore(G, d, 'alitaptap', 30, NOW))).toBe('TOO_FAR'); // the sea
    expect(baonLeft(G, d, NOW)).toBe(8);
    const r = explore(G, d, 'alitaptap', 33, NOW);
    expect(r).toMatchObject({ ok: true, place: 'path', granted: null, whole: null });
    d = got(r);
    expect(isleNow(G, d, 'alitaptap').at).toBe(33);
    expect(baonLeft(G, d, NOW)).toBe(7);
    expect(baonLeft(G, d, NOW + G.isles.baon.everyMs)).toBe(8);
    expect(code(explore(G, d, 'alitaptap', 33, NOW))).toBe('TOO_FAR');
    const tired = { ...d, isles: { ...d.isles!, fullAtUtcMs: NOW + 8 * G.isles.baon.everyMs } } as SaveDocument;
    expect(code(explore(G, tired, 'alitaptap', 28, NOW))).toBe('NO_BAON');
  });
  it('stop the guide at a tale until it is answered, and ask something of the guide', () => {
    let d = got(explore(G, home(), 'alitaptap', 31, NOW)); // the fisherman
    expect(taleAt(G, d, 'alitaptap', 31)?.tale).toBe('net');
    expect(canReach(G, d, 'alitaptap', 26)).toBe(false);
    const weak = { ...d, heroXp: fresh().heroXp } as SaveDocument;
    expect(code(answerTale(G, weak, 'alitaptap', 31, 0))).toBe('GUIDE_CANNOT');
    expect(code(answerTale(G, weak, 'alitaptap', 31, 1))).toBe('ok');
    expect(code(answerTale(G, d, 'alitaptap', 31, 2))).toBe('STORY_LOCKED');
    const r = answerTale(G, d, 'alitaptap', 31, 0);
    expect(r).toMatchObject({ ok: true, granted: { items: { aralMedium: 1 } } });
    d = got(r);
    expect(code(answerTale(G, d, 'alitaptap', 31, 1))).toBe('STORY_LOCKED');
    expect(canReach(G, d, 'alitaptap', 26)).toBe(true);
    expect(code(setGuide(G, d, 'gabriela'))).toBe('HERO_ABSENT');
    expect(got(setGuide(G, d, 'marikit')).isles?.guide).toBe('marikit');
  });
  it('number their battles, each on its own place, and nobody is hurt', () => {
    let n = 0;
    for (const id of isleIds(G)) for (const _ of G.isles.all[id].battles) { n += 1; const b = isleBattle(G, n)!; expect(b.id).toBe(id); expect(battleNumber(G, id, b.tile)).toBe(n); expect(b.chief).toBe(isleChief(n) !== undefined); }
    expect(isleBattle(G, n + 1)).toBeNull();
    expect(code(checkChallenge(G, home(), order(2), NOW))).toBe('STAGE_LOCKED');
    const met = got(explore(G, home(), 'alitaptap', 27, NOW));
    expect(code(checkChallenge(G, met, order(2), NOW))).toBe('ok');
    const lost = fightChallenge(G, { ...met, heroXp: fresh().heroXp } as SaveDocument, { ...order(2), troops: { bantay: 1, talim: 0, mamamana: 0, sagwan: 0 } }, NOW);
    expect(got(lost).isles!.seen.alitaptap!.tiles[27]).toBe('1');
    expect(baonLeft(G, got(lost), NOW)).toBe(6);
    const won = fightChallenge(G, met, { ...order(2), troops: most(met) }, NOW);
    if (!won.ok) throw new Error(won.code);
    expect(won.report.challenge).toMatchObject({ mode: 'isle', n: 2, prize: { granted: { resources: { palay: 200 } } } });
    expect(won.state.isles!.seen.alitaptap!.tiles[27]).toBe('2');
    expect(won.state.army).toEqual(met.army);
    expect(won.state.challenge.tries).toBe(met.challenge.tries);
    expect(baonLeft(G, won.state, NOW)).toBe(7);
  });
  it('can be explored to the last place, and then give their reward once', () => {
    // How hard the battles are does not matter here.
    const easy = { ...G, isles: { ...G.isles, all: Object.fromEntries(isleIds(G).map((i) => [i, { ...G.isles.all[i], battles: G.isles.all[i].battles.map((b) => ({ ...b, stage: 1 })) }])) } } as unknown as typeof G;
    for (const id of isleIds(G)) {
      let d = home();
      let now = NOW;
      let wholes = 0;
      for (let step = 0; !isleWhole(G, d, id); step += 1) {
        expect(step).toBeLessThan(40);
        const tile = placesOf(G.isles.all[id]).findIndex((_, t) => canReach(G, d, id, t));
        now += HOUR;
        const r = explore(G, d, id, tile, now);
        if (!r.ok) throw new Error(r.code);
        d = r.state;
        if (r.whole) wholes += 1;
        const n = r.place === 'battle' || r.place === 'chief' ? battleNumber(G, id, tile) : 0;
        if (r.place === TALE) { const a = answerTale(G, d, id, tile, 1); if (!a.ok) throw new Error(a.code); if (a.whole) wholes += 1; d = a.state; }
        if (n) { const f = fightChallenge(easy, d, { ...order(n), troops: most(d) }, now); if (!f.ok) throw new Error(f.code); expect(f.report.result.winner, id).toBe('player'); if (f.report.challenge?.whole) wholes += 1; d = f.state; }
        expect(() => parseSaveDocument(d, G)).not.toThrow();
      }
      expect(wholes, id).toBe(1);
      expect(kingdomView(G, d).isles.list.find((i) => i.id === id)).toMatchObject({ whole: true, done: kingdomView(G, d).isles.list.find((i) => i.id === id)!.places });
    }
  });
  it('refuse made-up maps in a save', () => {
    const d = got(explore(G, home(), 'alitaptap', 33, NOW));
    const { tiles, at } = d.isles!.seen.alitaptap!;
    const put = (i: number, c: string): string => tiles.slice(0, i) + c + tiles.slice(i + 1);
    const bad = (alitaptap: unknown, more = {}): unknown => ({ ...d, isles: { ...d.isles, seen: { alitaptap }, ...more } });
    expect(() => parseSaveDocument(d, G)).not.toThrow();
    for (const x of [{ tiles: put(7, '2'), at }, { tiles: put(34, '2'), at }, { tiles: put(28, '1'), at }, { tiles: put(32, '0'), at }, { tiles, at: 1 }, { tiles: tiles.slice(1), at: 3 }, { tiles }, null]) expect(() => parseSaveDocument(bad(x), G), JSON.stringify(x)).toThrow();
    expect(() => parseSaveDocument(bad({ tiles, at }, { guide: 'gabriela' }), G)).toThrow();
    expect(() => parseSaveDocument(bad({ tiles, at }, { fullAtUtcMs: 'x' }), G)).toThrow();
  });
  it('do not tell what is hidden in the mist', () => {
    const v = kingdomView(G, home()).isles.list[0]!;
    expect(v.tiles.filter((t) => t.place !== null).map((t) => t.place)).toEqual(['landing']);
    expect(v.tiles.filter((t) => t.reach).length).toBe(3);
  });
});
