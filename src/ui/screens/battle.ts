import type { ActiveSkillId, BattleReport, TroopCounts, TroopType } from '../../application';
import { TROOP_TYPES, troopTotal } from '../../application';
import { bar, button, icon, plain, troopArt } from '../components/parts';
import { fieldArt, painting } from '../art';
import { live } from '../live/live';
import { BOSS, HERO, chapterOf, SKILL, TRP, num } from '../text';

type Side = 'player' | 'enemy';
interface Frame {
  readonly round: number; readonly troops: Record<Side, TroopCounts>; readonly hp: Record<Side, number>;
  readonly line: string; readonly skill: string | null; readonly cast: ActiveSkillId | null; readonly by: Side; readonly hit: Side | null; readonly winner: Side | null; readonly lost: number; readonly ms: number;
  /** The two commanders face each other before the armies move. */
  readonly meet: boolean;
}

/** Turns the finished battle's event log into display frames. It shows the result; it never computes one. */
export function battleFrames(r: BattleReport): Frame[] {
  const foe = r.rival ? { meet: `The army of ${plain(r.rival.name)} waits for you.`, they: 'defenders' } : chapterOf(r.result.stage);
  const frames: Frame[] = [];
  let f: Frame | undefined;
  const push = (n: Partial<Frame> & { ms: number }): void => {
    if (!f) return;
    f = { ...f, skill: null, cast: null, hit: null, lost: 0, meet: false, ...n };
    frames.push(f);
  };
  for (const e of r.result.events) {
    if (e.type === 'battle_start') {
      f = {
        round: 0, troops: { player: e.player.troops, enemy: e.enemy.troops }, hp: { player: e.player.hpPct, enemy: e.enemy.hpPct },
        line: foe.meet, skill: null, cast: null, by: 'player', hit: null, winner: null, lost: 0, ms: 1500, meet: false,
      };
      if (r.rival || BOSS[r.result.stage]) frames.push({ ...f, meet: true, ms: 3200 });
      frames.push(f);
    } else if (e.type === 'round_start') push({ round: e.round, line: `Round ${e.round}`, ms: 350 });
    else if (e.type === 'skill') push({ cast: e.skill, skill: `${SKILL[e.skill][0]}!`, by: e.side, line: e.side === 'player' ? `${HERO[r.leader]} ${SKILL[e.skill][2]}` : r.rival ? `${HERO[r.rival.leader]} ${SKILL[e.skill][2]}` : BOSS[r.result.stage]?.skill ?? '', ms: 2000 });
    else if (e.type === 'attack' && f) {
      const hit: Side = e.side === 'player' ? 'enemy' : 'player';
      const lost = troopTotal(e.losses);
      push({
        hit, lost, troops: { ...f.troops, [hit]: e.targetRemaining }, hp: { ...f.hp, [hit]: e.targetHpPct }, ms: 900,
        line: e.side === 'player' ? `Your army strikes. ${lost} enemies fall.` : `The ${foe.they} strike. ${lost} of yours fall.`,
      });
    } else if (e.type === 'battle_end') push({ winner: e.winner, line: r.result.reason === 'elimination' ? (e.winner === 'player' ? `No ${foe.they} are left standing. You win.` : 'None of your troops are left standing.') : e.winner === 'player' ? `The ${foe.they} break and run.` : 'Your army falls back.', ms: 1500 });
  }
  return frames;
}

/** Each squad is drawn as 8 fighters, 4 deep and 2 across. They fall in proportion to its losses, front rank first. */
const DEEP = 4;
const ACROSS = 2;
const SQUAD = DEEP * ACROSS;
const FALL_ORDER = Array.from({ length: SQUAD }, (_, i) => i).sort((a, b) => (b % DEEP) - (a % DEEP) || a - b);

export function battleScreen(r: BattleReport, frame: Frame, speed: number): string {
  const boss = r.rival ? { name: plain(r.rival.name), role: HERO[r.rival.leader], art: r.rival.leader } : BOSS[r.result.stage];
  const start = { player: r.result.player.startTroops, enemy: r.result.enemy.startTroops };
  const group = (s: Side, t: TroopType): string => {
    const all = start[s][t];
    if (all === 0) return '';
    const n = frame.troops[s][t];
    const down = new Set(FALL_ORDER.slice(0, SQUAD - Math.ceil((n / all) * SQUAD)));
    const fighters = Array.from({ length: SQUAD }, (_, i) =>
      `<i class="${down.has(i) ? 'down' : ''}" style="--c:${i % DEEP};--r:${Math.floor(i / DEEP)}"></i>`).join('');
    const arrows = t === 'mamamana' && n > 0 && frame.hit !== null && frame.hit !== s ? '<u></u><u></u><u></u>' : '';
    return `<div class="squad ${t}${n === 0 ? ' gone' : ''}"><span>${troopArt(t)}<b>${num(n)}</b> ${TRP[t][0]}</span><div class="figs" aria-hidden="true">${fighters}${arrows}</div></div>`;
  };
  const mood = (s: Side): string => (frame.round === 0 && !frame.winner ? ' march' : frame.winner ? (frame.winner === s ? ' cheer' : ' flee')
    : frame.hit === s ? ' hit' : frame.hit ? ' strike' : '');
  const side = (s: Side): string => `<div class="side ${s}${mood(s)}${frame.cast ? ` cast ${frame.cast} ${s === frame.by ? 'caster' : 'target'}` : ''}">${TROOP_TYPES.map((t) => group(s, t)).join('')}${frame.hit === s && frame.lost > 0 ? `<strong class="loss">−${frame.lost}</strong>` : ''}</div>`;
  if (frame.meet && boss) return `<div class="battle meet" style="--spd:${speed}">${live(`versus|${r.leader}|${boss.art}`, fieldArt, 'duel', `${HERO[r.leader]} faces ${boss.name}`)}
    <div class="foe-name"><small>${r.rival ? 'Rival ruler' : boss.role}</small><b>${boss.name}</b></div><strong class="versus" aria-hidden="true">VS</strong><div class="own-name"><b>${HERO[r.leader]}</b><small>Dalisay</small></div>
    <p class="line" role="status">${frame.line}</p><div class="ctl">${button('Fight now', 'onward', { kind: 'primary' })}${button(`Skip ${icon('i-back', 16, 'flip')}`, 'skip')}</div></div>`;
  return `<div class="battle" style="--spd:${speed}"><div class="vs"><div><b class="lead">${painting(r.leader)}<span>Dalisay<small>${HERO[r.leader]}</small></span></b>${bar(frame.hp.player, 'Your strength')}<small>${num(troopTotal(frame.troops.player))} troops</small></div>
    <div class="rnd"><small>Round</small><b>${frame.round || '–'}</b></div><div class="right"><b class="lead">${boss ? `<span>${boss.name}<small>${boss.role}</small></span>${painting(boss.art)}` : chapterOf(r.result.stage).foe}</b>${bar(frame.hp.enemy, 'Enemy strength', 'red')}<small>${num(troopTotal(frame.troops.enemy))} troops</small></div></div>
    <div class="field">${live('field', fieldArt, 'ground')}${side('player')}${side('enemy')}${frame.skill ? `<div class="banner ${frame.cast ?? ''}" data-key="${frame.by}">${painting(frame.by === 'enemy' && boss ? boss.art : r.leader)}<b>${frame.skill}</b></div>` : ''}</div>
    <p class="line" role="status">${frame.line}</p><div class="ctl"><div class="speeds" role="group" aria-label="Speed">${[1, 2, 4].map((x) => `<button type="button" data-act="speed:${x}" aria-pressed="${x === speed}">${x}×</button>`).join('')}</div>${button(`Skip ${icon('i-back', 16, 'flip')}`, 'skip')}</div></div>`;
}
