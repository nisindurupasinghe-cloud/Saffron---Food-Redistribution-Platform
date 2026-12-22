import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SaffronBrand } from '../components/SaffronBrand';
import { useAuth } from '../context/AuthContext';
import { Language } from '../types';
import { DbProfile, DbUserRole } from '../types/database';

interface OnboardingPageProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBack: () => void;
  onComplete: (profile: DbProfile) => void;
}

const SAFETY_RULES = [
  'Cooked food must reach the hub within 2 hours of cooking (WHO Key 4).',
  'Always take a pickup proof photo and keep food covered.',
  'Release early if delayed — releasing keeps your streak safe.',
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  language,
  onChangeLanguage,
  onBack,
  onComplete,
}) => {
  const { profile, completeOnboarding } = useAuth();
  const role: DbUserRole = profile?.role ?? 'volunteer';

  const [name, setName] = useState(profile?.name ?? '');
  const [area, setArea] = useState(profile?.area ?? 'Moratuwa');
  const [bagCapacity, setBagCapacity] = useState(profile?.bag_capacity ?? 15);
  const [quizChecked, setQuizChecked] = useState<boolean[]>([false, false, false]);
  const [consent, setConsent] = useState(Boolean(profile?.consent_accepted_at));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isVolunteer = role === 'volunteer';
  const quizComplete = !isVolunteer || quizChecked.every(Boolean);
  const canSubmit = name.trim().length >= 2 && consent && quizComplete;

  const roleLabels: Record<DbUserRole, string> = {
    donor: 'Donor Kitchen',
    volunteer: 'Volunteer Rescuer',
    recipient: 'Community Table Guest',
    hub: 'House Keeper Hub',
    admin: 'Admin',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!canSubmit) {
      setError('Complete all required fields to continue.');
      return;
    }

    setBusy(true);
    try {
      const updated = await completeOnboarding({
        role,
        name,
        area,
        language,
        bagCapacity: isVolunteer ? bagCapacity : undefined,
        safetyLessonCompleted: isVolunteer ? true : undefined,
        consentAccepted: true,
      });
      onComplete(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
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

        <div className="inline-flex rounded-xl p-1 bg-white/80 dark:bg-stone-950/70 border border-stone-200/80 dark:border-white/15 backdrop-blur-xl">
          {(
            [
              { code: 'si', label: 'සිං' },
              { code: 'ta', label: 'தமி' },
              { code: 'en', label: 'EN' },
            ] as const
          ).map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => onChangeLanguage(l.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                language === l.code
                  ? 'bg-emerald-700 text-white'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-xl rounded-3xl bg-white/85 dark:bg-stone-950/75 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              <ShieldCheck className="w-4 h-4" /> {roleLabels[role]} Setup
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight">Quick Profile</h1>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-2.5 text-xs font-semibold text-red-800 dark:text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-bold text-stone-700 dark:text-stone-300">
                {role === 'donor' ? 'Kitchen / Bakery Name' : role === 'hub' ? 'Hub Name' : 'Your Name'}
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'donor' ? "Chamari's Bakery" : role === 'hub' ? 'Sevana Hall' : 'Kasun Fernando'}
                className="w-full px-4 py-3 rounded-2xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-bold text-stone-700 dark:text-stone-300">Area</span>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Moratuwa"
                className="w-full px-4 py-3 rounded-2xl border border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
          </div>

          {isVolunteer && (
            <>
              <div className="space-y-2">
                <span className="text-xs font-bold text-stone-700 dark:text-stone-300 block">
                  Bag capacity (portions)
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {[10, 20, 30].map((cap) => (
                    <button
                      type="button"
                      key={cap}
                      onClick={() => setBagCapacity(cap)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                        bagCapacity === cap
                          ? 'bg-emerald-700 text-white border-emerald-600'
                          : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-white/5 dark:text-stone-200 dark:border-white/10'
                      }`}
                    >
                      Up to {cap}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-stone-700 dark:text-stone-300 block">
                  Food Safety Check (unlocks Level 1)
                </span>
                {SAFETY_RULES.map((rule, idx) => (
                  <button
                    type="button"
                    key={rule}
                    onClick={() => {
                      const next = [...quizChecked];
                      next[idx] = !next[idx];
                      setQuizChecked(next);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left text-xs font-semibold flex items-start gap-2.5 transition ${
                      quizChecked[idx]
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200'
                        : 'bg-stone-50 border-stone-200 text-stone-700 dark:bg-white/5 dark:border-white/10 dark:text-stone-300'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        quizChecked[idx] ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
                      }`}
                    />
                    <span>{rule}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {role === 'hub' && (
            <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700 px-4 py-3 text-xs font-semibold text-amber-900 dark:text-amber-200">
              New hubs are reviewed by an admin before receiving live rescues.
            </div>
          )}

          <button
            type="button"
            onClick={() => setConsent((v) => !v)}
            className="w-full p-3.5 rounded-2xl border border-stone-200 dark:border-white/10 bg-stone-50/80 dark:bg-white/5 flex items-start gap-2.5 text-left text-xs font-medium text-stone-700 dark:text-stone-300"
          >
            <CheckCircle2
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                consent ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
              }`}
            />
            <span>
              I consent to minimal data collection for food safety and rescue coordination (aligned
              with Sri Lanka PDPA No. 9 of 2022). Inactive data can be deleted anytime.
            </span>
          </button>

          <button
            type="submit"
            disabled={!canSubmit || busy}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{busy ? 'Saving…' : 'Complete Setup'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
};
