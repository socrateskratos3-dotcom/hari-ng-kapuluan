import { OnlineError, type Account, type OnlineProblem, type Player } from '../application';
import { keyArt } from './art';
import { live, syncLive } from './live/live';
import { button, note, plain } from './components/parts';

export const ONLINE_PROBLEM: Record<OnlineProblem, string> = {
  offline: 'No connection to the game server. Check your internet, then try again.',
  signed_out: 'You were signed out. Please sign in again.',
  other_device: 'Your kingdom is open on another device.',
  wrong_login: 'That email and password do not match an account.',
  email_taken: 'This email already has an account. Sign in instead.',
  bad_email: 'That email address does not look right.',
  weak_password: 'Choose a longer or less common password.',
  too_many: 'Too many tries. Wait a few minutes, then try again.',
  not_ranked: 'Join the player ranking first. This is for ranked kingdoms.',
  no_army: 'Choose your defending army first.',
  no_fights: 'You have used all your battles for today.',
  gone: 'That ruler can no longer be attacked today. Choose another one.',
  bad_army: 'The server could not use this army. Check your troops and your leader, then try again.',
  server_old: 'The Arena is being updated. Try again later.',
  bad_name: 'Use 3 to 16 letters. Spaces, hyphens and apostrophes may stand between them. Some words are not allowed.',
  name_taken: 'Another ruler has this name. Choose a different one.',
  not_free: 'This heir cannot look for a match now.',
  left: 'That is no longer possible. Someone was faster, or changed their mind.',
  unwilling: 'One of the two said no. Both of them have to want this.',
  waiting: 'You are still waiting for an answer. Take that question back first, or wait for it.',
  in_samahan: 'This ruler is already in a samahan.',
  too_small: 'Your kingdom is still too small to found a samahan.',
  full: 'This samahan has no more room.',
  no_work: 'Nothing is being built in your kingdom now.',
  no_strikes: 'You have used all your battles against the giant for today.',
  giant_beaten: 'The giant has already gone home. Well done!',
  war_on: 'Your samahan is already in a war.',
  war_week: 'Your samahan has fought all its wars for this week.',
  war_few: 'Too few members can fight now. Each one needs a defending army and a place in the ranking.',
  war_over: 'That war is over, or this ruler is no longer in it.',
  no_attacks: 'You have used all your attacks in this war.',
  fought: 'You have already attacked this ruler. Choose another one.',
  not_sent: 'The email could not be sent. This is a problem on our side, not yours. Try again later.',
  old_link: 'That link is too old or was already used. Ask for a new one.',
  same_password: 'That is already your password. Choose a different one, or sign in with it.',
  refused: 'The server did not accept that. Try again later.',
};
/** PROVISIONAL: a plain statement of what is stored. It needs a contact address and a legal check before public release. */
export const PRIVACY = `<p>To keep your kingdom online, the game stores your email address, a protected form of your password, your kingdom, a random name for each browser you play in, and the time of your last save.</p>
  <p>They are kept with Supabase, the company that hosts the game’s server. They are used only to run the game. The game shows no ads and does not sell your data.</p>
  <p>If you join the player ranking, other players see the ruler name you choose, your Kingdom Level, your campaign stages and stars, and your points in the weekly contests. In the Arena and in samahan wars they also see your defending army, your points and your battles against them. They never see your email address. If you join a samahan, its members see your ruler name, your Kingdom Level, what you are building, and your battles against the giant. If you let an heir meet other families, those players see the heir’s name, title and aptitudes.</p>
  <p>You can delete your account and your kingdom at any time, under More.</p>`;
const MIN_PASSWORD = 8;
export const LOGO = '<div class="logo"><h1><small>Hari ng</small> Kapuluan</h1><i class="rule"></i></div>';

/** Shows one page before the game starts, and reports each tap until `done` is called. */
function page(root: HTMLElement, html: string, tapped: (act: string) => void): void {
  root.innerHTML = `<div class="gate-page">${live('title', keyArt, 'hall')}<div class="problem sign-in">${html}</div></div>`;
  syncLive(root);
  root.onclick = (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]');
    if (b && !b.disabled) tapped(b.dataset.act ?? '');
  };
}
const leave = (root: HTMLElement): void => { root.onclick = null; root.onsubmit = null; root.innerHTML = ''; };

/** Signs the player in, or makes an account. Resolves only once someone is signed in. */
export function signInPage(root: HTMLElement, account: Account, hasKingdomHere: boolean, why?: OnlineProblem): Promise<Player> {
  return new Promise((resolve) => {
    let create = false;
    let forgot = false;
    let busy = false;
    let email = '';
    let say = why ? note('warn', ONLINE_PROBLEM[why]) : '';
    const tapped = (act: string): void => {
      if (busy) return;
      email = root.querySelector<HTMLInputElement>('#email')?.value ?? email;
      if (act === 'switch') { create = !create; say = ''; draw(); }
      if (act === 'forgot') { forgot = !forgot; say = ''; draw(); }
      if (act === 'privacy') page(root, `<h1>What the game stores</h1>${PRIVACY}${button('Back', 'back', { kind: 'primary', wide: true })}`, draw);
    };
    const draw = (): void => {
      if (forgot) page(root, `<h1>Forgot your password?</h1>${say}<p>Type the email of your account. We send you a link for choosing a new password.</p>
        <form><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="254"><button type="submit" class="btn primary wide">Send the link</button></form>${button('Back to sign in', 'forgot', { wide: true })}`, tapped);
      else page(root, `${LOGO}${say}<p>${create ? 'Create an account to keep your kingdom online.' : 'Sign in to open your kingdom on any device.'}${hasKingdomHere ? ' The kingdom already on this device moves into your account.' : ''}</p>
        <form><label for="email">Email</label><input id="email" type="email" autocomplete="email" required maxlength="254">
        <label for="password">Password</label><input id="password" type="password" autocomplete="${create ? 'new-password' : 'current-password'}" required minlength="${create ? MIN_PASSWORD : 1}" maxlength="72">
        ${create ? `<p class="sub">At least ${MIN_PASSWORD} characters. Use an email that you can open: a forgotten password can only be replaced through it.</p>` : ''}<button type="submit" class="btn primary wide">${create ? 'Create account' : 'Sign in'}</button></form>${create ? '' : button('Forgot your password?', 'forgot', { wide: true })}
        ${button(create ? 'I have an account' : 'Create an account', 'switch', { wide: true })}${button('What the game stores', 'privacy', { wide: true })}`, tapped);
      const field = root.querySelector<HTMLInputElement>('#email');
      if (field) field.value = email;
    };
    root.onsubmit = (e) => {
      e.preventDefault();
      if (busy) return;
      email = root.querySelector<HTMLInputElement>('#email')?.value.trim() ?? '';
      const password = root.querySelector<HTMLInputElement>('#password')?.value ?? '';
      const send = root.querySelector<HTMLButtonElement>('form button');
      busy = true;
      if (send) { send.disabled = true; send.textContent = 'One moment…'; }
      if (forgot) {
        account.forgot(email, location.origin + location.pathname).then(() => {
          forgot = false;
          say = note('good', 'If this email has an account, a link is on its way. Look in your spam folder too. The link opens the game, where you choose a new password.');
        }).catch((x: unknown) => { say = note('warn', ONLINE_PROBLEM[x instanceof OnlineError ? x.problem : 'refused']); }).finally(() => { busy = false; draw(); });
        return;
      }
      (create ? account.signUp(email, password) : account.signIn(email, password)).then((p) => {
        if (p) { leave(root); resolve(p); return; }
        create = false;
        say = note('good', 'Your account is made. Open the link in the email we sent you, then sign in here.');
        draw();
      }).catch((x: unknown) => {
        say = note('warn', ONLINE_PROBLEM[x instanceof OnlineError ? x.problem : 'refused']);
        draw();
      }).finally(() => { busy = false; });
    };
    draw();
  });
}

/** The player opened the link for choosing a new password. Resolves true once it is set, false if they leave it as it is. */
export function newPasswordPage(root: HTMLElement, account: Account, email: string): Promise<boolean> {
  return new Promise((resolve) => {
    let busy = false;
    let say = '';
    const end = (done: boolean): void => { leave(root); resolve(done); };
    const draw = (): void => page(root, `<h1>Choose a new password</h1>${say}<p>For ${plain(email)}. Other devices are signed out.</p>
      <form><input type="email" autocomplete="username" value="${plain(email)}" hidden readonly><label for="password">New password</label><input id="password" type="password" autocomplete="new-password" required minlength="${MIN_PASSWORD}" maxlength="72">
      <p class="sub">At least ${MIN_PASSWORD} characters.</p><button type="submit" class="btn primary wide">Save and play</button></form>${button('Keep my old password', 'keep', { wide: true })}`, () => { if (!busy) end(false); });
    root.onsubmit = (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      const send = root.querySelector<HTMLButtonElement>('form button');
      if (send) { send.disabled = true; send.textContent = 'One moment…'; }
      account.setPassword(root.querySelector<HTMLInputElement>('#password')?.value ?? '').then(() => end(true)).catch((x: unknown) => {
        say = note('warn', ONLINE_PROBLEM[x instanceof OnlineError ? x.problem : 'refused']);
        busy = false;
        draw();
      });
    };
    draw();
  });
}

/** What a kingdom looks like in a choice between two. */
export interface KingdomCard { readonly level: number; readonly stagesWon: number }
/** The account and this device each have a kingdom, and only one can stay. */
export function whichKingdom(root: HTMLElement, online: KingdomCard, here: KingdomCard): Promise<'online' | 'here'> {
  const about = (k: KingdomCard): string => `Kingdom ${k.level}, ${k.stagesWon} of 35 stages won`;
  return new Promise((resolve) => {
    let sure = false;
    const pick = (x: 'online' | 'here'): void => { leave(root); resolve(x); };
    const draw = (): void => page(root, sure
      ? `<h1>Replace the online kingdom?</h1><p>${about(online)}. It will be gone for good, and the kingdom from this device takes its place.</p>${button('Go back', 'back', { kind: 'primary', wide: true })}${button('Replace it', 'here2', { kind: 'danger', wide: true })}`
      : `<h1>Which kingdom?</h1><p>Your account has a kingdom, and this device has another one. Only one of them can be your online kingdom.</p>
        <div class="panel"><b class="gold">In your account</b><p>${about(online)}</p>${button('Play this one', 'online', { kind: 'primary', wide: true })}</div>
        <div class="panel"><b class="gold">On this device</b><p>${about(here)}</p>${button('Use this one instead', 'here', { wide: true })}</div>`, (act) => {
      if (act === 'online') pick('online');
      else if (act === 'here2') pick('here');
      else { sure = act === 'here'; draw(); }
    });
    draw();
  });
}
