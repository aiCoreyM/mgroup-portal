import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Indicates whether the browser build has the public Supabase settings needed for auth.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Shared Supabase browser client.
 *
 * Vercel preview builds prerender client routes without project env vars in some contexts. Use
 * harmless placeholders so the build can complete, while UI code gates auth calls behind
 * isSupabaseConfigured and shows a clear configuration message at runtime.
 */
export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-anon-key'
);
