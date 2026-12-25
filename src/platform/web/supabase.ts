import type { BattleReport } from '../../core/index';
import type { ArenaOrder } from '../../core/index';
import { OnlineError, type Account, type ArenaResult, type ArenaView, type ContestView, type KingdomServer, type MarriageView, type SamahanView, type WarView, type ChiefDeed, type Notes, type OnlineKingdom, type OnlineProblem, type Player, type Ranking, type RankingView } from '../../application/ports';

interface Session { readonly access: string; readonly refresh: string; readonly expiresMs: number; readonly player: Player }
interface Link { readonly access: string; readonly refresh: string; readonly email: string }
interface Answer { readonly status: number; readonly body: Record<string, unknown> }
const TIMEOUT_MS = 15_000;
/** Browsers refuse larger requests from a closing page. */
const LEAVING_MAX = 60_000;

const AUTH_PROBLEMS: Readonly<Record<string, OnlineProblem>> = {
  invalid_credentials: 'wrong_login', email_not_confirmed: 'wrong_login', user_already_exists: 'email_taken', email_exists: 'email_taken',
  weak_password: 'weak_password', same_password: 'same_password', email_address_invalid: 'bad_email', validation_failed: 'bad_email',
  over_request_rate_limit: 'too_many', over_email_send_rate_limit: 'too_many',
};

const ARENA_PROBLEMS: readonly OnlineProblem[] = ['not_ranked', 'no_army', 'no_fights', 'gone', 'bad_army', 'server_old', 'left', 'no_strikes', 'giant_beaten', 'war_over', 'no_attacks', 'fought'];
const SOCIAL_PROBLEMS: readonly OnlineProblem[] = ['not_ranked', 'not_free', 'left', 'unwilling', 'waiting', 'in_samahan', 'too_small', 'full', 'no_work', 'bad_name', 'name_taken', 'war_on', 'war_week', 'war_few'];

/** Accounts and online saves on a Supabase project, over plain HTTPS requests. */
export class Supabase implements Account, KingdomServer, Ranking {
  private session: Session | null = null;
  private refreshing: Promise<string> | null = null;
  private link: Link | null = null;
  constructor(private readonly url: string, private readonly key: string, private readonly notes: Notes, private readonly now: () => number = Date.now) {
    try {
      const s = JSON.parse(notes.get('session') ?? '') as Session;
      if (typeof s.refresh === 'string' && typeof s.player.id === 'string') this.session = s;
    } catch { /* not signed in */ }
  }
  current(): Player | null { return this.session?.player ?? null; }

  private keep(s: Session | null): void {
    this.session = s;
    if (s) this.notes.set('session', JSON.stringify(s)); else this.notes.remove('session');
  }

  private async post(path: string, body: unknown, access?: string, leaving = false, method = 'POST'): Promise<Answer> {
    let r: Response;
    const text = JSON.stringify(body);
    try {
      r = await fetch(this.url + path, {
        method, body: text, keepalive: leaving && text.length < LEAVING_MAX, signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { 'content-type': 'application/json', apikey: this.key, ...(access ? { authorization: `Bearer ${access}` } : {}) },
      });
    } catch { throw new OnlineError('offline'); }
    const json = (await r.json().catch(() => null)) as unknown;
    // The server is there, but its email service refused.
    if (r.status >= 500) throw new OnlineError(/^Error sending/.test(String((json as { msg?: unknown } | null)?.msg)) ? 'not_sent' : 'offline');
    return { status: r.status, body: typeof json === 'object' && json !== null ? json as Record<string, unknown> : {} };
  }

  private read({ status, body }: Answer): Session {
    const user = body.user as { id?: unknown; email?: unknown } | undefined;
    if (status >= 400 || typeof body.access_token !== 'string' || typeof body.refresh_token !== 'string' || typeof user?.id !== 'string') {
      throw new OnlineError(AUTH_PROBLEMS[String(body.error_code)] ?? (status === 429 ? 'too_many' : 'refused'));
    }
    return { access: body.access_token, refresh: body.refresh_token, expiresMs: this.now() + Number(body.expires_in ?? 3600) * 1000, player: { id: user.id, email: String(user.email ?? '') } };
  }

  async signIn(email: string, password: string): Promise<Player> {
    const s = this.read(await this.post('/auth/v1/token?grant_type=password', { email, password }));
    this.keep(s);
    return s.player;
  }
  async signUp(email: string, password: string): Promise<Player | null> {
    const a = await this.post('/auth/v1/signup', { email, password });
    if (a.status < 400 && typeof a.body.access_token !== 'string') return null;
    const s = this.read(a);
    this.keep(s);
    return s.player;
  }
  async signOut(): Promise<void> {
    const access = this.session?.access;
    this.keep(null);
    if (access) await this.post('/auth/v1/logout?scope=local', {}, access).catch(() => undefined); // signed out here in any case
  }

  async forgot(email: string, backTo: string): Promise<void> {
    const a = await this.post(`/auth/v1/recover?redirect_to=${encodeURIComponent(backTo)}`, { email });
    if (a.status >= 400) throw new OnlineError(AUTH_PROBLEMS[String(a.body.error_code)] ?? (a.status === 429 ? 'too_many' : 'refused'));
  }
  /**
   * Reads what an emailed link added to the page address. A good link is kept aside: whoever is signed in stays so until a new
   * password is set. Returns the email it is for, 'old_link', or null if the player did not come from such a link.
   */
  openLink(hash: string): { readonly email: string } | 'old_link' | null {
    const h = new URLSearchParams(hash.replace(/^#/, ''));
    if (h.get('error_code') || h.get('error')) return 'old_link';
    const access = h.get('access_token');
    const refresh = h.get('refresh_token');
    if (h.get('type') !== 'recovery' || !access || !refresh) return null;
    try {
      const part = (access.split('.')[1] ?? '').replace(/-/g, '+').replace(/_/g, '/');
      const { email } = JSON.parse(atob(part)) as { email?: unknown };
      if (typeof email !== 'string') return 'old_link';
      this.link = { access, refresh, email };
      return { email };
    } catch { return 'old_link'; }
  }
  async setPassword(password: string): Promise<Player> {
    const l = this.link;
    if (!l) throw new OnlineError('old_link');
    const { status, body } = await this.post('/auth/v1/user', { password }, l.access, false, 'PUT');
    if (status === 401 || status === 403) throw new OnlineError('old_link');
    if (status >= 400 || typeof body.id !== 'string') throw new OnlineError(AUTH_PROBLEMS[String(body.error_code)] ?? (status === 429 ? 'too_many' : 'refused'));
    this.link = null;
    const player = { id: body.id, email: String(body.email ?? l.email) };
    this.keep({ access: l.access, refresh: l.refresh, expiresMs: 0, player }); // renewed at the first request
    await this.post('/auth/v1/logout?scope=others', {}, l.access).catch(() => undefined); // whoever knew the old password is out
    return player;
  }

  /** One refresh at a time: a refresh key works only once. */
  private fresh(force = false): Promise<string> {
    const s = this.session;
    if (!s) return Promise.reject(new OnlineError('signed_out'));
    if (!force && s.expiresMs - this.now() > 60_000) return Promise.resolve(s.access);
    this.refreshing ??= this.post('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh }).then((a) => {
      if (a.status === 429) throw new OnlineError('offline');
      if (a.status >= 400) { this.keep(null); throw new OnlineError('signed_out'); }
      const next = this.read(a);
      this.keep(next);
      return next.access;
    }).finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  private async call(fn: string, args: object, leaving = false, path = `/rest/v1/rpc/${fn}`): Promise<Record<string, unknown>> {
    let a = await this.post(path, args, await this.fresh(), leaving);
    if (a.status === 401) a = await this.post(path, args, await this.fresh(true), leaving);
    if (a.status === 401) throw new OnlineError('signed_out');
    if (a.status >= 400) throw new OnlineError(a.status === 429 ? 'offline' : 'refused');
    return a.body;
  }
  async open(device: string): Promise<OnlineKingdom> {
    const b = await this.call('open_kingdom', { p_device: device });
    if (typeof b.revision !== 'number' || typeof b.now !== 'number') throw new OnlineError('refused');
    return { save: typeof b.save === 'string' ? b.save : null, revision: b.revision, savedBy: typeof b.saved_by === 'string' ? b.saved_by : null, nowUtcMs: b.now };
  }
  async save(device: string, revision: number, text: string, leaving: boolean): Promise<{ nowUtcMs: number }> {
    const b = await this.call('save_kingdom', { p_device: device, p_revision: revision, p_save: text }, leaving);
    if (b.ok !== true) throw new OnlineError(b.ok === false ? 'other_device' : 'refused');
    return { nowUtcMs: Number(b.now) };
  }
  async view(): Promise<RankingView> {
    const b = await this.call('view_ranking', {});
    if (!Array.isArray(b.top)) throw new OnlineError('refused');
    return b as unknown as RankingView;
  }
  async contest(): Promise<ContestView> {
    const b = await this.call('view_contest', {});
    if (!Array.isArray(b.top) || !Array.isArray(b.unions)) throw new OnlineError('refused');
    return b as unknown as ContestView;
  }
  async join(name: string): Promise<void> {
    const b = await this.call('join_ranking', { p_name: name });
    if (b.problem === 'bad_name' || b.problem === 'name_taken') throw new OnlineError(b.problem);
  }
  async leave(): Promise<void> { await this.call('leave_ranking', {}); }
  /** Battles run in the server function, which refuses with a problem of its own. */
  private async arenaCall(args: object): Promise<Record<string, unknown>> {
    const b = await this.call('arena', args, false, '/functions/v1/arena');
    if (typeof b.problem === 'string') throw new OnlineError(ARENA_PROBLEMS.find((p) => p === b.problem) ?? 'refused');
    return b;
  }
  readonly arena = {
    view: async (): Promise<ArenaView> => {
      const b = await this.call('view_arena', {});
      if (!Array.isArray(b.offers)) throw new OnlineError('refused');
      return b as unknown as ArenaView;
    },
    defend: async (order: ArenaOrder): Promise<void> => { await this.arenaCall({ action: 'defend', order }); },
    fight: async (tag: string, order: ArenaOrder): Promise<ArenaResult> => {
      const b = await this.arenaCall({ action: 'fight', tag, order });
      if (typeof b.report !== 'object') throw new OnlineError('refused');
      return b as unknown as ArenaResult;
    },
  };
  private async social(fn: string, args: object): Promise<void> {
    const b = await this.call(fn, args);
    if (typeof b.problem === 'string') throw new OnlineError(SOCIAL_PROBLEMS.find((p) => p === b.problem) ?? 'refused');
  }
  readonly marriages = {
    view: async (): Promise<MarriageView> => {
      const b = await this.call('view_marriages', {});
      if (!Array.isArray(b.heirs) || !Array.isArray(b.people)) throw new OnlineError('refused');
      return b as unknown as MarriageView;
    },
    offer: (heir: number, on: boolean): Promise<void> => this.social('offer_heir', { p_heir: heir, p_on: on }),
    propose: (heir: number, tag: string): Promise<void> => this.social('propose_marriage', { p_heir: heir, p_tag: tag }),
    answer: (id: string, yes: boolean): Promise<void> => this.social('answer_marriage', { p_id: id, p_yes: yes }),
  };
  readonly samahan = {
    view: async (): Promise<SamahanView> => {
      const b = await this.call('view_samahan', {});
      if (!Array.isArray(b.list) || !Array.isArray(b.rewards)) throw new OnlineError('refused');
      return b as unknown as SamahanView;
    },
    found: (name: string, color: number, sign: number, open: boolean): Promise<void> => this.social('found_samahan', { p_name: name, p_color: color, p_sign: sign, p_open: open }),
    join: (id: string): Promise<void> => this.social('join_samahan', { p_id: id }),
    leave: (): Promise<void> => this.social('leave_samahan', {}),
    lead: (deed: ChiefDeed, tag: string): Promise<void> => this.social('lead_samahan', { p_do: deed, p_tag: tag }),
    set: (color: number, sign: number, open: boolean): Promise<void> => this.social('set_samahan', { p_color: color, p_sign: sign, p_open: open }),
    askHelp: (): Promise<void> => this.social('ask_build_help', {}),
    giveHelp: (): Promise<void> => this.social('help_builds', {}),
    strike: async (order: ArenaOrder): Promise<BattleReport> => {
      const b = await this.arenaCall({ action: 'giant', order });
      if (typeof b.report !== 'object' || b.report === null) throw new OnlineError('server_old');
      return b.report as BattleReport;
    },
    war: async (): Promise<WarView> => {
      const b = await this.call('view_war', {});
      if (!Array.isArray(b.top) || !Array.isArray(b.rewards)) throw new OnlineError('refused');
      return b as unknown as WarView;
    },
    seekWar: (on: boolean): Promise<void> => this.social('seek_war', { p_on: on }),
    warFight: async (tag: string, order: ArenaOrder): Promise<BattleReport> => {
      const b = await this.arenaCall({ action: 'war', tag, order });
      if (typeof b.report !== 'object' || b.report === null) throw new OnlineError('server_old');
      return b.report as BattleReport;
    },
  };
  async deleteAccount(): Promise<void> {
    await this.call('delete_account', {});
    this.keep(null);
  }
}
