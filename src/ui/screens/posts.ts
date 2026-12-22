import type { GameBuildingId, HeroId, KingdomView } from '../../application';
import { painting } from '../art';
import { button, icon, note } from '../components/parts';
import { BLD, CLASS, HERO, POST, clock, percent } from '../text';

const moveCost = (p: KingdomView['posts']): string =>
  (p.freeInSeconds === 0 ? 'Your next appointment is free.' : `The next appointment costs ${p.moveDangal} Dangal, or is free in ${clock(p.freeInSeconds)}.`);

export function postsSheet(v: KingdomView): [string, string] {
  const p = v.posts;
  const nextKL = p.seatsKL[p.seats];
  if (p.seats === 0) {
    return ['Court posts', `<p>When your kingdom reaches level ${nextKL}, you can appoint a hero to look after one of your buildings.</p>${button('See Bahay-Hari', 'building:bahayHari', { kind: 'primary', wide: true })}`];
  }
  const rows = p.list.map((x) => `<button type="button" class="post${x.holder ? ' held' : ''}" data-act="post:${x.building}"${x.built ? '' : ' disabled'}>
    ${x.holder ? painting(x.holder) : `<i>${icon(x.built ? 't-heroes' : 'i-lock', 22)}</i>`}<span><b>${BLD[x.building][0]}</b><small>${!x.built ? 'Not built yet' : x.holder ? `${HERO[x.holder]}: ${percent(x.worth[x.holder])} ${POST[x.bonus]}` : `Empty · ${POST[x.bonus]}`}</small></span></button>`).join('');
  return ['Court posts', `<p>A hero in a post makes that building work better, but cannot go to battle.</p><div class="row"><b>Seats filled</b><b class="gold">${p.used} of ${p.seats}</b></div>
    <div class="posts">${rows}</div><p class="sub">${moveCost(p)}${nextKL !== undefined ? ` Another seat opens at Kingdom ${nextKL}.` : ''}</p>`];
}

export function postSheet(v: KingdomView, building: GameBuildingId): [string, string] {
  const p = v.posts;
  const x = p.list.find((l) => l.building === building);
  if (!x) return ['', ''];
  const dangal = v.resources.find((r) => r.id === 'dangal')?.amount ?? 0;
  const price = p.freeInSeconds > 0 ? p.moveDangal : 0;
  const card = (id: HeroId): string => {
    const h = v.heroes.find((y) => y.id === id);
    if (!h) return '';
    const here = x.holder === id;
    // Taking a filled seat or moving an already posted hero needs no extra seat.
    const full = !x.holder && !h.post && p.used >= p.seats;
    const state = !h.joined ? h.joinsAfterStage === null ? 'Can be called with a Panawagan Token' : `Joins after you win Stage ${h.joinsAfterStage}` : here ? 'Holds this post' : h.sails ? 'At sea' : h.envoyTo ? 'On an envoy journey' : h.post ? `Now at ${BLD[h.post][0]}` : h.teaches !== null ? `Teaching ${v.heirs[h.teaches]?.name ?? 'your heir'}` : h.leads ? 'Leads your army' : h.lieutenant ? 'Lieutenant in your army' : 'Available';
    const action = !h.joined ? '' : here ? button('Call back', `recall:${building}`, { wide: true })
      : button(price > 0 ? `Appoint for ${price} Dangal` : 'Appoint', `appoint:${building}:${id}`, { kind: 'primary', wide: true, off: full || dangal < price || h.teaches !== null || h.sails !== null || h.envoyTo !== null });
    return `<div class="panel nominee">${painting(id)}<div><b class="gold">${HERO[id]}</b><small>${state}</small><span><b>${percent(x.worth[id])}</b> ${POST[x.bonus]}</span></div>${action}
      ${h.leads && h.joined && !here ? `<small class="wide-note">${HERO[id]} leads your army. You will need another leader for battle, or you can call ${HERO[id]} back at any time, for free.</small>`
        : h.lieutenant && !here && !h.post ? `<small class="wide-note">${HERO[id]} is a lieutenant in your army, and will not fight while at court.</small>` : ''}</div>`;
  };
  return [BLD[building][0], `<p class="sub">Best suited to a ${CLASS[x.affinity][0]} (${CLASS[x.affinity][1]}).</p>${[...v.heroes].sort((a, b) => Number(b.joined) - Number(a.joined) || x.worth[b.id] - x.worth[a.id]).map((h) => card(h.id)).join('')}
    ${!x.holder && p.used >= p.seats ? note('info', 'Every court seat is taken. Call someone back, or move a hero here from another post.') : ''}<p class="sub">${moveCost(p)}</p>`];
}
