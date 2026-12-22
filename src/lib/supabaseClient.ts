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
