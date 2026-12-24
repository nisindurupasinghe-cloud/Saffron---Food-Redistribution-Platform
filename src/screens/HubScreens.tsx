import React, { useRef, useState } from 'react';
import { AccessibilitySettings, ScreenId, SurplusListing } from '../types';
import { APP_ENV } from '../config/env';
import { formatSupabaseError } from '../lib/supabaseClient';
import { TRANSLATIONS } from '../data/i18n';
import { KeyRound, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface HubScreensProps {
  screen: 'hub_incoming' | 'hub_complete';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
  busy?: boolean;
  onConfirmHubHandover: (pin: string, packed: boolean, matches: boolean) => Promise<void>;
  onCompleteCollection: (pin: string) => Promise<void>;
  onReportIssue: (reason: string) => Promise<void>;
  onNavigate: (s: ScreenId) => void;
}

const glassCard =
  'rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-xl';

export const HubScreens: React.FC<HubScreensProps> = ({
  screen,
  listing,
  accessibility,
  busy = false,
  onConfirmHubHandover,
  onCompleteCollection,
  onReportIssue,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const isLive = APP_ENV.isProduction && !listing.id.startsWith('RES-');
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [packedChecked, setPackedChecked] = useState(true);
  const [matchesChecked, setMatchesChecked] = useState(true);
  const [handoverError, setHandoverError] = useState<string | null>(null);
  const [recipientCodeInput, setRecipientCodeInput] = useState('');
  const [recipientVerified, setRecipientVerified] = useState(false);
  const [recipientError, setRecipientError] = useState<string | null>(null);

  const enteredPin = digits.join('');
  const hasAllFourDigits = enteredPin.length === 4;
  const codeReady = isLive ? hasAllFourDigits : enteredPin === listing.pickupCode;

  if (screen === 'hub_incoming') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className={`${glassCard} lg:col-span-6 p-8 flex flex-col items-center justify-center text-center space-y-5`}>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <KeyRound className="w-7 h-7 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-50">
            {t.enterPinLabel}
          </div>

          <div className="flex justify-center gap-3 pt-1">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                maxLength={1}
                inputMode="numeric"
                placeholder="•"
                aria-label={`Handover PIN digit ${i + 1}`}
                value={d}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 1);
                  const next = [...digits];
                  next[i] = val;
                  setDigits(next);
                  setHandoverError(null);
                  if (val && i < 3) {
                    inputRefs.current[i + 1]?.focus();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !digits[i] && i > 0) {
                    inputRefs.current[i - 1]?.focus();
                  }
                }}
                className="w-16 h-20 text-center text-3xl font-extrabold rounded-2xl border-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            ))}
          </div>

          {handoverError ? (
            <p className="text-sm text-red-600 dark:text-red-400 font-bold">{handoverError}</p>
          ) : hasAllFourDigits ? (
            codeReady ? (
              <p className="text-sm text-emerald-700 dark:text-emerald-400 font-bold">
                {isLive ? 'Ready to verify with server' : '✓ PIN matches'}
              </p>
            ) : (
              <p className="text-sm text-red-600 dark:text-red-400 font-bold">
                Incorrect handover PIN. Ask the volunteer to check again.
              </p>
            )
          ) : (
            <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">
              Ask the volunteer for the 4-digit handover PIN.
              {!isLive ? ` (Demo PIN: ${listing.pickupCode})` : ''}
            </p>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div className="rounded-3xl bg-amber-50/90 dark:bg-amber-950/40 backdrop-blur-xl border border-amber-300/80 dark:border-amber-500/40 p-6 sm:p-7 space-y-1.5 shadow-xl">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Incoming
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50">
              {listing.hubName} Handover
            </div>
            <div className="text-sm text-stone-700 dark:text-stone-300">
              {listing.portions} portions · {listing.title} · Eat-by {listing.eatByLabel}
            </div>
          </div>

          <div className={`${glassCard} p-6 space-y-3`}>
            <button
              onClick={() => setPackedChecked(!packedChecked)}
              className="w-full p-4 rounded-2xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center gap-3 text-left text-sm font-bold text-stone-800 dark:text-stone-100"
            >
              <CheckCircle2
                className={`w-5 h-5 ${
                  packedChecked ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
                }`}
              />
              {t.packedCovered}
            </button>
            <button
              onClick={() => setMatchesChecked(!matchesChecked)}
              className="w-full p-4 rounded-2xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 flex items-center gap-3 text-left text-sm font-bold text-stone-800 dark:text-stone-100"
            >
              <CheckCircle2
                className={`w-5 h-5 ${
                  matchesChecked ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
                }`}
              />
              {t.matchesListing}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              disabled={!codeReady || !packedChecked || !matchesChecked || busy}
              onClick={async () => {
                setHandoverError(null);
                try {
                  await onConfirmHubHandover(enteredPin, packedChecked, matchesChecked);
                  onNavigate('hub_complete');
                } catch (err) {
                  setHandoverError(
                    formatSupabaseError(err, 'Invalid handover PIN. Try again.')
                  );
                }
              }}
              className={`py-4 rounded-2xl font-extrabold text-sm shadow-xl transition hover:-translate-y-0.5 ${
                codeReady && packedChecked && matchesChecked && !busy
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white'
                  : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
              }`}
            >
              {busy ? 'Verifying…' : t.confirmReceived}
            </button>
            <button
              disabled={busy}
              onClick={() => onReportIssue('Packaging mismatch at hub').catch(() => {})}
              className="py-4 rounded-2xl border border-red-300 dark:border-red-500/35 bg-red-50/80 dark:bg-red-950/35 text-red-900 dark:text-red-300 font-bold text-sm flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <AlertTriangle className="w-4 h-4" />
              {t.reportIssue}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-900 text-white p-8 sm:p-10 flex flex-col justify-center space-y-2.5 shadow-2xl">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-200">
          <ShieldCheck className="w-5 h-5" /> Handover Verified
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold">{listing.hubName} Ready</h2>
        <p className="text-sm text-emerald-100/90">Donor &amp; Volunteer updated instantly.</p>
      </div>

      <div className={`${glassCard} lg:col-span-6 p-8 flex flex-col justify-center space-y-4`}>
        <div className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
          Guest Collection PIN
        </div>
        <div className="flex gap-3">
          <input
            value={recipientCodeInput}
            onChange={(e) => {
              setRecipientCodeInput(e.target.value.replace(/\D/g, '').slice(0, 4));
              setRecipientError(null);
              setRecipientVerified(false);
            }}
            inputMode="numeric"
            placeholder="0000"
            maxLength={4}
            className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-stone-300 dark:border-white/15 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 text-center font-extrabold tracking-[0.35em] text-2xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            disabled={busy || recipientCodeInput.length !== 4}
            onClick={async () => {
              setRecipientError(null);
              if (!isLive && recipientCodeInput !== listing.recipientCode) {
                setRecipientVerified(false);
                setRecipientError('Invalid guest PIN. Please check with the guest.');
                return;
              }
              try {
                await onCompleteCollection(recipientCodeInput);
                setRecipientVerified(true);
              } catch (err) {
                setRecipientVerified(false);
                setRecipientError(
                  formatSupabaseError(err, 'Invalid guest PIN. Please try again.')
                );
              }
            }}
            className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-sm font-extrabold shadow-lg disabled:opacity-60"
          >
            {busy ? 'Checking…' : 'Verify'}
          </button>
        </div>

        {!isLive && !recipientVerified && (
          <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">
            Demo guest PIN: {listing.recipientCode}
          </p>
        )}

        {recipientError && (
          <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3.5 text-sm font-bold text-red-700 dark:text-red-300">
            {recipientError}
          </div>
        )}

        {recipientVerified && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/35 p-4 text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            PIN {recipientCodeInput} verified · Ready for pickup
          </div>
        )}
      </div>
    </div>
  );
};
