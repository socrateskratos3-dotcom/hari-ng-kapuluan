import type { Called, HeroId, KingdomView } from '../../application';
import { button, note } from '../components/parts';
import { painting } from '../art';
import { showcase } from './showcase';
import { HERO } from '../text';
import { ANSWER, HISTORICAL, IMAGINED, LEGEND, RARITY } from '../hero-text';

const pct = (n: number): string => `${Math.round(n * 100)}%`;

export function summonSheet(v: KingdomView): [string, string] {
  const s = v.summon;
  const have = v.inventory.panawagan;
  const rows = s.rates.map((r) => `<div class="row rate ${r.rarity}"><div><b>${RARITY[r.rarity][0]}</b> <small>${RARITY[r.rarity][1]}</small><small class="pool">${r.heroes.map((id) => HERO[id]).join(', ')}</small></div><b>${pct(r.rate)}</b></div>`).join('');
  const left = v.heroes.filter((h) => !h.joined && h.joinsAfterStage === null);
  const choice = s.choice.used ? '' : s.choice.left > 0 ? `<p class="sub">After ${s.choice.after} calls you can choose one hero you do not have. ${s.choice.left} to go.</p>`
    : left.length === 0 ? '' : `<section class="panel"><b class="gold">Choose one hero to join you</b><div class="names">${left.map((h) => button(HERO[h.id], `choose-hero:${h.id}`)).join('')}</div></section>`;
  return ['Call heroes', `<div class="heralds" aria-hidden="true">${['palaris', 'tuwaang', 'kalangitan'].map((id) => painting(id as HeroId)).join('')}</div><div class="row"><span>Panawagan Tokens</span><b>${have}</b></div>
    ${left.length === 0 ? note('good', 'Every hero who can be called has joined you. More calls give Alaala Fragments only.') : ''}
    <div class="pair">${button('Call 1', 'summon:1', { kind: 'primary', off: have < 1 })}${button(`Call ${s.maxAtOnce}`, `summon:${s.maxAtOnce}`, { off: have < s.maxAtOnce })}</div>
    <p class="sub">One token calls one hero. Tokens come from campaign stages and daily missions. They cannot be bought.</p>
    <section class="panel"><b class="gold">Chances for each call</b>${rows}</section>
    <section class="panel"><b class="gold">Guarantees</b><div class="row"><span>Dakila or better within</span><b>${s.dakilaIn} ${s.dakilaIn === 1 ? 'call' : 'calls'}</b></div><div class="row"><span>Alamat within</span><b>${s.alamatIn} ${s.alamatIn === 1 ? 'call' : 'calls'}</b></div>${choice}</section>
    <section class="panel"><div class="row"><span>Alaala Fragments</span><b>${s.fragments}</b></div><p class="sub">Calling a hero you already have gives ${s.duplicateFragments} Fragments. Use them on a hero’s page to raise stars.</p></section>`];
}

/** Who answered the last call. */
export function calledSheet(v: KingdomView, called: readonly Called[]): [string, string] {
  const again = v.inventory.panawagan >= 1 ? button('Call again', 'summons', { kind: 'primary', wide: true }) : '';
  const rarity = (id: HeroId): string => { const r = v.heroes.find((h) => h.id === id)?.rarity ?? 'karaniwan'; return `<span class="rare ${r}">${RARITY[r][0]}</span>`; };
  const only = called.length === 1 ? called[0] : undefined;
  if (only) {
    const { id } = only;
    return [HERO[id], `<div class="reveal">${showcase(id, v.heroes.find((h) => h.id === id)?.rarity ?? 'karaniwan', (HISTORICAL[id] ?? LEGEND[id] ?? IMAGINED[id])?.alt ?? '')}${rarity(id)}</div>${HISTORICAL[id] ? '<p class="sub">This portrait is an artist’s interpretation.</p>' : ''}
      ${only.isNew ? `<p>${ANSWER[id] ?? ''}</p>${note('good', `${HERO[id]} joins your court.`)}` : note('info', `${HERO[id]} is already with you. You gain ${only.fragments} Alaala Fragments.`)}
      ${button(`See ${HERO[id]}`, `person:${id}`, { wide: true })}${again}`];
  }
  const news = called.filter((c) => c.isNew).length;
  return ['Your call is answered', `<div class="people-grid called">${called.map((c) => `<button type="button" class="person${c.isNew ? ' new' : ''}" data-act="person:${c.id}">${painting(c.id)}<span>${rarity(c.id)}<b>${HERO[c.id]}</b><small>${c.isNew ? 'New hero!' : `${c.fragments} Fragments`}</small></span></button>`).join('')}</div>
    ${note(news > 0 ? 'good' : 'info', news > 0 ? `${news} new ${news === 1 ? 'hero joins' : 'heroes join'} your court.` : 'No new heroes this time.')}${again}`];
}
