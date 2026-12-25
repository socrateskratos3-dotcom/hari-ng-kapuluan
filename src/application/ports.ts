import type { GiantId } from '../content/game/samahan';
import type { WarOutcome } from '../content/game/war';
import type { PackId } from '../content/game/store';
import type { GameBuildingId } from '../content/game/types';
import type { ArenaArmy, HeirCard, ArenaOrder, BattleReport } from '../core/index';
// Ports: the application depends on these; infrastructure/platform implement them.
export interface Clock {
  /** Wall-clock UTC milliseconds (untrusted; see SYS §27). */
  nowUtcMs(): number;
  /** Monotonic milliseconds for in-session timing. */
  monotonicMs(): number;
  /** Minutes from local time to UTC now (UTC+8 = -480). */
  utcOffsetMin(): number;
}

/** Minimal key/value blob store (Decision 16F item 4). `put` is atomic per key where the backend allows. */
export interface BlobStore {
  get(key: string): Promise<string | undefined>;
  put(key: string, value: string): Promise<void>;
  /**
   * Atomically creates `key` only if it does not exist; resolves `false` (and changes nothing) if it does.
   * Must be atomic with respect to other store instances sharing the same backing store.
   */
  putIfAbsent(key: string, value: string): Promise<boolean>;
  delete(key: string): Promise<void>;
  keys(prefix: string): Promise<string[]>;
}

export interface Hasher {
  /** Lower-case hex SHA-256 of the UTF-8 text. */
  sha256Hex(text: string): Promise<string>;
}

export type LoadResult<T> =
  | { status: 'empty' }
  | { status: 'loaded'; document: T; generation: number; invalidSkipped: number }
  | { status: 'recovery_required'; invalidGenerations: number }
  | { status: 'unsupported_version'; schemaVersion: number };

/** Verified, recoverable saves. `save` never overwrites or deletes the newest valid save. */
export interface SaveRepository<T> {
  save(document: T): Promise<unknown>;
  load(): Promise<LoadResult<T>>;
  /** Portable text copy with a checksum. */
  exportText(document: T): Promise<string>;
  /** Verifies, migrates and validates exported text; throws if it is damaged or too new. Saves nothing. */
  importText(text: string): Promise<T>;
}

/** Real-money payments. The game asks for one pack and gets the number of a finished payment. */
export interface Payments {
  /** `test` never moves money. */
  readonly mode: 'test' | 'real';
  /** Resolves with the payment's own number, or null when the player stopped. */
  pay(pack: PackId): Promise<string | null>;
}

/** Source of the first battle seed of a new game (unsigned 32-bit). */
export interface SeedSource { nextSeed(): number }

/** Why something online did not work. `offline` covers no connection and a server that does not answer. */
export type OnlineProblem = 'offline' | 'signed_out' | 'other_device' | 'wrong_login' | 'email_taken' | 'bad_email' | 'weak_password' | 'too_many' | 'not_ranked' | 'no_army' | 'no_fights' | 'gone' | 'bad_army' | 'server_old' | 'bad_name' | 'name_taken' | 'old_link' | 'not_sent' | 'same_password' | 'not_free' | 'left' | 'unwilling' | 'waiting' | 'in_samahan' | 'too_small' | 'full' | 'no_work' | 'no_strikes' | 'giant_beaten' | 'war_on' | 'war_week' | 'war_few' | 'war_over' | 'no_attacks' | 'fought' | 'refused';
export class OnlineError extends Error {
  constructor(readonly problem: OnlineProblem) { super(problem); this.name = 'OnlineError'; }
}

export interface Player { readonly id: string; readonly email: string }
/** The player's account. Every call may throw an OnlineError. */
export interface Account {
  /** The player signed in on this device, if any. */
  current(): Player | null;
  signIn(email: string, password: string): Promise<Player>;
  /** Null when the player must first open the link in an email. */
  signUp(email: string, password: string): Promise<Player | null>;
  signOut(): Promise<void>;
  /** Sends a link for choosing a new password. Does not tell whether the email has an account. */
  forgot(email: string, backTo: string): Promise<void>;
  /** Uses the link the player opened, and signs them in. */
  setPassword(password: string): Promise<Player>;
  /** Deletes the account and its kingdom for good. */
  deleteAccount(): Promise<void>;
}

export interface OnlineKingdom { readonly save: string | null; readonly revision: number; readonly savedBy: string | null; readonly nowUtcMs: number }
/** One kingdom for each account. Every call may throw an OnlineError. */
export interface KingdomServer {
  /** Opens the kingdom on this device; any other device can no longer save it. */
  open(device: string): Promise<OnlineKingdom>;
  /** `leaving`: the page may be closing. */
  save(device: string, revision: number, text: string, leaving: boolean): Promise<{ readonly nowUtcMs: number }>;
}

export interface Ranked { readonly name: string; readonly level: number; readonly stages: number; readonly stars: number }
export interface RankingView {
  readonly top: readonly (Ranked & { readonly place: number; readonly me: boolean })[];
  /** The player's own entry, if they joined. No place: the server could not confirm the kingdom, or its name was taken off. */
  readonly mine: (Ranked & { readonly place: number | null }) | null;
  /** The best climbers of the watchtower; missing while the server has older rules. */
  readonly climbers?: readonly { readonly place: number; readonly name: string; readonly floor: number; readonly me: boolean }[];
}
/** The player ranking. Joining is the player's choice. Every call may throw an OnlineError. */
export interface Ranking {
  view(): Promise<RankingView>;
  /** Joins, or changes the name others see. */
  join(name: string): Promise<void>;
  leave(): Promise<void>;
}

export interface ArenaRival { readonly tag: string; readonly name: string; readonly level: number; readonly points: number; readonly army: ArenaArmy }
export interface ArenaView {
  /** False until the player is in the ranking. */
  readonly ranked: boolean;
  readonly mine: { readonly army: ArenaArmy; readonly points: number; readonly place: number | null } | null;
  readonly offers: readonly ArenaRival[];
  readonly top: readonly { readonly place: number; readonly name: string; readonly points: number; readonly me: boolean }[];
  /** Latest first. `name` is null when the other ruler has left the ranking. `won` and `change` are the player's own. */
  readonly log: readonly { readonly name: string | null; readonly attacked: boolean; readonly won: boolean; readonly change: number; readonly agoSeconds: number }[];
  readonly left: number;
  readonly seasonEnds: number;
}
export interface ArenaResult { readonly change: number; readonly points: number; readonly report: BattleReport }
/** Battles against other players' defending armies, fought on the server. Every call may throw an OnlineError. */
export interface Arena {
  view(): Promise<ArenaView>;
  /** Chooses the army that defends while the player is away. */
  defend(order: ArenaOrder): Promise<void>;
  fight(tag: string, order: ArenaOrder): Promise<ArenaResult>;
}

/** An heir of another ruler, and a question that waits for an answer. `house` is that ruler's name. */
export interface Match { readonly id: string; readonly card: HeirCard; readonly house: string; readonly level: number; readonly leftSeconds: number }
export interface MarriageView {
  /** False until the player is in the ranking. */
  readonly ranked: boolean;
  /** The player's own grown heirs, as the server knows them. */
  readonly heirs: readonly {
    readonly card: HeirCard; readonly seeking: boolean; readonly sent: Match | null; readonly offers: readonly Match[];
    /** `house` is null when that ruler has left the ranking. */
    readonly married: { readonly card: HeirCard; readonly house: string | null; readonly at: number } | null;
  }[];
  /** Heirs of other rulers who would like to meet someone. `asked`: they said no in the last week. */
  readonly people: readonly { readonly tag: string; readonly card: HeirCard; readonly house: string; readonly level: number; readonly asked: boolean }[];
}
/** Marriages between heirs of two players. Every call may throw an OnlineError. */
export interface Marriages {
  view(): Promise<MarriageView>;
  /** Lets an heir meet other families, or calls the heir home. */
  offer(heir: number, on: boolean): Promise<void>;
  propose(heir: number, tag: string): Promise<void>;
  /** Answers a proposal; the one who sent it may take it back with `false`. */
  answer(id: string, yes: boolean): Promise<void>;
}

/** An alliance of players. Colors and signs are numbers of the game's own lists; nobody can write free text to others. */
export interface SamahanView {
  readonly ranked: boolean;
  readonly mine: {
    readonly name: string; readonly color: number; readonly sign: number; readonly open: boolean; /** The player leads it. */ readonly chief: boolean;
    /** `name` is null when a name was taken off the ranking. `damage` is this week's. */
    readonly members: readonly { readonly tag: string; readonly name: string | null; readonly level: number; readonly chief: boolean; readonly me: boolean; readonly damage: number }[];
    readonly requests: readonly { readonly tag: string; readonly name: string; readonly level: number }[];
    readonly builds: readonly { readonly name: string | null; readonly building: GameBuildingId; readonly level: number; readonly key: number; readonly me: boolean; readonly helps: number; readonly helped: boolean }[];
    readonly giant: { readonly week: number; readonly id: GiantId; readonly level: number; readonly hp: number; readonly done: number; readonly left: number; readonly endsSeconds: number };
  } | null;
  /** Those with room, while the player is in none. */
  readonly list: readonly { readonly id: string; readonly name: string; readonly color: number; readonly sign: number; readonly open: boolean; readonly size: number; readonly level: number; readonly asked: boolean }[];
  /** Quarters of the giant's health taken, this week and last week, where the player fought too. */
  readonly rewards: readonly { readonly week: number; readonly level: number; readonly tiers: number }[];
}
export interface WarFlag { readonly name: string; readonly color: number; readonly sign: number }
export interface WarFighter {
  readonly tag: string; readonly ours: boolean; readonly name: string | null; readonly level: number; readonly army: ArenaArmy; readonly me: boolean;
  /** Attacks made, the best attack on this army, if any, and whether the player has attacked it. */
  readonly attacks: number; readonly stars: number | null; readonly fought: boolean;
}
/** Wars between samahan. `result` is 1 for a war won, -1 for one lost, and 0 for an even one. */
export interface WarView {
  /** The player has a defending army; how many members can fight; wars left this week; seconds since the search for a rival began. */
  readonly army: boolean; readonly ready: number; readonly left: number; readonly seeking: number | null;
  readonly war: {
    readonly id: number; readonly endsSeconds: number; readonly foe: WarFlag;
    /** `share`: strength left in the best attacks, which decides when the stars are even. */
    readonly us: { readonly stars: number; readonly share: number }; readonly them: { readonly stars: number; readonly share: number };
    readonly fights: boolean; readonly left: number; readonly fighters: readonly WarFighter[];
    readonly log: readonly { readonly ours: boolean; readonly by: string | null; readonly on: string | null; readonly stars: number; readonly agoSeconds: number }[];
  } | null;
  readonly last: { readonly result: number; readonly foe: WarFlag; readonly us: number; readonly them: number } | null;
  readonly rewards: readonly { readonly war: number; readonly result: number; readonly stars: number }[];
  readonly top: readonly (WarFlag & { readonly place: number; readonly points: number; readonly won: number; readonly me: boolean })[];
}
export const warOutcome = (result: number): WarOutcome => (result > 0 ? 'won' : result < 0 ? 'lost' : 'even');
export type ChiefDeed = 'accept' | 'refuse' | 'remove' | 'chief';
/** Every call may throw an OnlineError. */
export interface Samahan {
  view(): Promise<SamahanView>;
  found(name: string, color: number, sign: number, open: boolean): Promise<void>;
  /** Joins, or asks the chief; asking again takes the question back. */
  join(id: string): Promise<void>;
  leave(): Promise<void>;
  lead(deed: ChiefDeed, tag: string): Promise<void>;
  set(color: number, sign: number, open: boolean): Promise<void>;
  askHelp(): Promise<void>;
  /** Helps everyone who needs it. */
  giveHelp(): Promise<void>;
  /** A battle against the giant, fought on the server. */
  strike(order: ArenaOrder): Promise<BattleReport>;
  war(): Promise<WarView>;
  /** Looks for a rival samahan, or stops looking. Only for the chief. */
  seekWar(on: boolean): Promise<void>;
  /** A battle against a rival's defending army, fought on the server. */
  warFight(tag: string, order: ArenaOrder): Promise<BattleReport>;
}

/** Small values that must be readable at once. */
export interface Notes { get(key: string): string | null; set(key: string, value: string): void; remove(key: string): void }

export type SyncState = 'synced' | 'pending' | 'offline';
/** What the screens may know and do about the account. */
/** One line of a ranking of points. */
export interface ContestPlace { readonly place: number; readonly name: string; readonly points: number; readonly me: boolean }
type OwnPlace = { readonly place: number; readonly points: number } | null;
/** The weekly contest as the server sees it. Its weeks end on Monday at 04:00, Philippine time. */
export interface ContestView {
  readonly week: number; readonly seconds: number;
  /** False until the player is in the ranking. */
  readonly ranked: boolean;
  readonly top: readonly ContestPlace[];
  readonly mine: OwnPlace;
  /** Samahan by the points of all their members. */
  readonly unions: readonly (ContestPlace & { readonly color: number; readonly sign: number })[];
  /** How the week before ended. */
  readonly last: { readonly week: number; readonly top: readonly ContestPlace[]; readonly mine: OwnPlace };
}
export interface OnlinePlay {
  readonly email: string;
  sync(): SyncState;
  readonly ranking: Ranking;
  /** May throw an OnlineError. */
  contest(): Promise<ContestView>;
  readonly arena: Arena;
  readonly marriages: Marriages;
  readonly samahan: Samahan;
  /** Sends the newest progress now. Resolves false if it could not be sent. */
  send(): Promise<boolean>;
  /** Resolves false if the last progress could not be sent. */
  signOut(evenIfUnsent: boolean): Promise<boolean>;
  deleteAccount(): Promise<void>;
}
