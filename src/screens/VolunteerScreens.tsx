import React, { useState } from 'react';
import {
  AccessibilitySettings,
  MatchBreakdown,
  ScreenId,
  SurplusListing,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { CountdownRing } from '../components/CountdownRing';
import { Camera, CheckCircle2, Flag } from 'lucide-react';

interface VolunteerScreensProps {
  screen: 'volunteer_home' | 'volunteer_match' | 'volunteer_route' | 'volunteer_pickup';
  listing: SurplusListing;
  kasunMatch: MatchBreakdown;
  accessibility: AccessibilitySettings;
  onAcceptRescue: () => void;
  onReleaseRescue: () => void;
  onCompletePickup: () => void;
  onReportIssue: (reason: string) => void;
  onNavigate: (s: ScreenId) => void;
}

export const VolunteerScreens: React.FC<VolunteerScreensProps> = ({
  screen,
  listing,
  kasunMatch,
  accessibility,
  onAcceptRescue,
  onReleaseRescue,
  onCompletePickup,
  onReportIssue,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [checkedEatBy, setCheckedEatBy] = useState(true);
  const [checkedCovered, setCheckedCovered] = useState(true);
  const [proofPhotoDone, setProofPhotoDone] = useState(listing.proofPhotoTaken);

  if (screen === 'volunteer_match' || screen === 'volunteer_home') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Left: Visual Countdown */}
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 text-center shadow-2xs">
          <CountdownRing
            secondsLeft={listing.countdownSeconds}
            deadlineLabel={listing.handoverDeadline}
            subtitle={t.leftToHandOver}
            lowDataMode={accessibility.lowDataMode}
            highContrast={accessibility.highContrast}
            darkMode={accessibility.darkMode}
          />
          <div className="mt-3 text-sm font-extrabold text-stone-900 dark:text-stone-50">
            {listing.portions} portions · {listing.weightKg} kg · 14 min
          </div>
          <div className="text-xs font-bold text-amber-700 dark:text-amber-400 mt-1">
            {t.eatByLabel}: {listing.eatByLabel}
          </div>
        </div>

        {/* Right: Route + Why You + Accept/Not now */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-600 shrink-0 ring-4 ring-emerald-100 dark:ring-emerald-950" />
              <div>
                <div className="text-xs font-extrabold text-stone-900 dark:text-stone-50">
                  {listing.donorName}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {listing.donorDistanceKm} km · 4 min · ready 8:20 PM
                </div>
              </div>
            </div>

            <div className="ml-1.5 border-l-2 border-dashed border-stone-300 dark:border-stone-700 h-3" />

            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-amber-600 shrink-0 ring-4 ring-amber-100 dark:ring-amber-950" />
              <div>
                <div className="text-xs font-extrabold text-stone-900 dark:text-stone-50">
                  {listing.hubName}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {listing.hubDistanceKm} km · 3 min · open till {listing.hubOpenUntil}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200">
                {t.whyYouTitle}
              </span>
              <button
                onClick={() => onNavigate('match_inspector')}
                className="text-xs font-bold text-emerald-800 dark:text-emerald-300 underline"
              >
                {kasunMatch.totalScore}/100
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {kasunMatch.reasons.map((r) => (
                <span
                  key={r}
                  className="px-2.5 py-1 rounded-full bg-white/90 dark:bg-stone-900/80 text-[11px] font-semibold text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => {
                onAcceptRescue();
                onNavigate('volunteer_pickup');
              }}
              className="col-span-2 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm shadow-sm transition"
            >
              {t.acceptRescue}
            </button>
            <button
              onClick={() => onReleaseRescue()}
              className="py-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-100 font-bold text-xs transition"
            >
              {t.notNow}
            </button>
          </div>
          <p className="text-[11px] text-center text-stone-500 dark:text-stone-400">
            {t.notNowNote}
          </p>
        </div>
      </div>
    );
  }

  // Pickup & Handover flow (combines route + pickup passport cleanly)
  const canConfirmPickup = checkedEatBy && checkedCovered && proofPhotoDone;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 text-center space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Pickup &amp; Hub PIN
        </div>
        <div className="flex justify-center gap-2 py-1">
          {listing.pickupCode.split('').map((d, i) => (
            <span
              key={i}
              className="w-12 h-13 rounded-xl border-2 border-emerald-700 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-xl font-extrabold text-stone-900 dark:text-emerald-200"
            >
              {d}
            </span>
          ))}
        </div>
        <div className="text-xs font-semibold text-amber-800 dark:text-amber-400">
          {listing.donorName} → {listing.hubName} · Eat-by {listing.eatByLabel}
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
        <button
          onClick={() => setProofPhotoDone(true)}
          className={`w-full py-3.5 px-3 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 text-xs font-bold transition ${
            proofPhotoDone
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700'
              : 'border-amber-400 bg-amber-50/50 text-amber-900 hover:bg-amber-50 dark:bg-amber-950/30 dark:text-amber-200'
          }`}
        >
          <Camera className="w-4 h-4" />
          {proofPhotoDone ? '✓ Proof photo logged' : 'Take proof photo'}
        </button>

        <button
          onClick={() => setCheckedEatBy(!checkedEatBy)}
          className="w-full flex items-center gap-2.5 text-left text-xs font-semibold text-stone-800 dark:text-stone-200"
        >
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              checkedEatBy ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-300'
            }`}
          />
          Eat-by {listing.eatByLabel} checked
        </button>

        <button
          onClick={() => setCheckedCovered(!checkedCovered)}
          className="w-full flex items-center gap-2.5 text-left text-xs font-semibold text-stone-800 dark:text-stone-200"
        >
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              checkedCovered ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-300'
            }`}
          />
          Packed &amp; covered
        </button>

        <button
          disabled={!canConfirmPickup}
          onClick={() => {
            onCompletePickup();
            onNavigate('hub_incoming');
          }}
          className={`w-full py-3.5 rounded-2xl font-extrabold text-sm transition ${
            canConfirmPickup
              ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
              : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
          }`}
        >
          Picked Up → Go to Hub PIN
        </button>

        <button
          onClick={() => onReportIssue('Safety issue reported at pickup')}
          className="w-full py-2.5 rounded-xl border border-red-200 dark:border-red-800 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Flag className="w-3.5 h-3.5" /> Report issue
        </button>
      </div>
    </div>
  );
};
