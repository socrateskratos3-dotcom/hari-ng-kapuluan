import type { ActiveSkillId, BattleReport, KingdomView, StrikeKind, TroopCounts, TroopType } from '../../application';
import { TROOP_TYPES, troopTotal } from '../../application';
import { bar, button, icon, plain, troopArt } from '../components/parts';
import { ART, fieldArt, stormField, mistField, fireField, alabMap, outfitOf, painting } from '../art';
import { live } from '../live/live';
import { maskOf } from '../live/scenes';
import { HERO, captainOf, bossOf, skyOf, foeOf, SKILL, STRIKE, TRP, heroAt, num } from '../text';
import { STRIKE_NAME } from '../hero-text';

type Side = 'player' | 'enemy';
interface Frame {
  readonly round: number; readonly troops: Record<Side, TroopCounts>; readonly hp: Record<Side, number>;
  readonly line: string; readonly skill: string | null; readonly cast: ActiveSkillId | null; readonly by: Side; /** The troops whose own hero acts now. */ readonly troop: TroopType | null; readonly hit: Side | null; readonly winner: Side | null; readonly lost: number; readonly ms: number;
  /** The two commanders face each other before the armies move. */
  readonly meet: boolean;
  /** This round the fog hides the enemy. */
  readonly thick: boolean;
  /** Burning stones fall: what each army loses. */
  readonly burned: Readonly<Record<Side, number>> | null;
}

/** Which battle effect shows each special skill. */
const LOOK: Record<StrikeKind, ActiveSkillId> = { charge: 'sugod', guard: 'hasik', break: 'daluyong', daze: 'tuso' };

/** Turns the finished battle's event log into display frames. It shows the result; it never computes one. */
export function battleFrames(r: BattleReport): Frame[] {
  const foe = r.rival ? { meet: `The army of ${plain(r.rival.name)} waits for you.`, they: 'defenders' } : foeOf(r);
  const frames: Frame[] = [];
  let f: Frame | undefined;
  // The giant's health is shared with every other member's battle.
  let done = r.giant?.before ?? 0;
  const giantHp = (): number => Math.max(0, 1 - done / r.giant!.hp);
  const push = (n: Partial<Frame> & { ms: number }): void => {
    if (!f) return;
    f = { ...f, skill: null, cast: null, troop: null, hit: null, lost: 0, meet: false, burned: null, ...n };
    frames.push(f);
  };
  for (const e of r.result.events) {
    if (e.type === 'battle_start') {
      f = {
        round: 0, troops: { player: e.player.troops, enemy: e.enemy.troops }, hp: { player: e.player.hpPct, enemy: r.giant ? giantHp() : e.enemy.hpPct },
        line: foe.meet, skill: null, cast: null, by: 'player', troop: null, hit: null, winner: null, lost: 0, ms: 1500, meet: false, burned: null, thick: false,
      };
      if (r.rival || bossOf(r)) frames.push({ ...f, meet: true, ms: 3200 });
      frames.push(f);
    } else if (e.type === 'fog') push({ thick: true, line: `Fog hides the enemy. Your army hits ${Math.round((1 - e.hit) * 100)}% less hard.`, ms: 1300 });
    else if (e.type === 'round_start') push({ round: e.round, thick: false, line: `Round ${e.round}`, ms: 350 });
    else if (e.type === 'skill') push({ cast: e.skill, skill: `${SKILL[e.skill][0]}!`, by: e.side, line: e.side === 'player' ? `${captainOf(r).name} ${SKILL[e.skill][2]}` : r.rival ? `${HERO[r.rival.leader]} ${SKILL[e.skill][2]}` : bossOf(r)?.skill ?? '', ms: 2000 });
    else if (e.type === 'strike') {
      const who = heroAt(r, e.side, e.troop);
      push({ cast: LOOK[e.kind], troop: e.troop, by: e.side, skill: `${who ? STRIKE_NAME[who] : STRIKE[e.kind][0]}!`, line: e.side === 'player' ? `${who ? `${HERO[who]}: ` : ''}${e.kind === 'break' || e.kind === 'daze' ? '' : 'Your '}${STRIKE[e.kind][2](TRP[e.troop][0])}` : `${who ? HERO[who] : 'The enemy'}: ${e.kind === 'break' ? 'Your guard opens.' : e.kind === 'daze' ? 'Your troops hesitate.' : `Enemy ${STRIKE[e.kind][2](TRP[e.troop][0])}`}`, ms: 1500 });
    } else if (e.type === 'fire') {
      const burned = { player: troopTotal(e.losses.player), enemy: troopTotal(e.losses.enemy) };
      push({ burned, skill: 'Fire from the mountain!', by: 'enemy', troops: { player: e.player.troops, enemy: e.enemy.troops }, hp: { player: e.player.hpPct, enemy: e.enemy.hpPct }, line: `Burning stones fall on both armies. ${burned.player} of yours and ${burned.enemy} of theirs fall.`, ms: 1900 });
    } else if (e.type === 'attack' && f) {
      const hit: Side = e.side === 'player' ? 'enemy' : 'player';
      const big = r.giant !== undefined && hit === 'enemy';
      const lost = big ? Math.round(e.damage) : troopTotal(e.losses);
      if (big) done += lost;
      push({
        hit, lost, troops: { ...f.troops, [hit]: e.targetRemaining }, hp: { ...f.hp, [hit]: big ? giantHp() : e.targetHpPct }, ms: 900,
        line: big ? `Your army hits for ${num(lost)}.` : e.side === 'player' ? `Your army strikes. ${lost} enemies fall.` : `The ${foe.they} strike. ${lost} of yours fall.`,
      });
    } else if (e.type === 'battle_end') push({ winner: e.winner, line: r.giant ? (giantHp() === 0 ? `${bossOf(r)!.name} has had enough. It turns for home!` : 'Your army falls back, tired and proud. The giant is weaker now.') : r.result.reason === 'elimination' ? (e.winner === 'player' ? `No ${foe.they} are left standing. You win.` : 'None of your troops are left standing.') : e.winner === 'player' ? `The ${foe.they} break and run.` : 'Your army falls back.', ms: 1500 });
  }
  return frames;
}

/** Each squad is drawn as 8 fighters, 4 deep and 2 across. They fall in proportion to its losses, front rank first. */
const DEEP = 4;
const ACROSS = 2;
const SQUAD = DEEP * ACROSS;
const FALL_ORDER = Array.from({ length: SQUAD }, (_, i) => i).sort((a, b) => (b % DEEP) - (a % DEEP) || a - b);

export function battleScreen(r: BattleReport, frame: Frame, speed: number, pet: KingdomView['heroes'][number]['companion'] = null): string {
  const boss = r.rival ? { name: plain(r.rival.name), role: HERO[r.rival.leader], art: r.rival.leader } : bossOf(r);
  const sky = skyOf(r);
  const under = sky ? ` ${sky === 'fire' ? 'ash' : sky === 'mist' ? 'fog' : sky}` : '';
  const start = { player: r.result.player.startTroops, enemy: r.result.enemy.startTroops };
  const group = (s: Side, t: TroopType): string => {
    if (r.giant && s === 'enemy') return t === 'bantay' ? `<div class="squad colossus"><i style="background-image:url('${ART[r.giant.id]}');--cut:url('${maskOf(r.giant.id)}')"></i></div>` : '';
    const all = start[s][t];
    if (all === 0) return '';
    const n = frame.troops[s][t];
    const down = new Set(FALL_ORDER.slice(0, SQUAD - Math.ceil((n / all) * SQUAD)));
    const fighters = Array.from({ length: SQUAD }, (_, i) =>
      `<i class="${down.has(i) ? 'down' : ''}" style="--c:${i % DEEP};--r:${Math.floor(i / DEEP)}"></i>`).join('');
    const arrows = t === 'mamamana' && n > 0 && frame.hit !== null && frame.hit !== s ? '<u></u><u></u><u></u>' : '';
    const own = heroAt(r, s, t);
    return `<div class="squad ${t}${n === 0 ? ' gone' : ''}${own ? ' led' : ''}${frame.troop === t && frame.by === s ? ' acts' : ''}"><span>${own ? painting(own, '', '', s === 'enemy') : troopArt(t)}<b>${num(n)}</b> ${TRP[t][0]}</span><div class="figs" aria-hidden="true">${fighters}${arrows}</div></div>`;
  };
  const mood = (s: Side): string => (frame.round === 0 && !frame.winner ? ' march' : frame.winner ? (frame.winner === s ? ' cheer' : ' flee')
    : frame.hit === s ? ' hit' : frame.hit ? ' strike' : '');
  const side = (s: Side): string => `<div class="side ${s}${mood(s)}${frame.cast ? ` cast ${frame.cast} ${s === frame.by ? 'caster' : 'target'}` : ''}">${TROOP_TYPES.map((t) => group(s, t)).join('')}${(frame.hit === s && frame.lost > 0) || frame.burned?.[s] ? `<strong class="loss">−${num(frame.burned?.[s] ?? frame.lost)}</strong>` : ''}</div>`;
  if (frame.meet && boss) return `<div class="battle meet${under}" style="--spd:${speed}">${live(`versus|${outfitOf(captainOf(r).art)}|${boss.art}${pet ? `|${pet.id}${pet.grown ? '' : 'Young'}` : ''}`, fieldArt, 'duel', `${captainOf(r).name} faces ${boss.name}`)}
    <div class="foe-name"><small>${r.rival ? 'Rival ruler' : boss.role}</small><b>${boss.name}</b></div><strong class="versus" aria-hidden="true">VS</strong><div class="own-name"><b>${captainOf(r).name}</b><small>Dalisay</small></div>
    <p class="line" role="status">${frame.line}</p><div class="ctl">${button('Fight now', 'onward', { kind: 'primary' })}${button(`Skip ${icon('i-back', 16, 'flip')}`, 'skip')}</div></div>`;
  return `<div class="battle" style="--spd:${speed}"><div class="vs"><div><b class="lead">${painting(captainOf(r).art)}<span>Dalisay<small>${captainOf(r).name}</small></span></b>${bar(frame.hp.player, 'Your strength')}<small>${num(troopTotal(frame.troops.player))} troops</small></div>
    <div class="rnd"><small>Round</small><b>${frame.round || '–'}</b></div><div class="right"><b class="lead">${boss ? `<span>${boss.name}<small>${boss.role}</small></span>${painting(boss.art, '', '', true)}` : foeOf(r).foe}</b>${bar(frame.hp.enemy, 'Enemy strength', 'red')}<small>${r.giant ? `${num(Math.round(frame.hp.enemy * r.giant.hp))} strength` : `${num(troopTotal(frame.troops.enemy))} troops`}</small></div></div>
    <div class="field${under}${frame.thick ? ' thick' : ''}">${live(sky ? `field|${sky}` : 'field', sky === 'fire' ? fireField : sky === 'mist' ? mistField : sky ? stormField : fieldArt, 'ground')}${side('player')}${side('enemy')}${frame.skill ? `<div class="banner ${frame.burned ? 'mountain' : frame.cast ?? ''}" data-key="${frame.by}${frame.troop ?? ''}">${frame.burned ? `<img class="paint" src="${alabMap}" alt="">` : painting((frame.troop && heroAt(r, frame.by, frame.troop)) || (frame.by === 'enemy' && boss ? boss.art : captainOf(r).art), '', '', frame.by === 'enemy')}<b>${frame.skill}</b></div>` : ''}</div>
    <p class="line" role="status">${frame.line}</p><div class="ctl"><div class="speeds" role="group" aria-label="Speed">${[1, 2, 4].map((x) => `<button type="button" data-act="speed:${x}" aria-pressed="${x === speed}">${x}×</button>`).join('')}</div>${button(`Skip ${icon('i-back', 16, 'flip')}`, 'skip')}</div></div>`;
}
