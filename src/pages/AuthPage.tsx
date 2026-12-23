import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { SaffronBrand } from '../components/SaffronBrand';
import { Language, Role } from '../types';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../services/authService';
import { DbProfile } from '../types/database';

interface AuthPageProps {
  language: Language;
  initialRole?: Role;
  onBack: () => void;
  onSuccess: (profile: DbProfile) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  language,
  initialRole = 'volunteer',
  onBack,
  onSuccess,
}) => {
  const {
    profile,
    loading,
    authError,
    clearAuthError,
    sendMagicLink,
    completeDemoSignIn,
    isSupabaseAuth,
  } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Role>(initialRole);
  const [emailInput, setEmailInput] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  // Show errors returned from Supabase Magic Link redirect (e.g. expired link or DB error)
  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  // Automatically continue when returning from a Supabase Magic Link email
  useEffect(() => {
    if (!loading && profile && isSupabaseAuth) {
      onSuccess(profile);
    }
  }, [loading, profile, isSupabaseAuth, onSuccess]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [resendIn]);

  const roles: { id: Role; label: string }[] = [
    { id: 'donor', label: 'Donor' },
    { id: 'volunteer', label: 'Volunteer' },
    { id: 'recipient', label: 'Recipient' },
    { id: 'hub', label: 'House Keeper' },
  ];

  const handleSendLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    clearAuthError();

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      await sendMagicLink(cleanEmail, selectedRole, language);
      setSentTo(cleanEmail);
      setResendIn(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send sign-in link. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-[#FFFBF4] via-[#FAF7F2] to-[#EFF5F0] dark:from-black dark:via-[#0D0B09] dark:to-[#121612] text-stone-900 dark:text-stone-100 px-4 sm:px-8 py-6">
      <header className="w-full flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-2xl bg-white/80 dark:bg-stone-950/70 border border-stone-200/80 dark:border-white/15 backdrop-blur-xl shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-stone-500" />
          <SaffronBrand size="sm" />
        </button>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${
            isSupabaseAuth
              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
          }`}
        >
          {isSupabaseAuth ? 'Live Magic Link' : 'Demo Mode Auth'}
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md rounded-3xl bg-white/85 dark:bg-stone-950/75 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-2xl p-6 sm:p-8 space-y-5">
          {loading && isSupabaseAuth ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-10 h-10 mx-auto rounded-full border-4 border-emerald-500/30 border-t-emerald-600 animate-spin" />
              <div className="text-sm font-bold text-stone-700 dark:text-stone-200">
                Completing sign-in…
              </div>
            </div>
          ) : !sentTo ? (
            <>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4" /> Email Magic Link
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight">Sign in to Saffron</h1>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  We&apos;ll email you a 1-tap sign-in link. No password needed.
                </p>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-2.5 text-xs font-semibold text-red-800 dark:text-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleSendLink} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {roles.map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => setSelectedRole(r.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                        selectedRole === r.id
                          ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent shadow-sm'
                          : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-white/5 dark:text-stone-200 dark:border-white/10'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-600" /> Email Address
                  </span>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full px-4 py-3.5 rounded-2xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{busy ? 'Sending link…' : 'Send Sign-In Link'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold tracking-tight">Check your email</h1>
                <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                  We sent a sign-in link to <strong className="text-stone-900 dark:text-stone-100">{sentTo}</strong>.
                  Open it on your phone or laptop to enter Saffron automatically.
                </p>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-2.5 text-xs font-semibold text-red-800 dark:text-red-200">
                  {error}
                </div>
              )}

              {!isSupabaseAuth && (
                <button
                  type="button"
                  onClick={() => {
                    const demoProfile = completeDemoSignIn(sentTo, selectedRole, language);
                    onSuccess(demoProfile);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-extrabold text-sm shadow-lg inline-flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Simulate Clicking Link (Demo)
                </button>
              )}

              <div className="flex items-center justify-between text-xs pt-2 border-t border-stone-200/70 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setSentTo(null);
                    setError(null);
                  }}
                  className="font-semibold text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-white"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={resendIn > 0 || busy}
                  onClick={() => handleSendLink()}
                  className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400 disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend link'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
