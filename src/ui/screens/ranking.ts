import type { OnlineProblem, RankingView } from '../../application';
import { button, note, plain } from '../components/parts';
import { ONLINE_PROBLEM } from '../gate';

/** `problem` is about the last thing the player did; `view` is null until the server has answered. */
export interface RankingState { readonly view: RankingView | null; readonly busy: boolean; readonly problem: OnlineProblem | null; readonly naming: boolean }

export function rankingSheet(s: RankingState, typed: string, tower = false): [string, string] {
  const tabs = `<div class="pages two" role="group" aria-label="Ranking">${[['', 'Kingdoms'], ['tower', 'Watchtower']].map(([id, name]) => `<button type="button" data-act="ranking-tab:${id}" aria-pressed="${(id === 'tower') === tower}">${name}</button>`).join('')}</div>`;
  const bad = s.problem ? note('warn', ONLINE_PROBLEM[s.problem]) : '';
  if (!s.view) return ['Player ranking', s.busy ? '<p role="status">Asking the server…</p>' : `${bad}${button('Try again', 'ranking-load', { kind: 'primary', wide: true })}`];
  const { mine, top, climbers } = s.view;
  const form = `<label for="ruler">${mine ? 'New ruler name' : 'Ruler name'}</label><input id="ruler" maxlength="16" autocomplete="off" spellcheck="false">
    ${button(s.busy ? 'One moment…' : mine ? 'Change name' : 'Join the ranking', 'ranking-join', { kind: 'primary', wide: true, off: s.busy || typed.trim().length < 3 })}`;
  const you = !mine ? `<section class="panel"><b class="gold">Join the ranking</b><p>Other players will see the name you choose, your Kingdom Level, and your stages and stars. They never see your email. Do not use your real name.</p>${form}${bad}</section>`
    : `<section class="panel"><div class="row"><b class="gold">${plain(mine.name)}</b><b>${mine.place ? `Place ${mine.place}` : 'No place yet'}</b></div>
      ${mine.place ? '' : note('info', 'The server could not confirm this kingdom, so it is not in the list. This can happen when a kingdom is much older than its account, and then it clears up with time. A name that breaks the rules is also taken off the list.')}
      ${s.naming ? form : button('Change name', 'ranking-name', { wide: true })}${bad}${button('Leave the ranking', 'ranking-leave', { wide: true, off: s.busy })}</section>`;
  const list = top.map((r) => `<li class="${r.me ? 'me' : ''}"><b>${r.place}</b><span><b>${plain(r.name)}</b><small>${r.stages} ${r.stages === 1 ? 'stage' : 'stages'} won, ${r.stars} ${r.stars === 1 ? 'star' : 'stars'}</small></span><b class="gold">Kingdom ${r.level}</b></li>`).join('');
  if (tower) {
    const rows = (climbers ?? []).map((r) => `<li class="${r.me ? 'me' : ''}"><b>${r.place}</b><span><b>${plain(r.name)}</b></span><b class="gold">Floor ${r.floor}</b></li>`).join('');
    return ['Player ranking', `${tabs}${mine ? bad : you}<section class="panel">${!climbers ? '<p>The server does not know the watchtower yet. Please try again later.</p>' : rows ? `<ol class="ranking">${rows}</ol>` : '<p>No ranked ruler has won a floor yet. You can be the first.</p>'}</section>
      <p class="sub">Ordered by the highest floor won. If two rulers are equal, the first to get there stands higher.</p>`];
  }
  return ['Player ranking', `${tabs}${you}<section class="panel">${list ? `<ol class="ranking">${list}</ol>` : '<p>No ruler has joined yet. You can be the first.</p>'}</section>
    <p class="sub">Ordered by Kingdom Level, then stages won, then stars. If two rulers are equal, the first to get there stands higher.${top.length === 50 ? ' The list shows the best 50.' : ''}</p>`];
}
