import { getSupabaseClient } from '../lib/supabaseClient';
import { DbProfile, DbUserRole } from '../types/database';
import { Language } from '../types';

const DEMO_PROFILE_KEY = 'saffron_demo_profile';
const PENDING_ROLE_KEY = 'saffron_pending_role';
const PENDING_LANG_KEY = 'saffron_pending_lang';

export function isValidEmail(input: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());
}

export function savePendingSignup(role: DbUserRole, language: Language): void {
  try {
    window.localStorage.setItem(PENDING_ROLE_KEY, role);
    window.localStorage.setItem(PENDING_LANG_KEY, language);
  } catch {
    // ignore storage errors
  }
}

export function consumePendingSignup(): { role: DbUserRole; language: Language } {
  try {
    const rawRole = window.localStorage.getItem(PENDING_ROLE_KEY);
    const rawLang = window.localStorage.getItem(PENDING_LANG_KEY);
    window.localStorage.removeItem(PENDING_ROLE_KEY);
    window.localStorage.removeItem(PENDING_LANG_KEY);
    const role: DbUserRole =
      rawRole === 'donor' || rawRole === 'volunteer' || rawRole === 'recipient' || rawRole === 'hub'
        ? rawRole
        : 'volunteer';
    const language: Language =
      rawLang === 'si' || rawLang === 'ta' || rawLang === 'en' ? rawLang : 'en';
    return { role, language };
  } catch {
    return { role: 'volunteer', language: 'en' };
  }
}

export interface OnboardingPayload {
  role: DbUserRole;
  name: string;
  area: string;
  language: Language;
  bagCapacity?: number;
  safetyLessonCompleted?: boolean;
  consentAccepted: boolean;
}

export function loadDemoProfile(): DbProfile | null {
  try {
    const raw = window.localStorage.getItem(DEMO_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DbProfile;
  } catch {
    return null;
  }
}

export function saveDemoProfile(profile: DbProfile | null): void {
  try {
    if (!profile) {
      window.localStorage.removeItem(DEMO_PROFILE_KEY);
    } else {
      window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

export function createDemoProfile(
  email: string,
  role: DbUserRole,
  language: Language
): DbProfile {
  const now = new Date().toISOString();
  return {
    id: `demo-${Date.now()}`,
    role,
    phone: null,
    email,
    name: '',
    area: 'Moratuwa',
    language,
    trust_level: 1,
    clean_handovers: 0,
    streak_weeks: 0,
    grace_days_left: 1,
    bag_capacity: role === 'volunteer' ? 12 : 10,
    safety_lesson_completed_at: null,
    verified: role === 'recipient',
    consent_accepted_at: null,
    last_active_at: now,
    created_at: now,
    updated_at: now,
  };
}

export function extractAuthErrorFromUrl(): string | null {
  try {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const searchParams = new URLSearchParams(window.location.search);
    const errDesc =
      hashParams.get('error_description') || searchParams.get('error_description');
    const errCode = hashParams.get('error_code') || searchParams.get('error_code');
    const errShort = hashParams.get('error') || searchParams.get('error');
    if (!errDesc && !errCode && !errShort) return null;
    if (errCode === 'otp_expired') {
      return 'That sign-in link expired or was already opened. Please request a fresh link.';
    }
    return errDesc
      ? errDesc.replace(/\+/g, ' ')
      : `Sign-in failed (${errCode || errShort}).`;
  } catch {
    return null;
  }
}

export function urlHasAuthCallback(): boolean {
  try {
    const hash = window.location.hash;
    const search = window.location.search;
    return (
      hash.includes('access_token=') ||
      hash.includes('refresh_token=') ||
      hash.includes('error=') ||
      search.includes('code=') ||
      search.includes('error=')
    );
  } catch {
    return false;
  }
}

export const authService = {
  async sendEmailMagicLink(
    email: string,
    intendedRole: DbUserRole,
    language: Language
  ): Promise<{ mode: 'supabase' | 'demo' }> {
    const cleanEmail = email.trim().toLowerCase();
    savePendingSignup(intendedRole, language);

    const client = getSupabaseClient();
    if (!client) {
      return { mode: 'demo' };
    }
    const { error } = await client.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) throw error;
    return { mode: 'supabase' };
  },

  async verifyEmailOtp(
    email: string,
    token: string,
    intendedRole: DbUserRole,
    language: Language
  ): Promise<DbProfile> {
    const cleanEmail = email.trim().toLowerCase();
    const client = getSupabaseClient();
    if (!client) {
      const profile = createDemoProfile(cleanEmail, intendedRole, language);
      saveDemoProfile(profile);
      return profile;
    }

    const { data, error } = await client.auth.verifyOtp({
      email: cleanEmail,
      token,
      type: 'email',
    });
    if (error) throw error;
    if (!data.user) throw new Error('Verification succeeded without a user session.');

    return this.fetchOrCreateProfile(data.user.id, cleanEmail, intendedRole, language);
  },

  completeDemoMagicLink(email: string, intendedRole: DbUserRole, language: Language): DbProfile {
    const profile = createDemoProfile(email.trim().toLowerCase(), intendedRole, language);
    saveDemoProfile(profile);
    return profile;
  },

  async fetchOrCreateProfile(
    userId: string,
    email: string | null,
    fallbackRole: DbUserRole,
    language: Language
  ): Promise<DbProfile> {
    const client = getSupabaseClient();
    if (!client) {
      const existing = loadDemoProfile();
      if (existing) return existing;
      const created = createDemoProfile(email ?? 'demo@saffron.app', fallbackRole, language);
      saveDemoProfile(created);
      return created;
    }

    const { data: existing, error: selectError } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (selectError) throw selectError;
    if (existing) return existing as DbProfile;

    const safeRole: DbUserRole = fallbackRole === 'admin' ? 'volunteer' : fallbackRole;
    const baseInsert: Record<string, unknown> = {
      id: userId,
      role: safeRole,
      language,
    };
    if (email) {
      baseInsert.email = email;
    }

    const { data: inserted, error: insertError } = await client
      .from('profiles')
      .insert(baseInsert)
      .select('*')
      .single();

    if (insertError) {
      // Handle concurrent insert race condition cleanly
      if (insertError.code === '23505') {
        const { data: raced } = await client
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();
        if (raced) return raced as DbProfile;
      }
      // Retry without email column if 0007_email_otp_support.sql hasn't been applied yet
      if (email && insertError.message.toLowerCase().includes('email')) {
        const { data: retryData, error: retryError } = await client
          .from('profiles')
          .insert({
            id: userId,
            role: safeRole,
            language,
          })
          .select('*')
          .single();
        if (retryError) {
          if (retryError.code === '23505') {
            const { data: raced } = await client
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .maybeSingle();
            if (raced) return raced as DbProfile;
          }
          throw retryError;
        }
        return retryData as DbProfile;
      }
      throw insertError;
    }
    return inserted as DbProfile;
  },

  async saveOnboarding(current: DbProfile, payload: OnboardingPayload): Promise<DbProfile> {
    const now = new Date().toISOString();
    const updatedFields: Record<string, unknown> = {
      name: payload.name.trim(),
      area: payload.area.trim() || 'Moratuwa',
      language: payload.language,
      bag_capacity: payload.bagCapacity ?? current.bag_capacity,
      consent_accepted_at: payload.consentAccepted ? now : current.consent_accepted_at,
      safety_lesson_completed_at: payload.safetyLessonCompleted
        ? now
        : current.safety_lesson_completed_at,
      last_active_at: now,
    };

    const client = getSupabaseClient();
    if (!client) {
      const next: DbProfile = {
        ...current,
        ...(updatedFields as Partial<DbProfile>),
        role: payload.role === 'admin' ? current.role : payload.role,
        updated_at: now,
      };
      saveDemoProfile(next);
      return next;
    }

    const { data, error } = await client
      .from('profiles')
      .update(updatedFields)
      .eq('id', current.id)
      .select('*')
      .single();

    if (error) throw error;
    return data as DbProfile;
  },

  async signOut(): Promise<void> {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    saveDemoProfile(null);
  },
};
