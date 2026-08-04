import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  PUBLIC_SUPABASE_URL,
  PUBLIC_SUPABASE_ANON_KEY,
} from "$env/static/public";
import { env } from "$env/dynamic/private";
import type { Database } from "$lib/types/supabase";

// ---------------------------------------------------------------------------
// Connection Pooling Notes
// ---------------------------------------------------------------------------
// @supabase/supabase-js communicates via the PostgREST HTTP API, which is
// already connection-pooled by Supabase infrastructure (Supavisor). No extra
// configuration is needed for standard JS client usage.
//
// If you ever add direct Postgres connections (via `pg`, Prisma, Drizzle,
// etc.), use the transaction pooler URL on port 6543 to prevent connection
// socket exhaustion in serverless/edge environments:
//
//   import { SUPABASE_DB_POOL_URL } from "$env/static/private";
//   const pool = new Pool({ connectionString: SUPABASE_DB_POOL_URL });
//
// The pooler URL should be set in .env as SUPABASE_DB_POOL_URL.
// ---------------------------------------------------------------------------

export function createSupabaseClient(accessToken?: string): SupabaseClient<Database> {
  return createClient<Database>(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    global: {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    },
    auth: { persistSession: false },
  });
}

let _admin: SupabaseClient<Database> | null = null;

export function getSupabaseAdmin(): SupabaseClient<Database> {
  // `$env/dynamic/private` ataylab — `static` bo'lsa bu o'zgaruvchi .env da
  // yo'qligida BUTUN BUILD sinardi (P0-1 bilan bir xil xato turi). Bu yerda
  // ham lazy singleton pattern shu maqsadda: build vaqtida hech narsa
  // tekshirilmaydi, xato faqat mijoz haqiqatan kerak bo'lganda chiqadi.
  const serviceKey = env.SUPABASE_SERVICE_KEY;
  if (!serviceKey) {
    throw new Error(
      'SUPABASE_SERVICE_KEY sozlanmagan — server tomonidagi amallar ishlamaydi'
    );
  }

  return (_admin ??= createClient<Database>(PUBLIC_SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));
}

