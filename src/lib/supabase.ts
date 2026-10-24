import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

/** Null when the Supabase env vars are missing — the app still runs, just without accounts. */
export function getSupabase(): SupabaseClient | null {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  client = createClient(url, key);
  return client;
}

export type Attempt = {
  subject: string;
  label: string | null;
  score: number;
  total: number;
  answered: number;
  mode: string | null;
  created_at: string;
};
