import type { KingdomView } from '../../application';
import { bar, button, icon, note } from '../components/parts';
import { gameIcon } from '../live/icons';
import { RULER_TITLE } from '../ruler-text';
import { TRADITION } from '../tradition-text';
import { wayArt } from '../art';
import { HERO, RES, num, rewardText } from '../text';

const percent = (n: number): string => `${Math.round(n * 1000) / 10}%`;

/** The ruler's level: what it gives, the gifts that wait, the titles and where XP comes from. */
export function rulerSheet(v: KingdomView): [title: string, body: string] {
  const r = v.ruler;
  const [name, gloss, about] = RULER_TITLE[r.title]!;
  const full = r.next === null;
  const frame = v.shop.find((s) => s.kind === 'frame' && s.on);
  const lead = v.heroes.find((h) => h.leads)?.id ?? 'bagwis';
  const x = r.xpFor;
  const gift = r.nextGift ? rewardText(r.nextGift) : '';
  const perk = (art: 'palay' | 'house', what: string, text: string, on: boolean): string =>
    `<div class="row perk${on ? '' : ' later'}">${gameIcon(art, 44)}<span><b>${what}</b><small>${text}</small></span>${on ? `<span class="tick">${icon('i-check', 20)}<span class="sr">Active</span></span>` : icon('i-lock', 18)}</div>`;
  const from = ([
    ['A building is finished', `${x.build} per level`], ['First win of a stage', `${x.firstWin[0]} + ${x.firstWin[1]} per stage`], ['Rewarded repeat win', x.repeatWin], ['Daily mission claimed', x.mission],
    ['Voyage succeeds', `${x.voyage.coast}, ${x.voyage.strait} or ${x.voyage.openSea}`], ['Hero called', x.summon], ['Achievement claimed', v.missions.feats.xp],
  ] as const).map(([what, n]) => `<div class="row"><span>${what}</span><b>${n}</b></div>`).join('');
  const titles = r.titles.map((level, i) => `<li class="${i === r.title ? 'now' : i < r.title ? 'had' : ''}"${i === r.title ? ' aria-current="true"' : ''}><i class="frame f${i}" aria-hidden="true"></i><span><b>${RULER_TITLE[i]![0]}</b><small>${RULER_TITLE[i]![1]}</small></span><small>Level ${level}</small></li>`).join('');
  return ['Dalisay', `<div class="ruler-head"><div class="orb f${r.title} ${frame?.id ?? ''}" style="--p:${full ? 100 : ((r.xp / r.next!) * 100).toFixed(1)}%"><b>${r.level}</b></div>
      <div><b class="gold">${name}</b><small>${gloss}</small></div></div><p>${about}</p>
    <div class="panel"><div class="row"><b>Ruler Level ${r.level}</b><span>${full ? 'Highest level' : `${num(r.xp)} / ${num(r.next!)} XP`}</span></div>${bar(full ? 1 : r.xp / r.next!, 'Ruler XP')}
      ${full ? '' : `<small>Level ${r.level + 1} brings: ${gift}</small>`}</div>
    ${r.gifts > 0 ? button(r.gifts === 1 ? 'Take your gift' : `Take your ${r.gifts} gifts`, 'ruler-gifts', { kind: 'primary', wide: true }) : ''}
    <section class="panel perks"><h3>What your level gives</h3>${perk('palay', `+${percent(r.bonus)} to all production`, full ? 'The most it can give' : `+${percent(r.bonus + r.perLevel)} at level ${r.level + 1}`, true)}
      ${perk('house', 'Second builder', r.level >= r.secondBuilder ? 'Two buildings can grow at the same time' : `At level ${r.secondBuilder}. Two buildings can grow at the same time`, r.level >= r.secondBuilder)}</section>
    <section class="panel tradition-line"><h3>Your tradition</h3>${v.tradition.id ? `<div class="row perk">${wayArt(v.tradition.id)}<span><b>${TRADITION[v.tradition.id][0]}</b><small>+${percent(v.tradition.bonus)} ${RES[v.tradition.raises[v.tradition.id]][0]}</small></span></div>` : '<p>Your kingdom has not chosen one yet.</p>'}${button(v.tradition.id ? 'Read about it' : 'Choose a tradition', 'tradition', { kind: v.tradition.id ? 'plain' : 'primary', wide: true })}</section>
    <section class="panel"><h3>XP you gain</h3>${from}</section>
    ${button(`Achievements · ${v.missions.feats.list.filter((f) => f.state === 'claimed').length} / ${v.missions.feats.list.length}${v.missions.feats.ready > 0 ? ` · ${v.missions.feats.ready} to claim` : ''}`, 'missions-tab:feats', { wide: true })}
    <h3>Titles and frames</h3><ol class="titles">${titles}</ol>
    ${note('info', 'Titles and frames only change how you look. The gifts are given once for each level, and what your storage cannot hold is lost.')}
    ${button('Change your frame', `shop-pick:${frame?.id ?? 'frameKabibe'}`, { wide: true })}
    ${button(`Commander: ${HERO[lead]}`, `person:${lead}`, { wide: true })}`];
}
