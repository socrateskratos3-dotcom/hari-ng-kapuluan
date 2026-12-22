import './ui/styles/main.css';
import './ui/styles/game.css';
import { GameSession } from './application/game-session';
import { SAVE_SCHEMA_VERSION, parseSaveDocument, type SaveDocument } from './application/save-document';
import { GAME_RULES } from './content/game/rules';
import { SystemClock } from './infrastructure/clock/system-clock';
import { migrationsFor } from './infrastructure/migrations/all';
import { SaveGenerationStore } from './infrastructure/persistence/save-generations';
import { WebCryptoHasher } from './infrastructure/persistence/sha256-hasher';
import { CryptoSeedSource } from './platform/web/crypto-seed';
import { IndexedDbBlobStore } from './platform/web/indexeddb-blob-store';
import { requestPersistentStorage, watchVisibility } from './platform/web/lifecycle';
import { payments } from './platform/web/payments';
import { claimSingleTab } from './platform/web/single-tab';
import { App, showProblem } from './ui/app';
import { ONLINE_PROBLEM, newPasswordPage, signInPage, whichKingdom, type KingdomCard } from './ui/gate';
import { OnlineError, type OnlinePlay, type OnlineProblem, type Player, type SaveRepository } from './application/ports';
import { kingdomLevel } from './core/index';
import { ServerClock } from './infrastructure/clock/server-clock';
import { OnlineSaves } from './infrastructure/online/online-saves';
import { LocalNotes, deviceName } from './platform/web/local-notes';
import { HOME, ONLINE, atOldAddress } from './platform/web/online-config';
import { Supabase } from './platform/web/supabase';

type Saves = SaveRepository<SaveDocument>;
const clock = new ServerClock(new SystemClock());
const storeFor = (name?: string): Saves => new SaveGenerationStore<SaveDocument>({
  store: new IndexedDbBlobStore(name), hasher: new WebCryptoHasher(), currentSchemaVersion: SAVE_SCHEMA_VERSION,
  migrations: migrationsFor(GAME_RULES, clock.utcOffsetMin()), validate: (raw) => parseSaveDocument(raw, GAME_RULES),
});

/** Shown at the old address. Saves in this browser stay with the old address, so it comes only when nothing here is waiting to be sent. */
const showMoved = (root: HTMLElement): void => showProblem(root, 'The game has moved', `Hari ng Kapuluan has a new address: ${new URL(HOME).host}. Sign in there with the same email and password. Your kingdom is safe and waits for you.`, undefined, 'Go to the new address', () => location.assign(HOME));

interface Play { readonly saves: Saves; readonly online: OnlinePlay | null; readonly hidden: () => void; onEnd: (why: OnlineProblem) => void }

const card = (d: SaveDocument): KingdomCard => ({ level: kingdomLevel(d), stagesWon: d.stageStars.filter((x) => x > 0).length });

/** Signs the player in and opens their kingdom. The kingdom played on this device before accounts moves into the first account used here. */
async function goOnline(root: HTMLElement): Promise<Play | null> {
  const notes = new LocalNotes();
  const server = new Supabase(ONLINE.url, ONLINE.key, notes);
  const guest = storeFor();
  const old = notes.get('guest-moved') === null ? await guest.load() : null;
  const before = old?.status === 'loaded' ? old.document : null;
  if (atOldAddress(location.hostname) && !before && !server.current()) return null;
  let why: OnlineProblem | undefined;
  const link = server.openLink(location.hash);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search); // it holds a key to the account
  if (link === 'old_link') why = link;
  else if (link) await newPasswordPage(root, server, link.email);
  for (;;) {
    const player: Player = server.current() ?? await signInPage(root, server, before !== null, why);
    const name = `hari-ng-kapuluan-${player.id}`;
    const play: Play = { saves: guest, online: null, hidden: () => void saves.flush(true), onEnd: () => undefined };
    const saves = new OnlineSaves<SaveDocument>({
      local: storeFor(name), server, notes, playerId: player.id, device: deviceName(notes),
      after: (ms, f) => { const id = window.setTimeout(f, ms); return () => window.clearTimeout(id); },
      heardTime: (t) => clock.heard(t), onEnd: (w) => play.onEnd(w),
    });
    let kingdom: SaveDocument | null;
    try { ({ kingdom } = await saves.open()); } catch (e) {
      if (!(e instanceof OnlineError) || e.problem !== 'signed_out') throw e;
      why = 'signed_out';
      continue;
    }
    if (before && (!kingdom || await whichKingdom(root, card(kingdom), card(before)) === 'here')) await saves.save(before);
    if (before) notes.set('guest-moved', player.id);
    const online: OnlinePlay = {
      email: player.email, sync: () => saves.sync,
      // The server ranks the last kingdom it received, so send the newest first.
      ranking: {
        view: async () => { await saves.flush(); return server.view(); },
        join: async (n) => { await saves.flush(); await server.join(n); },
        leave: () => server.leave(),
      },
      contest: async () => { await saves.flush(); return server.contest(); },
      // Battles use the kingdom the server has, so send the newest first.
      arena: {
        view: () => server.arena.view(),
        defend: async (o) => { await saves.flush(); await server.arena.defend(o); },
        fight: async (tag, o) => { await saves.flush(); return server.arena.fight(tag, o); },
      },
      // The server reads heirs from the kingdom it has, so send the newest first.
      marriages: {
        view: () => server.marriages.view(),
        offer: async (i, on) => { await saves.flush(); await server.marriages.offer(i, on); },
        propose: (i, tag) => server.marriages.propose(i, tag),
        answer: (id, yes) => server.marriages.answer(id, yes),
      },
      samahan: {
        view: () => server.samahan.view(),
        found: async (...a) => { await saves.flush(); await server.samahan.found(...a); },
        join: (id) => server.samahan.join(id), leave: () => server.samahan.leave(), lead: (d, tag) => server.samahan.lead(d, tag), set: (...a) => server.samahan.set(...a),
        askHelp: async () => { await saves.flush(); await server.samahan.askHelp(); },
        giveHelp: () => server.samahan.giveHelp(),
        strike: async (o) => { await saves.flush(); return server.samahan.strike(o); },
        war: () => server.samahan.war(), seekWar: (on) => server.samahan.seekWar(on),
        warFight: async (tag, o) => { await saves.flush(); return server.samahan.warFight(tag, o); },
      },
      send: () => saves.flush(),
      signOut: async (evenIfUnsent) => {
        if (!(await saves.flush()) && !evenIfUnsent) return false;
        saves.close();
        await server.signOut();
        location.reload();
        return true;
      },
      deleteAccount: async () => {
        await server.deleteAccount();
        saves.close();
        await new Promise((done) => { const r = indexedDB.deleteDatabase(name); r.onsuccess = r.onerror = done; window.setTimeout(done, 2000); });
        notes.remove(`sync-${player.id}`);
        location.reload();
      },
    };
    return Object.assign(play, { saves, online });
  }
}

async function main(root: HTMLElement): Promise<void> {
  if (!(await claimSingleTab())) {
    showProblem(root, 'Already open', 'Hari ng Kapuluan is open in another tab. Close that tab, then try again here.');
    return;
  }
  let how: Play;
  try {
    const opened: Play | null = ONLINE.url ? await goOnline(root) : { saves: storeFor(), online: null, hidden: () => undefined, onEnd: () => undefined };
    if (!opened) { showMoved(root); return; }
    how = opened;
  } catch (e) {
    if (e instanceof OnlineError) showProblem(root, e.problem === 'offline' ? 'No connection' : 'The game could not open', ONLINE_PROBLEM[e.problem]);
    else if (e instanceof Error && e.message.includes('newer version')) showProblem(root, 'This save is newer', 'Your kingdom was saved by a newer version of the game. Load this page again to update. Your save has not been changed.');
    else throw e;
    return;
  }
  const game = new GameSession({ rules: GAME_RULES, clock, seeds: new CryptoSeedSource(), saves: how.saves });
  const play = (): void => {
    const app = new App(root, game, how.online, payments);
    how.onEnd = (why) => {
      app.stop();
      if (why === 'other_device') showProblem(root, 'Open on another device', 'Your kingdom is being played on another device, so it stopped here. Your progress there is safe.', undefined, 'Play here instead');
      else showProblem(root, 'Please sign in again', 'You were signed out. Your latest progress is kept on this device and is sent when you sign in again.', undefined, 'Sign in');
    };
    app.start();
    watchVisibility({ hide: () => void game.suspend().then(how.hidden), show: () => app.resume() });
    requestPersistentStorage();
  };
  const { status } = await game.start();
  // The newest progress goes to the server first. Without a connection the game goes on here.
  if (status === 'ready' && how.online && atOldAddress(location.hostname)) {
    await game.suspend();
    if (await how.online.send()) { showMoved(root); return; }
    game.resume();
  }
  if (status === 'ready') play();
  else if (status === 'unsupported_version') {
    showProblem(root, 'This save is newer', 'Your kingdom was saved by a newer version of the game. Update the game to continue. Your save has not been changed.');
  } else {
    showProblem(root, 'Your save could not be read', 'Neither the latest save nor its backups can be opened. They are still on this device and have not been changed.',
      () => void game.newGame().then(play));
  }
}

const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root element');
main(root).catch(() => showProblem(root, 'The game could not start', 'This browser did not allow the game to open its saved data. Private browsing or full storage can cause this.'));
