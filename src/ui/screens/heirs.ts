import type { BattleReport, BorderView, FormationId, HeirRole, Homecoming, JourneyId, KingdomView, TroopCounts } from '../../application';
import { troopTotal } from '../../application';
import { heirFace, heirPerson, painting, roadArt } from '../art';
import { bar, button, costRow, note } from '../components/parts';
import { CONSORT } from '../consort-text';
import { BORDER_NAME, JOURNEY, SUCCESSOR_LINE, titleName } from '../heir-text';
import { APT, FRM, HERO, ROLE, STAGE, num, percent, refusalText, rewardText, span } from '../text';
import { foeSection, lossesPanel, march, outlookNote } from './screens';
import { marriagePanel, mineOf, type MarriageState } from './marriage';
import { showcase } from './showcase';

type HeirView = KingdomView['heirs'][number];
const DAY = 86_400_000;
const wait = (ms: number): string => (ms > DAY ? `${Math.ceil(ms / DAY)} days` : span(Math.ceil(ms / 60_000) * 60_000));
const called = (h: HeirView): string => h.name ?? 'Your new heir';

export function heirsSection(v: KingdomView, s: MarriageState | null): string {
  const rows = v.heirs.map((h, i) => `<button type="button" class="post held" data-act="heir:${i}">${heirFace(i, h.stage)}<span><b>${called(h)}</b>
    <small>${h.name === null ? 'Choose a name' : h.journey ? h.journey.secondsLeft > 0 ? `${JOURNEY[h.journey.to].name} · home in ${span(h.journey.secondsLeft * 1000)}` : 'Home, with a story to tell' : `${h.successor ? 'Your successor · ' : ''}${h.title > 0 ? titleName(h.best, h.title) : STAGE[h.stage]}${(s && mineOf(s, i)?.offers.length && !h.spouse) ? ' · <b class="gold">someone has asked</b>' : h.spouse ? ` · married to ${h.spouse.name}` : ''}${h.role ? ` · ${ROLE[h.role][0]}` : h.tutor ? ` · taught by ${HERO[h.tutor]}` : ''}`}</small></span></button>`).join('');
  return `<h3>Heirs</h3><div class="posts">${rows}</div>${v.nextHeirKL !== null
    ? note('info', `${v.heirs.length === 0 ? 'Your first heir arrives' : 'Another heir arrives'} when your kingdom reaches level ${v.nextHeirKL}.`) : ''}`;
}

export function heirSheet(v: KingdomView, i: number, s: MarriageState | null): [string, string] {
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
  return [h.name, `${h.stage === 'adult' ? showcase(heirPerson(i), h.title >= 3 ? 'dakila' : h.title >= 1 ? 'bihira' : 'karaniwan', `${h.name}, grown up`) : heirFace(i, h.stage, 'big')}
    ${h.title > 0 || h.renown > 0 ? `<p class="heir-title"><b class="gold">${titleName(h.best, h.title)}</b>${h.successor ? '<small>Your successor</small>' : ''}</p>` : ''}<p>${origin}</p><p class="sub">${age}</p>${deeds(v, h, i)}${marriagePanel(h, i, s)}<div class="panel skills">${skills}</div>
    ${h.stage === 'adult' ? `<h3>Role</h3><div class="choices">${role('regent')}${role('marshal')}${role('envoy')}</div><p class="sub">A Regent or Marshal adds 0.1% for each point above 50, up to 5%. An Envoy adds 1 Ugnayan for each 25 points. You can change this at any time.</p>` : ''}
    <h3>Tutor</h3>${h.stage === 'infant' ? note('info', 'Lessons can begin once your heir is a child.') : `<p class="sub">One point for each full day of lessons, up to ${v.maxTaught}. A tutor cannot go to battle or hold a court post.</p>${tutors}`}`];
}

const told = (words: string, h: { readonly name: string | null }): string => words.replaceAll('{name}', h.name ?? '');

/** Journeys, the border and the succession, on the heir's page. */
function deeds(v: KingdomView, h: HeirView, i: number): string {
  if (h.stage !== 'youth' && h.stage !== 'adult') return note('info', 'As a youth, your heir can go on journeys and earn respect.');
  const respect = `<div class="panel"><div class="row"><b>Respect</b><b>${h.renown}${h.nextTitle === null ? '' : ` / ${h.nextTitle}`}</b></div>${bar(h.nextTitle === null ? 1 : h.renown / h.nextTitle, 'Respect')}<p class="sub">${h.nextTitle === null ? 'The highest title. Everyone knows this name.' : `At ${h.nextTitle}, ${h.title === 0 ? 'your heir earns a title' : 'a higher title waits'}.`}</p></div>`;
  const j = h.journey;
  const trip = j ? j.secondsLeft > 0 ? `<div class="panel"><b class="gold">${JOURNEY[j.to].name}</b><p>${JOURNEY[j.to].about}</p>${bar(j.progress, 'Journey')}<p class="sub">Home in ${span(j.secondsLeft * 1000)}</p></div>`
    : `<div class="card guide"><span>${h.name} is home, with a story to tell.</span>${button('Listen', `heir-home:${i}`, { kind: 'primary' })}</div>` : button('Send on a journey', `journeys:${i}`, { kind: 'primary', wide: true });
  if (h.stage !== 'adult') return respect + trip;
  const b = v.border;
  const fight = b.next > b.top ? note('good', 'The border is safe. No raiders dare to come back.')
    : button(`Lead troops: border battle ${b.next}`, `border:${i}`, { wide: true, off: j !== null || h.restSeconds > 0 });
  const heirNow = v.heirs.find((x) => x.successor);
  const follow = h.successor ? `<div class="panel signature"><small>Succession</small><b class="gold">${h.name} will follow you</b><p>${told(SUCCESSOR_LINE, h)}</p><p>+${Math.round(h.successorWorth * 100)}% to everything your kingdom produces</p></div>${button('Leave it open again', 'successor:', { wide: true })}`
    : `<div class="panel"><b class="gold">Succession</b><p>${h.successorRefusal ? 'A successor needs a title first. Journeys and border battles bring respect.' : `Choose ${h.name} to follow you one day${heirNow ? `, instead of ${heirNow.name}` : ''}. As your successor, ${h.name} adds +${Math.round(h.successorWorth * 100)}% to everything your kingdom produces, and more with each title.`}</p>${button('Name as successor', `successor:${i}`, { kind: 'primary', wide: true, off: h.successorRefusal !== null })}</div>`;
  return `${respect}${trip}${fight}${h.restSeconds > 0 ? `<p class="sub">Rests for ${span(h.restSeconds * 1000)} after the last battle.</p>` : ''}${follow}`;
}

export function journeysSheet(v: KingdomView, i: number): [string, string] {
  const h = v.heirs[i];
  if (!h?.name) return ['', ''];
  const list = v.journeys.map((j) => {
    const shut = j.from === 'adult' && h.stage !== 'adult';
    return `<section class="panel journey${shut ? ' shut' : ''}"><b class="gold">${JOURNEY[j.id].name}</b><p>${JOURNEY[j.id].about}</p>${costRow(j.cost)}${button(shut ? 'For adult heirs' : `Go (${span(j.ms)})`, `heir-go:${i}:${j.id}`, { kind: 'primary', wide: true, off: shut || !j.affordable })}</section>`;
  }).join('');
  return ['Where to?', `<img class="ending" src="${roadArt}" alt="A path through a carved village gate, down to rice fields, a harbor and islands"><p>${h.name} comes home wiser, and with a story. You decide nothing for the road, but you will hear how it went.</p>${h.tutor ? note('info', `Lessons with ${HERO[h.tutor]} end when ${h.name} leaves.`) : ''}${list}`];
}

/** The heir tells a story, and the player says how the heir met it. */
export function homecomingSheet(v: KingdomView, i: number): [string, string] {
  const h = v.heirs[i];
  const j = h?.journey;
  if (!h?.name || !j || j.secondsLeft > 0) return ['', ''];
  const s = JOURNEY[j.to].stories[j.story]!;
  const gives = (k: number): string => { const o = j.options[k]!; return `<span class="costs"><span class="cost">+1 ${APT[o.aptitude][0]}</span><span class="cost">+${o.renown} respect</span></span>${o.gain ? costRow(o.gain) : ''}`; };
  return [`${h.name} is home`, `${h.stage === 'adult' ? showcase(heirPerson(i), 'bihira', `${h.name}, home from the journey`) : heirFace(i, h.stage, 'big')}<p class="sub">${JOURNEY[j.to].name}</p><p>${told(s.happens, h)}</p><p>“What did you do?” you ask.</p>
    <div class="choices">${s.options.map((o, k) => `<button type="button" class="choice" data-act="heir-tell:${i}:${k}"><b>${told(o[0], h)}</b>${gives(k)}</button>`).join('')}</div>`];
}

export function toldSheet(v: KingdomView, i: number, home: Homecoming): [string, string] {
  const h = v.heirs[i];
  if (!h) return ['', ''];
  return [JOURNEY[home.to].name, `${h.stage === 'adult' ? showcase(heirPerson(i), 'dakila', h.name ?? '') : heirFace(i, h.stage, 'big')}<p>${told(JOURNEY[home.to].stories[home.story]!.options[home.option]![1], h)}</p>
    <div class="panel"><div class="row"><span>${APT[home.aptitude][0]}</span><b>+1</b></div><div class="row"><span>Respect</span><b>+${home.renown}</b></div>${home.gained ? costRow(Object.fromEntries(Object.entries(home.gained).filter(([, n]) => n > 0))) : ''}</div>
    ${home.newTitle ? note('good', `People have a new name for ${h.name}: ${titleName(h.best, home.title)}.`) : ''}${button(`See ${h.name}`, `heir:${i}`, { kind: 'primary', wide: true })}`];
}

export function borderSheet(v: KingdomView, i: number, army: TroopCounts, formation: FormationId, p: BorderView): [string, string] {
  const h = v.heirs[i];
  if (!h?.name) return ['', ''];
  const m = march(v, army, formation, p);
  const n = v.border.next;
  const items = rewardText({ resources: {}, items: p.prize.items as Parameters<typeof rewardText>[0]['items'] });
  return [`Border battle ${n}`, `<section class="boss">${painting(heirPerson(i), 'large')}<p><b class="gold">${h.name}</b> leads · ${titleName(h.best, h.title)}</p><p class="sub">Up to ${num(p.cap)} troops. Digma and titles let an heir lead more, and lead them better. Your heroes stay at home.</p></section>
    ${foeSection(BORDER_NAME, p, `<div class="row"><span>Formation</span><b>${FRM[p.formation][0]}</b></div>`)}${m.rows}${m.forms}
    <section class="panel"><b>If ${h.name} wins</b>${costRow(p.prize.resources)}<p class="sub">+${v.border.renown} respect${items ? `, ${items}` : ''}</p></section>${note('info', `Troops can be wounded or die here, as in the campaign. ${h.name} always comes home.`)}
    <div class="stick">${outlookNote(p, troopTotal(v.army.available))}${troopTotal(v.army.available) === 0 ? button('Set up army', 'army', { kind: 'primary', wide: true }) : button('Battle!', 'border-go', { kind: 'primary', wide: true, off: p.refusal !== null })}</div>`];
}

export function borderResultScreen(r: BattleReport, v: KingdomView): string {
  const b = r.border!;
  const won = r.result.winner === 'player';
  const best = v.heirs[b.heir]?.best ?? 'digma';
  return `<div class="body results ${won ? 'won' : 'lost'}">${showcase(heirPerson(b.heir), won ? 'dakila' : 'karaniwan')}<h2>${won ? 'Victory' : 'Defeat'}</h2><p>Border battle ${b.n} · led by ${b.name}</p>
    ${b.granted ? `<div class="panel"><b class="gold">Rewards</b>${costRow(Object.fromEntries(Object.entries(b.granted.resources).filter(([, n]) => n > 0)))}<p class="sub">${[`+${b.renown} respect`, rewardText({ resources: {}, items: b.granted.items })].filter(Boolean).join(', ')}</p></div>` : `<p>${b.name} brought everyone home who could walk, and went back for the rest.</p>`}
    ${b.newTitle ? note('good', `People have a new name for ${b.name}: ${titleName(best, b.title)}.`) : ''}
    ${lossesPanel(r)}<div class="pair">${button('Battle report', 'report')}${button('Family', 'tab:consorts', { kind: 'primary' })}</div></div>`;
}
