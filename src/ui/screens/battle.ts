import type { BattleReport, TroopCounts, TroopType } from '../../application';
import { TROOP_TYPES, troopTotal } from '../../application';
import { bar, button, icon, troopArt } from '../components/parts';
import { painting } from '../art';
import { TRP, num } from '../text';

type Side = 'player' | 'enemy';
interface Frame {
  readonly round: number; readonly troops: Record<Side, TroopCounts>; readonly hp: Record<Side, number>;
  readonly line: string; readonly skill: string | null; readonly hit: Side | null; readonly lost: number; readonly ms: number;
}

/** Turns the finished battle's event log into display frames. It shows the result; it never computes one. */
export function battleFrames(r: BattleReport): Frame[] {
  const frames: Frame[] = [];
  let f: Frame | undefined;
  const push = (n: Partial<Frame> & { ms: number }): void => {
    if (!f) return;
    f = { ...f, skill: null, hit: null, lost: 0, ...n };
    frames.push(f);
  };
  for (const e of r.result.events) {
    if (e.type === 'battle_start') {
      f = {
        round: 0, troops: { player: e.player.troops, enemy: e.enemy.troops }, hp: { player: e.player.hpPct, enemy: e.enemy.hpPct },
        line: 'The armies meet at the river.', skill: null, hit: null, lost: 0, ms: 900,
      };
      frames.push(f);
    } else if (e.type === 'round_start') push({ round: e.round, line: `Round ${e.round}`, ms: 350 });
    else if (e.type === 'skill') push({ skill: e.skill === 'sugod' ? 'Sugod!' : e.skill, line: 'Bagwis calls the charge. Your army attacks harder.', ms: 1000 });
    else if (e.type === 'attack' && f) {
      const hit: Side = e.side === 'player' ? 'enemy' : 'player';
      const lost = troopTotal(e.losses);
      push({
        hit, lost, troops: { ...f.troops, [hit]: e.targetRemaining }, hp: { ...f.hp, [hit]: e.targetHpPct }, ms: 750,
        line: e.side === 'player' ? `Your army strikes. ${lost} enemies fall.` : `The bandits strike. ${lost} of yours fall.`,
      });
    } else if (e.type === 'battle_end') push({ line: e.winner === 'player' ? 'The bandits break and run.' : 'Your army falls back.', ms: 1100 });
  }
  return frames;
}

export function battleScreen(r: BattleReport, frame: Frame, speed: number): string {
  const start = { player: r.result.player.startTroops, enemy: r.result.enemy.startTroops };
  const group = (s: Side, t: TroopType): string => {
    const all = start[s][t];
    if (all === 0) return '';
    const n = frame.troops[s][t];
    const figures = Math.ceil((n / all) * 6);
    return `<div class="squad${n === 0 ? ' gone' : ''}"><div class="figs">${Array.from({ length: 6 }, (_, i) => `<i class="${i < figures ? '' : 'down'}">${troopArt(t)}</i>`).join('')}</div><span><b>${num(n)}</b> ${TRP[t][0]}</span></div>`;
  };
  const side = (s: Side): string => `<div class="side ${s}${frame.hit === s ? ' hit' : ''}">${TROOP_TYPES.map((t) => group(s, t)).join('')}${frame.hit === s && frame.lost > 0 ? `<strong class="loss">−${frame.lost}</strong>` : ''}</div>`;
  return `<div class="battle"><div class="vs"><div><b>Dalisay</b>${bar(frame.hp.player, 'Your strength')}<small>${num(troopTotal(frame.troops.player))} troops</small></div>
    <div class="rnd"><small>Round</small><b>${frame.round || '–'}</b></div><div class="right"><b>River bandits</b>${bar(frame.hp.enemy, 'Enemy strength', 'red')}<small>${num(troopTotal(frame.troops.enemy))} troops</small></div></div>
    <div class="field">${side('enemy')}${side('player')}${frame.skill ? `<div class="banner">${painting('bagwis')}<b>${frame.skill}</b></div>` : ''}</div>
    <p class="line" role="status">${frame.line}</p><div class="ctl"><div class="speeds" role="group" aria-label="Speed">${[1, 2, 4].map((x) => `<button type="button" data-act="speed:${x}" aria-pressed="${x === speed}">${x}×</button>`).join('')}</div>${button(`Skip ${icon('i-back', 16, 'flip')}`, 'skip')}</div></div>`;
}
