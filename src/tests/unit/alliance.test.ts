import { describe, expect, it } from 'vitest';
import { parseSaveDocument, type SaveDocument } from '../../application/save-document';
import { kingdomView, prepView } from '../../application/view';
import type { FactionId } from '../../content/game/diplomacy';
import {
  aidTroops, answerRequest, checkBattle, chooseHero, fightStage, guestOf, heroJoined, inviteGuest, isAllied, openRequest, passTrial, playerSide, refreshDay, signPact, summonHeroes, sweepStage, troopTotal, type Outcome, type Tie,
} from '../../core/index';
import { G, T0, army, fresh, levels, rich, upgrade, withTroops, won, seasoned } from '../fixtures/game';

const DAY = 86_400_000;
const must = <X>(r: Outcome<SaveDocument, X>): { state: SaveDocument } & X => { if (!r.ok) throw new Error(r.code); return r; };
const code = (r: Outcome<SaveDocument, unknown>): string => (r.ok ? 'ok' : r.code);
const tie = (d: SaveDocument, f: FactionId, t: Partial<Tie>): SaveDocument => ({ ...d, ties: { ...d.ties, [f]: { ...d.ties[f], ...t } } });
const dangal = (d: SaveDocument, n: number): SaveDocument => ({ ...d, economy: { ...d.economy, resources: { ...d.economy.resources, dangal: n } } });
const land = (): SaveDocument => dangal({ ...rich(levels(fresh(), { bahayHari: 8, kamalig: 5, bulwagan: 5 }, 3)), stageStars: won(3, 3, 3) }, 400);
const at = (f: FactionId, ugnayan: number, t: Partial<Tie> = {}): SaveDocument => tie(land(), f, { ugnayan, ...t });
const ally = (f: FactionId, d = land()): SaveDocument => tie(d, f, { ugnayan: 60, pact: true, trials: G.diplomacy.trials[f].list.slice(0, G.diplomacy.trials[f].needed).map((x) => x.id) });
const valid = (d: SaveDocument): void => expect(parseSaveDocument(d, G)).toEqual(d);

describe('requests', () => {
  it('come from friendly peoples, one a day, each in turn', () => {
    expect(openRequest(G, at('ilaya', 10), 'ilaya')).toBeNull();
    let d = at('ilaya', 11);
    const heard: string[] = [];
    for (let i = 0; i < 4; i++) {
      heard.push(openRequest(G, d, 'ilaya')!.id);
      d = must(answerRequest(G, d, 'ilaya', true)).state;
      expect(openRequest(G, d, 'ilaya')).toBeNull();
      expect(code(answerRequest(G, d, 'ilaya', true))).toBe('NO_REQUEST');
      d = refreshDay(G, d, T0 + (i + 1) * DAY, 1).state;
    }
    expect(heard).toEqual(['ferry', 'tools', 'oathFeast', 'ferry']);
  });
  it('give +10 for help, within the daily limit, and -8 for a refusal', () => {
    const yes = must(answerRequest(G, at('ilaya', 20), 'ilaya', true));
    expect(yes.change).toBe(10);
    expect(yes.state.economy.resources.kahoy).toBe(1300);
    expect(yes.state.ties.ilaya).toMatchObject({ ugnayan: 30, gained: 10, answered: 1 });
    valid(yes.state);
    expect(must(answerRequest(G, at('ilaya', 20, { gained: 12 }), 'ilaya', true)).change).toBe(3);
    const no = must(answerRequest(G, at('ilaya', 20), 'ilaya', false));
    expect(no.state.ties.ilaya).toMatchObject({ ugnayan: 12, gained: 0, answered: 1 });
    expect(no.state.economy).toEqual(land().economy);
    valid(no.state);
  });
  it('left unanswered cost nothing', () => {
    expect(refreshDay(G, at('ilaya', 20), T0 + DAY, 1).state.ties.ilaya).toMatchObject({ ugnayan: 20, answered: 0 });
  });
});

describe('trials and pacts', () => {
  it('need 50 Ugnayan, the trial and 150 Dangal', () => {
    expect(passTrial(G, at('ilaya', 49), 'ilaya', 'ledger')).toMatchObject({ code: 'NEEDS_UGNAYAN', amount: 50 });
    expect(code(signPact(G, at('ilaya', 50), 'ilaya'))).toBe('TRIAL_NOT_MET');
    const passed = must(passTrial(G, at('ilaya', 50), 'ilaya', 'ledger')).state;
    expect(passed.economy.resources.ginto).toBe(1200);
    expect(code(passTrial(G, passed, 'ilaya', 'ledger'))).toBe('NO_REQUEST');
    expect(code(passTrial(G, passed, 'ilaya', 'word'))).toBe('NO_REQUEST');
    expect(signPact(G, dangal(passed, 149), 'ilaya')).toMatchObject({ code: 'NOT_ENOUGH_RESOURCES', missing: { dangal: 1 } });
    const signed = must(signPact(G, passed, 'ilaya')).state;
    expect(signed.economy.resources.dangal).toBe(250);
    expect(isAllied(G, signed, 'ilaya')).toBe(true);
    expect(code(signPact(G, signed, 'ilaya'))).toBe('NO_REQUEST');
    valid(signed);
  });
  it('can ask for a victory or for fair judgments instead of goods', () => {
    expect(code(passTrial(G, at('dagatPulo', 50), 'dagatPulo', 'strength'))).toBe('TRIAL_NOT_MET');
    expect(code(passTrial(G, { ...at('dagatPulo', 50), stageStars: won(1, 1, 1, 1, 1) }, 'dagatPulo', 'strength'))).toBe('ok');
    expect(code(passTrial(G, at('hagdanan', 50), 'hagdanan', 'fairness'))).toBe('TRIAL_NOT_MET');
    expect(code(passTrial(G, { ...at('hagdanan', 50), court: { ...fresh().court, judged: 10 } }, 'hagdanan', 'fairness'))).toBe('ok');
  });
  it('need two of the three houses of the Kasultanan', () => {
    const one = must(passTrial(G, at('kasultanan', 50), 'kasultanan', 'lawa')).state;
    expect(code(signPact(G, one, 'kasultanan'))).toBe('TRIAL_NOT_MET');
    expect(code(signPact(G, must(passTrial(G, one, 'kasultanan', 'ilog')).state, 'kasultanan'))).toBe('ok');
  });
  it('rest while Ugnayan is below 50', () => {
    const d = tie(ally('amihan'), 'amihan', { ugnayan: 49 });
    expect(isAllied(G, d, 'amihan')).toBe(false);
    expect(code(inviteGuest(G, d, 'amihan'))).toBe('NOT_ALLIED');
    valid(d);
  });
});

describe('guest heroes', () => {
  it('join for 150 Dangal, once, if they have not joined already', () => {
    expect((['ilaya', 'dagatPulo', 'hagdanan', 'kasultanan', 'amihan'] as const).map((f) => guestOf(G, land(), f))).toEqual([null, 'alon', 'lagud', 'salihah', 'agum']);
    const r = must(inviteGuest(G, ally('kasultanan'), 'kasultanan'));
    expect(r.hero).toBe('salihah');
    expect(r.state.economy.resources.dangal).toBe(250);
    expect(heroJoined(G.heroes, r.state, 'salihah')).toBe(true);
    expect(code(inviteGuest(G, r.state, 'kasultanan'))).toBe('HERO_ABSENT');
    valid(r.state);
    const called = { ...ally('dagatPulo'), summon: { ...fresh().summon, called: ['alon' as const], total: 1, sinceDakila: 1, sinceAlamat: 1 } };
    expect(code(inviteGuest(G, called, 'dagatPulo'))).toBe('HERO_ABSENT');
  });
  it('count as heroes the player has when others are called', () => {
    const guest = must(inviteGuest(G, ally('kasultanan'), 'kasultanan')).state;
    let seen = false;
    for (let seed = 0; seed < 60 && !seen; seed++) {
      const r = must(summonHeroes(G, { ...guest, summon: { ...guest.summon, seed }, inventory: { ...guest.inventory, panawagan: 1 } }, 1));
      if (r.called[0]!.id !== 'salihah') continue;
      seen = true;
      expect(r.called[0]).toMatchObject({ isNew: false, fragments: 10 });
      valid(r.state);
    }
    expect(seen).toBe(true);
    expect(code(chooseHero(G, { ...guest, summon: { ...guest.summon, total: 120 } }, 'salihah'))).toBe('HERO_ABSENT');
  });
});

describe('troops from an ally', () => {
  const base = (): SaveDocument => ally('kasultanan', withTroops(land(), army(150, 100)));
  const order = { stage: 4, troops: army(150, 100), formation: 'hanay' as const, ally: 'kasultanan' as const };
  it('add 100 of their own kind, beyond the army limit, for allies only', () => {
    expect(aidTroops(G, 'kasultanan')).toEqual(army(0, 100));
    expect(playerSide(G, base(), order, T0).troops).toEqual(army(150, 200));
    expect(checkBattle(G, base(), { ...order, ally: 'amihan' })?.code).toBe('NOT_ALLIED');
    const cap = kingdomView(G, base()).army.cap;
    expect(checkBattle(G, withTroops(base(), army(cap)), { ...order, troops: army(cap) })).toBeUndefined();
    expect(checkBattle(G, base(), { ...order, troops: army() })?.code).toBe('EMPTY_ARMY');
  });
  it('share the losses, and never cost the player more than was sent', () => {
    let lostAny = false;
    for (let seed = 0; seed < 40; seed++) {
      const d = { ...base(), battleSeed: seed };
      const { state, report } = must(fightStage(G, d, { ...order, stage: 4 }, T0));
      const lost = troopTotal(report.own.wounded) + troopTotal(report.own.dead);
      expect(lost + report.aid!.lost).toBe(troopTotal(report.result.player.lost));
      expect(troopTotal(report.own.standing) + lost).toBe(250);
      expect(Math.min(...Object.values(report.own.standing), report.aid!.sent - report.aid!.lost)).toBeGreaterThanOrEqual(0);
      expect(state.army.available).toEqual(report.own.standing);
      if (report.aid!.lost > 0) lostAny = true;
      valid(state);
    }
    expect(lostAny).toBe(true);
  });
  it('change nothing for a battle without an ally', () => {
    const r = must(fightStage(G, base(), { ...order, ally: null }, T0)).report;
    expect(r.aid).toBeNull();
    expect(r.own).toMatchObject({ standing: r.result.player.remainingTroops, wounded: r.result.player.wounded, dead: r.result.player.dead });
  });
  it('also help in the forecast and in a sweep', () => {
    expect(prepView(G, base(), order).refusal).toBeNull();
    expect(must(sweepStage(G, base(), { ...order, stage: 1 }, T0)).report.aid).toMatchObject({ from: 'kasultanan', sent: 100 });
  });
});

describe('alliances in the save and the view', () => {
  it('upgrades v19 saves and refuses impossible ones', () => {
    const d = at('ilaya', 20);
    const drop = <T extends object>(o: T): object => { const { salihah: _s, agum: _a, ...rest } = o as Record<string, unknown>; return rest; };
    const ties = Object.fromEntries(Object.entries(d.ties).map(([f, { requestDay: _r, answered: _n, trials: _t, pact: _p, guest: _g, ...t }]) => [f, t]));
    expect(parseSaveDocument(upgrade({ ...d, ties, heroXp: drop(d.heroXp), heroStars: drop(d.heroStars), heroSkills: drop(d.heroSkills) }, 19), G)).toEqual(seasoned(d));
    const guest = must(inviteGuest(G, ally('kasultanan'), 'kasultanan')).state;
    for (const bad of [
      tie(d, 'ilaya', { pact: true }), tie(d, 'ilaya', { trials: ['word'] }), tie(guest, 'kasultanan', { trials: ['lawa'] }), tie(guest, 'kasultanan', { guest: 'agum' }), tie(d, 'ilaya', { guest: 'marikit' }),
      tie(guest, 'kasultanan', { pact: false }), { ...guest, summon: { ...guest.summon, called: ['salihah' as const], total: 1 } }, tie(d, 'ilaya', { answered: -1 }),
    ]) expect(() => parseSaveDocument(bad, G)).toThrow();
  });
  it('shows requests, trials and guests', () => {
    const list = kingdomView(G, ally('amihan', at('kasultanan', 55))).neighbors.list;
    expect(list.find((f) => f.id === 'kasultanan')).toMatchObject({ allied: false, trialsNeeded: 2, request: { id: 'ribs', house: 'tabid', gain: 10, refusal: null }, trials: [{ refusal: null }, {}, {}], pactRefusal: { code: 'TRIAL_NOT_MET' } });
    expect(list.find((f) => f.id === 'amihan')).toMatchObject({ allied: true, guest: { hero: 'agum', here: false, refusal: null }, aid: { troops: 'mamamana', count: 100 } });
  });
});
