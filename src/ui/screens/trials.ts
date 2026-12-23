import type { BattleReport, ChallengeMode, ChallengeView, Condition, FactionId, FormationId, KingdomView, Prize, TroopCounts } from '../../application';
import { troopTotal } from '../../application';
import { gameIcon } from '../live/icons';
import { ISLE, isleByBattle, isleChief } from '../isle-text';
import { live } from '../live/live';
import { painting, towerArt } from '../art';
import { button, costRow, note, stars } from '../components/parts';
import { clock, BOSS, FRM, bossOf, chapterOf, foeOf, num, rewardText, shadowOf } from '../text';
import { allySection, chiefSection, foeSection, weatherPanel, lossesPanel, march, notReady, outlookNote } from './screens';
import { showcase } from './showcase';

/** PROVISIONAL - NOT CANON: names, rules and words of these battles. */
const RULE: Record<Condition, readonly [name: string, about: (cap: number, rounds: number) => string]> = {
  few: ['A small band', (cap) => `Only ${num(cap)} of your troops may march.`],
  alone: ['Alone', () => 'Your leader fights without lieutenants or an ally.'],
  guard: ['Wall of shields', () => 'The enemy defends in Pader formation.'],
  rage: ['Spearhead', () => 'The enemy attacks in Sibat formation.'],
  swift: ['Before the tide', (_, rounds) => `Win within ${rounds} rounds, or the enemy gets away.`],
};
const tries = (v: KingdomView): string => `<div class="row"><span>Tries left today</span><b>${v.challenges.tower.tries} / ${v.challenges.tower.maxTries}</b></div>`;
const prizeText = (p: Prize): string => `${costRow(p.reward.resources)}<p class="sub">${[rewardText({ resources: {}, items: p.reward.items as Parameters<typeof rewardText>[0]['items'] }), `${num(Math.round(p.heroXp))} XP for each hero in your army`].filter(Boolean).join(', ')}</p>`;

export function towerSheet(v: KingdomView, online: boolean): [string, string] {
  const t = v.challenges.tower;
  const next = t.floor + 1;
  const floors = t.ahead.map((f) => `<li class="${f.boss ? 'chief' : ''}${f.floor === next ? ' now' : ''}"><b>${f.floor}</b><span><b>${f.boss ? shadowOf(BOSS[f.boss]!.name) : 'Tower guards'}</b><small>${rewardText({ resources: { ginto: f.prize.reward.resources.ginto ?? 0 }, items: f.prize.reward.items as Parameters<typeof rewardText>[0]['items'] })}</small></span>${f.boss ? painting(BOSS[f.boss]!.art) : ''}</li>`).reverse().join('');
  return ['Endless Watchtower', `${live('tower', towerArt, 'showcase tower', 'A great lookout tower around an old tree, with fires on every floor')}
    <div class="summit"><small>Your highest floor</small><b>${t.floor}</b></div>
    ${next > t.top ? note('good', 'You have reached the last floor. Nobody stands above you.') : `<ol class="floors">${floors}</ol>`}
    <section class="panel">${tries(v)}<p class="sub">A win costs no try, so you can climb on. A defeat costs one. Nobody dies or is wounded here. New tries come with the daily reset.</p></section>
    ${online ? button('Who climbed highest?', 'ranking:tower', { wide: true }) : ''}
    ${next > t.top ? '' : `<div class="stick">${t.tries < 1 ? note('info', 'No tries left today. Come back after the reset.') : ''}${button(`Fight for Floor ${next}`, `challenge:tower:${next}`, { kind: 'primary', wide: true, off: t.tries < 1 })}</div>`}`];
}

export function rematchesSheet(v: KingdomView): [string, string] {
  const c = v.challenges;
  const list = c.rematches.map((b) => {
    const boss = BOSS[b.stage]!;
    if (!b.open) return `<section class="panel rematch shut">${gameIcon('lock', 44)}<div><b>Unknown boss</b><p class="sub">Win Stage ${b.stage} in the story first.</p></div></section>`;
    return `<section class="panel rematch">${painting(boss.art, 'large')}<div><b class="gold">${boss.name}</b><small>${boss.role}</small>${b.power > 0 ? `<p>${b.power === 1 ? 'Beaten once' : `Beaten ${b.power} times`}, and stronger now</p>` : ''}<p class="sub">${rewardText({ resources: b.prize.reward.resources, items: b.prize.reward.items as Parameters<typeof rewardText>[0]['items'] })}</p>
      ${b.beaten ? `<b class="gold">Beaten this week</b>` : button('Fight again', `challenge:rematch:${b.stage}`, { kind: 'primary', wide: true, off: c.tower.tries < 1 })}</div></section>`;
  }).join('');
  return ['Boss rematches', `<p>The captains you defeated kept their word. Once a week they come back to test you in a friendly fight, and they train hard in between.</p>
    <section class="panel">${tries(v)}<div class="row"><span>New rematches</span><b>${c.newWeekDays === 1 ? 'Tomorrow' : `In ${c.newWeekDays} days`}</b></div><p class="sub">Nobody dies or is wounded here. A defeat costs one try, shared with the Endless Watchtower.</p></section>${list}`];
}

const TITLE: Record<ChallengeMode, (n: number) => string> = { hard: (n) => `Hard stage ${n}`, tower: (n) => `Floor ${n}`, isle: (n) => `${isleByBattle(n).name}: ${isleChief(n)?.name ?? isleByBattle(n).foe}`, rematch: (n) => `Rematch: ${BOSS[n]?.name ?? ''}` };
export function trialPrepSheet(v: KingdomView, mode: ChallengeMode, n: number, army: TroopCounts, formation: FormationId, p: ChallengeView, ally: FactionId | null): [string, string] {
  const m = march(v, army, formation, p);
  const stage = mode === 'tower' ? v.challenges.tower.ahead.find((f) => f.floor === n)?.boss ?? null : n;
  const boss = mode === 'isle' ? isleChief(n) : stage ? BOSS[stage] : undefined;
  const who = !boss ? undefined : mode === 'tower' ? { ...boss, name: shadowOf(boss.name), role: 'Champion of this floor', before: 'The tower remembers every great fighter. Show it that you are one.' }
    : mode === 'rematch' ? { ...boss, before: 'You again. Good. I have been practicing.' } : boss;
  const foe = mode === 'isle' ? isleByBattle(n).foe : mode === 'tower' ? 'Tower guards' : who ? `${who.name}’s ${chapterOf(n).they}` : chapterOf(n).foe;
  const best = mode === 'hard' ? v.challenges.hard[n - 1]?.stars ?? 0 : 0;
  const rule = p.condition ? `<section class="panel term">${gameIcon('swords', 44)}<div><b class="gold">${RULE[p.condition][0]}</b><p>${RULE[p.condition][1](p.cap, p.swiftRounds)}</p></div></section>` : '';
  const reward = `<section class="panel">${best > 0 ? `<div class="row"><span>Best result</span>${stars(best)}</div>` : ''}${p.prize ? `<b>${best > 0 ? 'Repeat win' : 'If you win'}</b>${prizeText(p.prize)}${best > 0 ? `<p class="sub">Repeat rewards: ${v.repeat.left} left.</p>` : ''}` : '<p class="sub">No repeat rewards left, but stars still count.</p>'}</section>`;
  const go = notReady(v, p.refusal, m.leader) ?? button('Battle!', 'challenge-go', { kind: 'primary', wide: true, off: p.refusal !== null });
  return [TITLE[mode](n), `${rule}${who ? chiefSection(who, p.enemy.boss) : ''}${foeSection(foe, p, `<div class="row"><span>Formation</span><b>${FRM[p.formation][0]}</b></div>`)}${mode === 'hard' || mode === 'rematch' ? weatherPanel(v, n) : ''}
    ${m.leaders}${p.condition === 'alone' ? '' : m.team}${m.rows}${p.condition === 'alone' ? '' : allySection(v, ally)}${m.hurt}${m.forms}${reward}
    <div class="stick">${outlookNote(p, troopTotal(v.army.available))}${go}</div>`];
}

export function trialResultScreen(r: BattleReport, v: KingdomView): string {
  const c = r.challenge!;
  const b = r.result;
  const won = b.winner === 'player' && !c.slow;
  const boss = bossOf(r);
  const { mode, n } = c;
  const again = `challenge:${mode}:${n}`;
  const t = v.challenges.tower;
  const nextHard = v.challenges.hard[n];
  const isle = mode === 'isle' ? v.isles.list.find((i) => ISLE[i.id] === isleByBattle(n)) : undefined;
  const on = isle ? (won ? '' : v.isles.baon > 0 ? button('Try again', again, { kind: 'primary', wide: true }) : note('info', `No baon left. One more in ${clock(v.isles.nextSeconds)}.`)) : mode === 'tower' ? (won ? n < t.top ? button(`Climb to Floor ${n + 1}`, `challenge:tower:${n + 1}`, { kind: 'primary', wide: true }) : '' : t.tries > 0 ? button(`Try again (${t.tries} left)`, again, { kind: 'primary', wide: true }) : note('info', 'No tries left today. Come back after the reset.'))
    : mode === 'rematch' ? (won ? '' : t.tries > 0 ? button(`Try again (${t.tries} left)`, again, { kind: 'primary', wide: true }) : note('info', 'No tries left today. Come back after the reset.'))
      : won && nextHard?.open ? button('Next hard stage', `challenge:hard:${n + 1}`, { kind: 'primary', wide: true }) : button(won ? 'Fight again' : 'Try again', again, { kind: won ? 'plain' : 'primary', wide: true });
  const back = isle ? button('Back to the island', `isle:${isle.id}`, { kind: won ? 'primary' : 'plain' }) : mode === 'tower' ? button('The tower', 'tower') : mode === 'rematch' ? button('All bosses', 'rematches') : button('Campaign', 'tab:campaign');
  return `<div class="body results ${won ? 'won' : 'lost'}">${showcase(r.leader, won ? 'dakila' : 'karaniwan')}<h2>${won ? mode === 'tower' ? `Floor ${n}!` : 'Victory' : c.slow ? 'Too slow' : 'Defeat'}</h2><p>${TITLE[mode](n)} · ${b.rounds} ${b.rounds === 1 ? 'round' : 'rounds'}${b.reason === 'round_limit' ? ' · time ran out' : ''}</p>${won ? stars(c.stars, 44) : ''}
    ${c.slow ? note('info', `You won the field, but the ${foeOf(r).they} got away. Attack harder: try Sibat formation, or more troops that beat theirs.`) : ''}
    ${c.prize ? `<div class="panel"><b class="gold">${mode === 'tower' && n % 5 === 0 ? 'Champion’s reward' : 'Rewards'}</b>${costRow(Object.fromEntries(Object.entries(c.prize.granted.resources).filter(([, n]) => n > 0)))}${Object.values(c.prize.granted.resources).includes(0) ? '<p class="sub">Your storage was full, so part of the reward was lost.</p>' : ''}<p class="sub">${[rewardText({ resources: {}, items: c.prize.granted.items }), `${num(Math.round(c.prize.heroXp))} XP for each hero`].filter(Boolean).join(', ')}</p></div>` : won ? note('info', 'No repeat rewards were left, but stars still count.') : ''}
    ${c.whole && isle ? `<div class="panel befriend"><b>The whole island is on your map</b><p>${ISLE[isle.id].end}</p><b class="gold">${rewardText(c.whole)}</b></div>` : ''}
    ${won && boss && mode === 'isle' ? `<section class="boss">${painting(boss.art, 'large')}<p>${boss.beaten}</p></section>` : ''}
    ${won && boss && mode === 'rematch' ? `<section class="boss">${painting(boss.art, 'large')}<p>“Next week, then,” says ${boss.name}. “I will be stronger.”</p></section>` : ''}
    ${lossesPanel(r, mode !== 'hard')}${mode === 'hard' ? '' : '<p class="sub">Everyone goes home unhurt.</p>'}
    ${on}<div class="pair">${button('Battle report', 'report')}${back}</div></div>`;
}
