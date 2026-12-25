/**
 * The game's Supabase project. Both values are public by design: the database rules in supabase/setup.sql protect the data.
 * Never put a secret key here. While `url` is empty, the game runs without accounts and saves on the device only.
 */
export const ONLINE = {
  url: (import.meta.env.VITE_ONLINE_URL as string | undefined) ?? 'https://hatpjeipvzglrrvomfih.supabase.co',
  key: (import.meta.env.VITE_ONLINE_KEY as string | undefined) ?? 'sb_publishable_u2UmcxsdE2QG4-saizIZnw_hCsGZxpe',
};

/** The game's address. GitHub Pages was the first one; it is not meant for a game that sells things. */
export const HOME = 'https://hari-ng-kapuluan.socrateskratos3.workers.dev/';
export const atOldAddress = (host: string): boolean => host.endsWith('.github.io');
