export type AppMode = 'demo' | 'production';

export interface AppEnv {
  mode: AppMode;
  isDemo: boolean;
  isProduction: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
  hasSupabaseConfig: boolean;
  enableAiPhoto: boolean;
  enableSmsWebhook: boolean;
}

const rawMode = import.meta.env.VITE_APP_MODE;
const mode: AppMode = rawMode === 'production' ? 'production' : 'demo';
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const APP_ENV: AppEnv = {
  mode,
  isDemo: mode === 'demo',
  isProduction: mode === 'production',
  supabaseUrl,
  supabaseAnonKey,
  hasSupabaseConfig: Boolean(supabaseUrl && supabaseAnonKey),
  enableAiPhoto: import.meta.env.VITE_ENABLE_AI_PHOTO === 'true',
  enableSmsWebhook: import.meta.env.VITE_ENABLE_SMS_WEBHOOK === 'true',
};
