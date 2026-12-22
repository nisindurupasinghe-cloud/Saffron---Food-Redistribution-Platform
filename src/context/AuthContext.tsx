import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSupabaseClient } from '../lib/supabaseClient';
import {
  authService,
  consumePendingSignup,
  loadDemoProfile,
  OnboardingPayload,
} from '../services/authService';
import { DbProfile, DbUserRole } from '../types/database';
import { Language } from '../types';

interface AuthContextValue {
  profile: DbProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  needsOnboarding: boolean;
  isSupabaseAuth: boolean;
  sendMagicLink: (
    email: string,
    role: DbUserRole,
    language: Language
  ) => Promise<{ mode: 'supabase' | 'demo' }>;
  completeDemoSignIn: (email: string, role: DbUserRole, language: Language) => DbProfile;
  verifyEmailOtp: (
    email: string,
    token: string,
    role: DbUserRole,
    language: Language
  ) => Promise<DbProfile>;
  completeOnboarding: (payload: OnboardingPayload) => Promise<DbProfile>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const client = getSupabaseClient();
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      if (!client) {
        if (active) {
          setProfile(loadDemoProfile());
          setLoading(false);
        }
        return;
      }

      try {
        const { data } = await client.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser) {
          const pending = consumePendingSignup();
          const loaded = await authService.fetchOrCreateProfile(
            sessionUser.id,
            sessionUser.email ?? null,
            pending.role,
            pending.language
          );
          if (active) setProfile(loaded);
        } else if (active) {
          setProfile(null);
        }
      } catch {
        if (active) setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    bootstrap();

    if (!client) return;

    const { data: listener } = client.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (!session?.user) {
        setProfile(null);
        return;
      }
      try {
        const pending = consumePendingSignup();
        const loaded = await authService.fetchOrCreateProfile(
          session.user.id,
          session.user.email ?? null,
          pending.role,
          pending.language
        );
        if (active) setProfile(loaded);
      } catch {
        // leave current state intact if transient error occurs
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [client]);

  const sendMagicLink = (email: string, role: DbUserRole, language: Language) =>
    authService.sendEmailMagicLink(email, role, language);

  const completeDemoSignIn = (email: string, role: DbUserRole, language: Language) => {
    const next = authService.completeDemoMagicLink(email, role, language);
    setProfile(next);
    return next;
  };

  const verifyEmailOtp = async (
    email: string,
    token: string,
    role: DbUserRole,
    language: Language
  ) => {
    const nextProfile = await authService.verifyEmailOtp(email, token, role, language);
    setProfile(nextProfile);
    return nextProfile;
  };

  const completeOnboarding = async (payload: OnboardingPayload) => {
    if (!profile) {
      throw new Error('Please sign in before completing onboarding.');
    }
    const updated = await authService.saveOnboarding(profile, payload);
    setProfile(updated);
    return updated;
  };

  const signOut = async () => {
    await authService.signOut();
    setProfile(null);
  };

  const needsOnboarding = Boolean(
    profile &&
      (!profile.consent_accepted_at ||
        (profile.role === 'volunteer' && !profile.safety_lesson_completed_at))
  );

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        isAuthenticated: Boolean(profile),
        needsOnboarding,
        isSupabaseAuth: Boolean(client),
        sendMagicLink,
        completeDemoSignIn,
        verifyEmailOtp,
        completeOnboarding,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>.');
  }
  return ctx;
}
