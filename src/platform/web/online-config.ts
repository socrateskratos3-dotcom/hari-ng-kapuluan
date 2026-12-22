/**
 * The game's Supabase project. Both values are public by design: the database rules in supabase/setup.sql protect the data.
 * Never put a secret key here. While `url` is empty, the game runs without accounts and saves on the device only.
 */
export const ONLINE = {
  url: (import.meta.env.VITE_ONLINE_URL as string | undefined) ?? '',
  key: (import.meta.env.VITE_ONLINE_KEY as string | undefined) ?? '',
};
