// The source of the server function "arena". `npm run build:arena` turns it into index.ts, the file to paste into Supabase.
import { arenaServer } from '../../../src/infrastructure/online/arena-server';

declare const Deno: { env: { get(name: string): string | undefined }; serve(f: (r: Request) => Promise<Response>): void };

/** Supabase gives every function these keys by itself: the newer secret keys, or the older service key. */
const newer = (JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as { default?: string }).default;
const older = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
Deno.serve(arenaServer({
  url: Deno.env.get('SUPABASE_URL') ?? '',
  secret: newer ? { apikey: newer } : { apikey: older, authorization: `Bearer ${older}` },
  now: Date.now,
  seed: () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0,
}));
