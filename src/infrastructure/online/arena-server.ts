import { GAME_RULES } from '../../content/game/rules';
import type { ArenaArmy, ArenaOrder, SideSetup } from '../../core/index';
import { NO_SQUADS, arenaBattle, arenaReport, arenaSide, strikeGiant, warStars, type GiantReport } from '../../core/index';
import { SAVE_SCHEMA_VERSION, parseSaveDocument } from '../../application/save-document';
import { migrationsFor } from '../migrations/all';
import { SaveGenerationStore } from '../persistence/save-generations';
import { WebCryptoHasher } from '../persistence/sha256-hasher';

export interface ArenaServerOptions {
  readonly url: string;
  /** Headers that give this function, and only it, access to the arena_... database functions. */
  readonly secret: Readonly<Record<string, string>>;
  readonly now: () => number;
  readonly seed: () => number;
}
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type', 'access-control-allow-methods': 'POST' };
const reply = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'content-type': 'application/json' } });
class Problem extends Error { constructor(readonly code: string) { super(code); } }

/** The server's part of the Arena. It takes both armies from what the server has stored, never from the request. */
export function arenaServer(o: ArenaServerOptions): (r: Request) => Promise<Response> {
  const saves = new SaveGenerationStore({
    store: { get: async () => undefined, put: async () => undefined, putIfAbsent: async () => false, delete: async () => undefined, keys: async () => [] },
    hasher: new WebCryptoHasher(), currentSchemaVersion: SAVE_SCHEMA_VERSION, migrations: migrationsFor(GAME_RULES, 0), validate: (raw) => parseSaveDocument(raw, GAME_RULES),
  });
  const ask = async (fn: string, args: object): Promise<Record<string, unknown>> => {
    const r = await fetch(`${o.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', ...o.secret }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
    const b = await r.json() as Record<string, unknown>;
    if (typeof b.problem === 'string') throw new Problem(b.problem);
    return b;
  };
  /** Asks the sign-in service whose request this is. */
  const player = async (r: Request): Promise<string> => {
    const authorization = r.headers.get('authorization') ?? '';
    const who = authorization ? await fetch(`${o.url}/auth/v1/user`, { headers: { authorization, apikey: r.headers.get('apikey') ?? '' } }) : null;
    const id = who?.ok ? (await who.json() as { id?: unknown }).id : null;
    if (typeof id !== 'string') throw new Problem('signed_out');
    return id;
  };
  const run = async (r: Request): Promise<object> => {
    const id = await player(r);
    const { action, tag, order } = await r.json() as { action?: unknown; tag?: unknown; order?: ArenaOrder };
    if ((action !== 'defend' && action !== 'fight' && action !== 'giant' && action !== 'war') || ((action === 'fight' || action === 'war') && typeof tag !== 'string') || typeof order?.troops !== 'object' || order.troops === null) throw new Problem('refused');
    const got = action === 'giant' ? await ask('giant_load', { p_user: id }) : action === 'war' ? await ask('war_load', { p_user: id, p_tag: tag }) : await ask('arena_load', { p_user: id, p_tag: action === 'fight' ? tag : null });
    let doc;
    try { doc = await saves.importText(String(got.save)); } catch (e) { throw new Problem(String(e).includes('newer version') ? 'server_old' : 'refused'); }
    const mine = arenaSide(GAME_RULES, doc, { troops: order.troops, formation: order.formation }, o.now());
    if (!mine.ok) throw new Problem('bad_army');
    if (action === 'giant') {
      if (!GAME_RULES.samahan.giant.order.includes(got.giant as GiantReport['id'])) throw new Problem('server_old');
      const report = strikeGiant(GAME_RULES, mine.side, mine.army, { id: got.giant as GiantReport['id'], level: Number(got.level), hp: Number(got.hp), before: Number(got.done) }, o.seed());
      const { before, done } = await ask('giant_finish', { p_user: id, p_damage: report.giant!.damage });
      return { done, report: { ...report, giant: { ...report.giant!, before: Number(before) } } };
    }
    if (action === 'defend') return ask('arena_defend', { p_user: id, p_side: mine.side, p_army: mine.army });
    const result = arenaBattle(GAME_RULES, mine.side, got.side as SideSetup, o.seed());
    if (action === 'war') {
      const stars = warStars(GAME_RULES, result);
      await ask('war_finish', { p_user: id, p_tag: tag, p_stars: stars, p_share: stars > 0 ? Math.round(result.player.hpPct * 100) : 0 });
      return { report: { ...arenaReport(result, mine.army, { name: typeof got.name === 'string' ? got.name : 'A ruler', leader: (got.army as ArenaArmy).leader, squads: (got.army as ArenaArmy).squads ?? NO_SQUADS }), war: { stars } } };
    }
    const { change, points } = await ask('arena_finish', { p_user: id, p_tag: tag, p_won: result.winner === 'player' });
    return { change, points, report: arenaReport(result, mine.army, { name: String(got.name), leader: (got.army as ArenaArmy).leader, squads: (got.army as ArenaArmy).squads ?? NO_SQUADS }) };
  };
  return async (r) => {
    if (r.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (r.method !== 'POST') return reply(405, {});
    try { return reply(200, await run(r)); } catch (e) {
      if (e instanceof Problem) return reply(e.code === 'signed_out' ? 401 : 200, { problem: e.code });
      console.error(e);
      return reply(500, {});
    }
  };
}
