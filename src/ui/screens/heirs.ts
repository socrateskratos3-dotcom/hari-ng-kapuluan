import type { HeirRole, KingdomView } from '../../application';
import { heirFace, painting } from '../art';
import { bar, button, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { APT, HERO, ROLE, STAGE, percent, span } from '../text';

type HeirView = KingdomView['heirs'][number];
const DAY = 86_400_000;
const wait = (ms: number): string => (ms > DAY ? `${Math.ceil(ms / DAY)} days` : span(Math.ceil(ms / 60_000) * 60_000));
const called = (h: HeirView): string => h.name ?? 'Your new heir';

export function heirsSection(v: KingdomView): string {
  const rows = v.heirs.map((h, i) => `<button type="button" class="post held" data-act="heir:${i}">${heirFace(i, h.stage)}<span><b>${called(h)}</b>
    <small>${h.name === null ? 'Choose a name' : `${STAGE[h.stage]}${h.role ? ` · ${ROLE[h.role][0]}` : h.tutor ? ` · taught by ${HERO[h.tutor]}` : ''}`}</small></span></button>`).join('');
  return `<h3>Heirs</h3><div class="posts">${rows}</div>${v.nextHeirKL !== null
    ? note('info', `${v.heirs.length === 0 ? 'Your first heir arrives' : 'Another heir arrives'} when your kingdom reaches level ${v.nextHeirKL}.`) : ''}`;
}

export function heirSheet(v: KingdomView, i: number): [string, string] {
  const h = v.heirs[i];
  if (!h) return ['', ''];
  const origin = h.parent ? `Child of the king and ${CONSORT[h.parent].name}.` : 'A child of the court, whom you have taken into your family.';
  if (h.name === null) {
    return ['A new heir', `${heirFace(i, h.stage, 'big')}<p>${origin} The court is waiting to hear a name.</p><div class="names">${v.heirNames.map((n) => button(n, `name:${i}:${n}`)).join('')}</div>`];
  }
  const age = h.nextStage ? `${STAGE[h.stage]}. Becomes ${{ infant: '', child: 'a child', youth: 'a youth', adult: 'an adult' }[h.nextStage.stage]} in ${wait(h.nextStage.inMs)}.` : 'Adult.';
  const skills = h.aptitudes.map((a) => `<div><div class="row"><span><b>${APT[a.id][0]}</b> <small>${APT[a.id][1]}</small></span><b>${a.value}${a.taught > 0 ? ` <small class="gold">+${a.taught} taught</small>` : ''}</b></div>${bar(a.value / 100, APT[a.id][0])}</div>`).join('');
  const tutors = v.heroes.filter((x) => x.joined && x.subject).map((x) => {
    const here = h.tutor === x.id;
    const busy = !here && x.busy;
    return `<div class="panel nominee">${painting(x.id)}<div><b class="gold">${HERO[x.id]}</b><small>Teaches ${x.subject ? APT[x.subject][0] : ''}</small><small>${here ? 'Teaching now' : busy ? x.sails ? 'At sea' : x.envoyTo ? 'On an envoy journey' : 'Has another duty at court' : x.leads ? 'Leads your army' : 'Available'}</small></div>
      ${here ? button('End lessons', `tutor:${i}:`, { wide: true }) : button('Make tutor', `tutor:${i}:${x.id}`, { wide: true, off: busy })}</div>`;
  }).join('');
  const role = (r: HeirRole): string => {
    const taken = v.heirs.some((o, j) => j !== i && o.role === r);
    const on = h.role === r;
    return `<button type="button" class="choice" data-act="role:${i}:${on ? '' : r}" aria-pressed="${on}"${taken ? ' disabled' : ''}><b>${ROLE[r][0]}</b><span>${r === 'envoy' ? `+${h.worth.envoy} ${ROLE.envoy[1]}` : h.worth[r] > 0 ? `${percent(h.worth[r])} ${ROLE[r][1]}` : `No bonus yet: needs more than 50 ${r === 'regent' ? APT.pamamahala[0] : APT.digma[0]}`}</span>${taken ? '<small>Another heir has this role</small>' : ''}</button>`;
  };
  return [h.name, `${heirFace(i, h.stage, 'big')}<p>${origin}</p><p class="sub">${age}</p><div class="panel skills">${skills}</div>
    ${h.stage === 'adult' ? `<h3>Role</h3><div class="choices">${role('regent')}${role('marshal')}${role('envoy')}</div><p class="sub">A Regent or Marshal adds 0.1% for each point above 50, up to 5%. An Envoy adds 1 Ugnayan for each 25 points. You can change this at any time.</p>` : ''}
    <h3>Tutor</h3>${h.stage === 'infant' ? note('info', 'Lessons can begin once your heir is a child.') : `<p class="sub">One point for each full day of lessons, up to ${v.maxTaught}. A tutor cannot go to battle or hold a court post.</p>${tutors}`}`];
}
