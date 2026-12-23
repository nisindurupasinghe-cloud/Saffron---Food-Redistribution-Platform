import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { APP_ENV } from '../config/env';

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a singleton Supabase client when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 * are configured, or null when running locally in Demo Mode without backend credentials.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!APP_ENV.hasSupabaseConfig) return null;

  if (!cachedClient) {
    cachedClient = createClient(APP_ENV.supabaseUrl, APP_ENV.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}

/**
 * Extracts a readable message from standard Errors or Supabase PostgrestError plain objects.
 */
export function formatSupabaseError(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    const rec = err as { message?: unknown; code?: unknown; details?: unknown; hint?: unknown };
    const parts = [rec.message, rec.details, rec.hint].filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0
    );
    if (parts.length > 0) {
      return rec.code ? `[${String(rec.code)}] ${parts.join(' — ')}` : parts.join(' — ');
    }
  }
  return fallback;
}
