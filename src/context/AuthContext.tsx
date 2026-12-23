import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { formatSupabaseError, getSupabaseClient } from '../lib/supabaseClient';
import {
  authService,
  consumePendingSignup,
  extractAuthErrorFromUrl,
  loadDemoProfile,
  OnboardingPayload,
} from '../services/authService';
import { DbProfile, DbUserRole } from '../types/database';
import { Language } from '../types';

interface AuthContextValue {
  profile: DbProfile | null;
  loading: boolean;
  authError: string | null;
  isAuthenticated: boolean;
  needsOnboarding: boolean;
  isSupabaseAuth: boolean;
  clearAuthError: () => void;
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
  const [authError, setAuthError] = useState<string | null>(() => extractAuthErrorFromUrl());
  const inFlightRef = useRef<Promise<DbProfile> | null>(null);

  useEffect(() => {
    let active = true;

    const resolveProfile = async (userId: string, email: string | null): Promise<DbProfile> => {
      if (inFlightRef.current) {
        return inFlightRef.current;
      }
      const pending = consumePendingSignup();
      const promise = authService
        .fetchOrCreateProfile(userId, email, pending.role, pending.language)
        .finally(() => {
          inFlightRef.current = null;
        });
      inFlightRef.current = promise;
      return promise;
    };

    const bootstrap = async () => {
      if (!client) {
        if (active) {
          setProfile(loadDemoProfile());
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await client.auth.getSession();
        if (error) {
          if (active) setAuthError(error.message);
        }
        const sessionUser = data.session?.user;
        if (sessionUser) {
          const loaded = await resolveProfile(sessionUser.id, sessionUser.email ?? null);
          if (active) {
            setProfile(loaded);
            setAuthError(null);
          }
        } else if (active) {
          setProfile(null);
        }
      } catch (err) {
        if (active) {
          setProfile(null);
          setAuthError(
            formatSupabaseError(err, 'Could not load your profile after sign-in.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    bootstrap();

    if (!client) return;

    const { data: listener } = client.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' || !session?.user) {
        setProfile(null);
        // Let bootstrap()'s getSession() finish before clearing loading on initial session
        if (event !== 'INITIAL_SESSION') {
          setLoading(false);
        }
        return;
      }
      try {
        const loaded = await resolveProfile(session.user.id, session.user.email ?? null);
        if (active) {
          setProfile(loaded);
          setAuthError(null);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          console.error('Saffron profile error:', err);
          setAuthError(
            formatSupabaseError(err, 'Could not complete sign-in. Check Supabase tables.')
          );
          setLoading(false);
        }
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
    setAuthError(null);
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
    setAuthError(null);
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
        authError,
        isAuthenticated: Boolean(profile),
        needsOnboarding,
        isSupabaseAuth: Boolean(client),
        clearAuthError: () => setAuthError(null),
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
