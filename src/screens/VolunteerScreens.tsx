import React, { useState } from 'react';
import {
  AccessibilitySettings,
  MatchBreakdown,
  ScreenId,
  SurplusListing,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { CountdownRing } from '../components/CountdownRing';
import { CameraCaptureButton } from '../components/CameraCaptureButton';
import { RouteMap } from '../components/RouteMap';
import { CheckCircle2, Flag, ArrowRight } from 'lucide-react';

interface VolunteerScreensProps {
  screen: 'volunteer_home' | 'volunteer_match' | 'volunteer_route' | 'volunteer_pickup';
  listing: SurplusListing;
  kasunMatch: MatchBreakdown;
  accessibility: AccessibilitySettings;
  busy?: boolean;
  onAcceptRescue: () => Promise<void>;
  onReleaseRescue: () => Promise<void>;
  onCompletePickup: (proofPhotoFile?: File | null, proofPreviewUrl?: string | null) => Promise<void>;
  onReportIssue: (reason: string) => Promise<void>;
  onError?: (msg: string) => void;
  onNavigate: (s: ScreenId) => void;
}

const glassCard =
  'rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-xl';

export const VolunteerScreens: React.FC<VolunteerScreensProps> = ({
  screen,
  listing,
  kasunMatch,
  accessibility,
  busy = false,
  onAcceptRescue,
  onReleaseRescue,
  onCompletePickup,
  onReportIssue,
  onError,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [checkedEatBy, setCheckedEatBy] = useState(true);
  const [checkedCovered, setCheckedCovered] = useState(true);
  const [proofPhotoFile, setProofPhotoFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(listing.proofPhotoUrl ?? null);
  const proofPhotoDone = Boolean(proofPreviewUrl || listing.proofPhotoTaken);

  if (screen === 'volunteer_match' || screen === 'volunteer_home') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Hero Countdown */}
        <div className={`${glassCard} lg:col-span-6 p-8 flex flex-col items-center justify-center text-center`}>
          <CountdownRing
            secondsLeft={listing.countdownSeconds}
            deadlineLabel={listing.handoverDeadline}
            subtitle={t.leftToHandOver}
            lowDataMode={accessibility.lowDataMode}
            highContrast={accessibility.highContrast}
            darkMode={accessibility.darkMode}
          />
          <div className="mt-4 text-lg font-extrabold text-stone-900 dark:text-stone-50">
            {listing.portions} portions · {listing.weightKg} kg · 14 min
          </div>
          <div className="mt-1.5 px-4 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300">
            {t.eatByLabel}: {listing.eatByLabel}
          </div>
        </div>

        {/* Right: Route Map + Why You + CTA */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div className={`${glassCard} p-5 sm:p-6 space-y-4`}>
            <RouteMap
              donorName={listing.donorName}
              hubName={listing.hubName}
              donorDistanceKm={listing.donorDistanceKm}
              hubDistanceKm={listing.hubDistanceKm}
              lowDataMode={accessibility.lowDataMode}
              darkMode={accessibility.darkMode && !accessibility.highContrast}
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3">
                <div className="font-extrabold text-stone-900 dark:text-stone-50 truncate">
                  {listing.donorName}
                </div>
                <div className="text-stone-500 dark:text-stone-400">
                  {listing.donorDistanceKm} km · 4 min
                </div>
              </div>
              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3">
                <div className="font-extrabold text-stone-900 dark:text-stone-50 truncate">
                  {listing.hubName}
                </div>
                <div className="text-stone-500 dark:text-stone-400">
                  {listing.hubDistanceKm} km · till {listing.hubOpenUntil}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-emerald-50/85 dark:bg-emerald-950/40 backdrop-blur-xl border border-emerald-300/80 dark:border-emerald-500/35 p-6 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                {t.whyYouTitle}
              </span>
              <button
                onClick={() => onNavigate('match_inspector')}
                className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/25 transition"
              >
                {kasunMatch.totalScore}/100
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {kasunMatch.reasons.map((r) => (
                <span
                  key={r}
                  className="px-3 py-1.5 rounded-full bg-white/90 dark:bg-stone-950/60 text-xs font-semibold text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/25"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-3">
              <button
                disabled={busy}
                onClick={async () => {
                  try {
                    await onAcceptRescue();
                    onNavigate('volunteer_pickup');
                  } catch {
                    // error toast already displayed by store
                  }
                }}
                className="col-span-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                <span>{busy ? 'Claiming…' : t.acceptRescue}</span>
                {!busy && <ArrowRight className="w-5 h-5" />}
              </button>
              <button
                disabled={busy}
                onClick={() => onReleaseRescue().catch(() => {})}
                className="py-4 rounded-2xl bg-white/80 dark:bg-white/5 border border-stone-300 dark:border-white/15 hover:bg-stone-100 dark:hover:bg-white/10 text-stone-800 dark:text-stone-100 font-bold text-sm transition disabled:opacity-60"
              >
                {t.notNow}
              </button>
            </div>
            <p className="text-xs text-center text-stone-500 dark:text-stone-400">
              {t.notNowNote}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Pickup & Handover flow
  const canConfirmPickup = checkedEatBy && checkedCovered && proofPhotoDone;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className={`${glassCard} lg:col-span-6 p-8 flex flex-col items-center justify-center text-center space-y-5`}>
        <div className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
          Pickup &amp; Hub PIN
        </div>
        <div className="flex justify-center gap-3">
          {listing.pickupCode.split('').map((d, i) => (
            <span
              key={i}
              className="w-16 h-20 rounded-2xl border-2 border-emerald-600 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center text-3xl font-extrabold text-stone-900 dark:text-emerald-200 shadow-md"
            >
              {d}
            </span>
          ))}
        </div>
        <div className="text-sm font-semibold text-stone-600 dark:text-stone-300">
          {listing.donorName} → {listing.hubName}
        </div>
        <div className="px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300">
          {t.eatByLabel}: {listing.eatByLabel}
        </div>
      </div>

      <div className={`${glassCard} lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5`}>
        <CameraCaptureButton
          label="Take pickup proof photo"
          variant="compact"
          previewUrl={proofPreviewUrl}
          onSelectFile={(file, url) => {
            setProofPhotoFile(file);
            setProofPreviewUrl(url);
          }}
          onClear={() => {
            setProofPhotoFile(null);
            setProofPreviewUrl(null);
          }}
          onError={onError}
        />

        <div className="space-y-3">
          <button
            onClick={() => setCheckedEatBy(!checkedEatBy)}
            className="w-full p-4 rounded-2xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center gap-3 text-left text-sm font-bold text-stone-800 dark:text-stone-100"
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
                checkedEatBy ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
              }`}
            />
            Eat-by {listing.eatByLabel} checked
          </button>

          <button
            onClick={() => setCheckedCovered(!checkedCovered)}
            className="w-full p-4 rounded-2xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center gap-3 text-left text-sm font-bold text-stone-800 dark:text-stone-100"
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
                checkedCovered ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
              }`}
            />
            Packed &amp; covered
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            disabled={!canConfirmPickup || busy}
            onClick={async () => {
              try {
                await onCompletePickup(proofPhotoFile, proofPreviewUrl);
                onNavigate('hub_incoming');
              } catch {
                // error toast already displayed by store
              }
            }}
            className={`w-full py-4 rounded-2xl font-extrabold text-base shadow-xl transition hover:-translate-y-0.5 ${
              canConfirmPickup && !busy
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white'
                : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
            }`}
          >
            {busy ? 'Uploading…' : 'Picked Up → Go to Hub PIN'}
          </button>

          <button
            disabled={busy}
            onClick={() => onReportIssue('Safety issue reported at pickup').catch(() => {})}
            className="w-full py-3 rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50/70 dark:bg-red-950/35 text-red-900 dark:text-red-300 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Flag className="w-4 h-4" /> Report issue
          </button>
        </div>
      </div>
    </div>
  );
};
