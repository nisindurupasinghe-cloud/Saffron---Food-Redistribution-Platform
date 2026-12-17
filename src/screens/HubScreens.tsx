import React, { useState } from 'react';
import { AccessibilitySettings, ScreenId, SurplusListing } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { KeyRound, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface HubScreensProps {
  screen: 'hub_incoming' | 'hub_complete';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
  onConfirmHubHandover: () => void;
  onCompleteCollection: () => void;
  onReportIssue: (reason: string) => void;
  onNavigate: (s: ScreenId) => void;
}

export const HubScreens: React.FC<HubScreensProps> = ({
  screen,
  listing,
  accessibility,
  onConfirmHubHandover,
  onCompleteCollection,
  onReportIssue,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [digits, setDigits] = useState(listing.pickupCode.split(''));
  const [packedChecked, setPackedChecked] = useState(true);
  const [matchesChecked, setMatchesChecked] = useState(true);
  const [recipientCodeInput, setRecipientCodeInput] = useState('4721');
  const [recipientVerified, setRecipientVerified] = useState(false);

  const codeMatches = digits.join('') === listing.pickupCode;

  if (screen === 'hub_incoming') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-sm font-extrabold text-stone-800 dark:text-stone-100">
            {t.enterPinLabel}
          </div>

          <div className="flex justify-center gap-2.5 pt-1">
            {digits.map((d, i) => (
              <input
                key={i}
                maxLength={1}
                inputMode="numeric"
                value={d}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 1);
                  const next = [...digits];
                  next[i] = val;
                  setDigits(next);
                }}
                className="w-12 h-13 text-center text-xl font-extrabold rounded-xl border-2 border-emerald-700 dark:border-emerald-500 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            ))}
          </div>

          {codeMatches ? (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
              ✓ PIN verified
            </p>
          ) : (
            <p className="text-xs text-red-600 dark:text-red-400 font-semibold">
              PIN does not match {listing.pickupCode}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-4 space-y-1">
            <div className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
              Kasun F. · ~8:27 PM
            </div>
            <div className="text-xs text-stone-700 dark:text-stone-300">
              {listing.portions} portions · {listing.title} · Eat-by {listing.eatByLabel}
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <button
              onClick={() => setPackedChecked(!packedChecked)}
              className="w-full flex items-center gap-2.5 text-left text-xs font-bold text-stone-800 dark:text-stone-100"
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  packedChecked ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-300'
                }`}
              />
              {t.packedCovered}
            </button>
            <button
              onClick={() => setMatchesChecked(!matchesChecked)}
              className="w-full flex items-center gap-2.5 text-left text-xs font-bold text-stone-800 dark:text-stone-100"
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  matchesChecked ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-300'
                }`}
              />
              {t.matchesListing}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              disabled={!codeMatches || !packedChecked || !matchesChecked}
              onClick={() => {
                onConfirmHubHandover();
                onNavigate('hub_complete');
              }}
              className={`py-3.5 rounded-2xl font-extrabold text-xs transition ${
                codeMatches && packedChecked && matchesChecked
                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
              }`}
            >
              {t.confirmReceived}
            </button>
            <button
              onClick={() => onReportIssue('Packaging mismatch at hub')}
              className="py-3.5 rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-bold text-xs flex items-center justify-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {t.reportIssue}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      <div className="rounded-3xl bg-emerald-800 text-white p-5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
          <ShieldCheck className="w-4 h-4" /> Handover Verified
        </div>
        <h2 className="text-lg font-extrabold">{listing.hubName} Ready</h2>
        <p className="text-xs text-emerald-100">Donor &amp; Volunteer updated instantly.</p>
      </div>

      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
        <div className="text-xs font-extrabold text-stone-900 dark:text-stone-50">
          Guest Collection PIN
        </div>
        <div className="flex gap-2">
          <input
            value={recipientCodeInput}
            onChange={(e) => setRecipientCodeInput(e.target.value)}
            maxLength={4}
            className="flex-1 px-3 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-center font-extrabold tracking-widest text-base"
          />
          <button
            onClick={() => {
              const ok = recipientCodeInput === listing.recipientCode;
              setRecipientVerified(ok);
              if (ok) onCompleteCollection();
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
          >
            Verify
          </button>
        </div>

        {recipientVerified && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            PIN {listing.recipientCode} valid · 6 portions ready
          </div>
        )}
      </div>
    </div>
  );
};
