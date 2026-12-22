import React, { useState } from 'react';
import {
  AccessibilitySettings,
  DietaryTag,
  ScreenId,
  SurplusListing,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { SECONDARY_TABLE_ITEMS } from '../data/mockData';
import { MapPin, Heart, Flag, MessageSquare, Smartphone } from 'lucide-react';

interface RecipientScreensProps {
  screen: 'recipient_table' | 'recipient_code' | 'recipient_sms';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
  busy?: boolean;
  onReserveMeal: (portions?: number) => Promise<void>;
  onSendThankYou: () => Promise<void>;
  onReportIssue: (reason: string) => Promise<void>;
  onNavigate: (s: ScreenId) => void;
}

const glassCard =
  'rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-xl';

export const RecipientScreens: React.FC<RecipientScreensProps> = ({
  screen,
  listing,
  accessibility,
  busy = false,
  onReserveMeal,
  onSendThankYou,
  onReportIssue,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [activeFilter, setActiveFilter] = useState<'All' | DietaryTag | 'Near'>('All');
  const [secondaryReserved, setSecondaryReserved] = useState(false);
  const [smsLang, setSmsLang] = useState<'si' | 'ta'>('si');
  const [smsReplied, setSmsReplied] = useState(true);

  const getLocalizedTitle = (en: string, si: string, ta: string) => {
    if (accessibility.language === 'si') return si;
    if (accessibility.language === 'ta') return ta;
    return en;
  };

  if (screen === 'recipient_table') {
    const primaryMatchesFilter =
      activeFilter === 'All' ||
      activeFilter === 'Near' ||
      listing.dietary.includes(activeFilter);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2.5">
          {(
            [
              { key: 'All', label: 'All' },
              { key: 'Veg', label: t.filterVeg },
              { key: 'Halal', label: t.filterHalal },
              { key: 'Soft food', label: t.filterSoft },
              { key: 'Near', label: t.filterNear },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`px-5 py-2 rounded-full text-xs font-bold border transition backdrop-blur-md ${
                activeFilter === f.key
                  ? 'bg-emerald-700 text-white border-emerald-600 shadow-md'
                  : 'bg-white/80 text-stone-700 border-stone-200 hover:border-emerald-400 dark:bg-stone-950/60 dark:text-stone-200 dark:border-white/15'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {primaryMatchesFilter && (
            <div className={`${glassCard} p-6 sm:p-8 flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-transform`}>
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50">
                    {getLocalizedTitle(listing.title, listing.titleSi, listing.titleTa)}
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 border border-amber-500/30 dark:text-amber-300 shrink-0">
                    {listing.portions} portions
                  </span>
                </div>
                <div className="text-sm text-stone-600 dark:text-stone-300">
                  {listing.hubName} · {listing.hubDistanceKm} km · 8:30–{listing.hubOpenUntil}
                </div>
                <div className="inline-flex px-3 py-1 rounded-full bg-amber-500/10 text-xs font-bold text-amber-800 dark:text-amber-300">
                  {t.eatByLabel}: {listing.eatByLabel}
                </div>
              </div>

              <button
                disabled={busy}
                onClick={async () => {
                  try {
                    if (!listing.reservedByRecipient) {
                      await onReserveMeal(1);
                    }
                    onNavigate('recipient_code');
                  } catch {
                    // error toast shown by store
                  }
                }}
                className={`w-full py-4 rounded-2xl font-extrabold text-sm shadow-lg transition disabled:opacity-60 ${
                  listing.reservedByRecipient
                    ? 'bg-emerald-500/15 text-emerald-900 border border-emerald-500/40 dark:text-emerald-200'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white'
                }`}
              >
                {busy
                  ? 'Reserving…'
                  : listing.reservedByRecipient
                  ? `✓ ${t.reservedBadge} · PIN ${listing.recipientCode}`
                  : t.reserveBtn}
              </button>
            </div>
          )}

          {SECONDARY_TABLE_ITEMS.filter(
            (item) =>
              activeFilter === 'All' ||
              activeFilter === 'Near' ||
              item.dietary.includes(activeFilter)
          ).map((item) => (
            <div
              key={item.id}
              className={`${glassCard} p-6 sm:p-8 flex flex-col justify-between gap-6 hover:-translate-y-0.5 transition-transform`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50">
                    {getLocalizedTitle(item.title, item.titleSi, item.titleTa)}
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-200 shrink-0">
                    {item.portions} portions
                  </span>
                </div>
                <div className="text-sm text-stone-600 dark:text-stone-300">
                  {item.hubName} · {item.distanceKm} km · {item.windowLabel}
                </div>
                <div className="inline-flex px-3 py-1 rounded-full bg-emerald-500/10 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {item.eatByLabel}
                </div>
              </div>
              <button
                onClick={() => setSecondaryReserved(!secondaryReserved)}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-lg transition ${
                  secondaryReserved
                    ? 'bg-emerald-500/15 text-emerald-900 border border-emerald-500/40 dark:text-emerald-200'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white'
                }`}
              >
                {secondaryReserved ? `✓ ${t.reservedBadge}` : t.reserveBtn}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (screen === 'recipient_code') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-3xl bg-emerald-50/90 dark:bg-emerald-950/40 backdrop-blur-xl border-2 border-emerald-400/80 dark:border-emerald-500/50 p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-3 shadow-xl">
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-900 dark:text-emerald-300">
            {t.yourPickupCode}
          </div>
          <div className="text-6xl sm:text-7xl font-extrabold tracking-[0.28em] text-stone-900 dark:text-emerald-100 pl-4 py-2">
            {listing.recipientCode}
          </div>
          <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">
            {t.noIdNoForms}
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center gap-4">
          <div className={`${glassCard} p-6 sm:p-7 space-y-2.5`}>
            <div className="flex items-center gap-2 text-lg font-extrabold text-stone-900 dark:text-stone-50">
              <MapPin className="w-5 h-5 text-amber-600 dark:text-amber-400" /> {listing.hubName}
            </div>
            <div className="text-sm text-stone-600 dark:text-stone-300">
              8:30 PM – {listing.hubOpenUntil} · {t.eatByLabel}: {listing.eatByLabel}
            </div>
          </div>

          <button
            disabled={busy}
            onClick={() => onSendThankYou().catch(() => {})}
            className={`w-full py-4 rounded-2xl border backdrop-blur-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-60 ${
              listing.thankYouSent
                ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-200'
                : 'bg-white/80 border-stone-300 hover:bg-amber-50 text-stone-800 dark:bg-stone-950/65 dark:border-white/15 dark:text-stone-100'
            }`}
          >
            <Heart
              className={`w-5 h-5 ${
                listing.thankYouSent ? 'text-rose-500 fill-rose-500' : 'text-stone-500'
              }`}
            />
            {listing.thankYouSent ? 'Thank-you sent!' : 'Send anonymous thank-you'}
          </button>

          <button
            disabled={busy}
            onClick={() => onReportIssue('Food quality issue reported').catch(() => {})}
            className="w-full py-3.5 rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50/75 dark:bg-red-950/35 text-red-900 dark:text-red-300 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Flag className="w-4 h-4" /> Report issue
          </button>
        </div>
      </div>
    );
  }

  // Feature Phone SMS
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-6 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300">
          <Smartphone className="w-4 h-4" /> SMS Fallback
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-50">
          Works on any phone without data
        </h2>
        <div className="inline-flex rounded-2xl border border-stone-200 dark:border-white/15 bg-white/80 dark:bg-stone-950/70 p-1 text-xs font-bold">
          <button
            onClick={() => setSmsLang('si')}
            className={`px-4 py-2 rounded-xl transition ${
              smsLang === 'si' ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            සිංහල
          </button>
          <button
            onClick={() => setSmsLang('ta')}
            className={`px-4 py-2 rounded-xl transition ${
              smsLang === 'ta' ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950' : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            தமிழ்
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 flex justify-center">
        <div className="w-full max-w-sm rounded-[2rem] bg-stone-900 p-5 text-stone-100 shadow-2xl space-y-4 border-2 border-stone-700">
          <div className="w-14 h-1.5 rounded-full bg-stone-700 mx-auto" />
          <div className="rounded-2xl bg-[#EEF2EC] text-stone-900 p-5 space-y-3 text-sm leading-relaxed border border-stone-400">
            <div className="text-xs font-extrabold text-center text-emerald-900 border-b border-stone-300 pb-1.5">
              SAFFRON · 8:12 PM
            </div>
            {smsLang === 'si' ? (
              <>
                <p className="font-medium">
                  අද රෑ 8.30–9.15 ට සේවන හෝල් එකේ නිර්මාංශ උණු බත් සහ කරි (කොටස් 6). වෙන් කර ගැනීමට 1 යවන්න.
                </p>
                {smsReplied && (
                  <p className="font-bold text-emerald-900 pt-2 border-t border-dashed border-stone-400">
                    You &gt; 1 → කේතය: 4721
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="font-medium">
                  இன்று இரவு 8.30–9.15 மணிக்கு சேவனா மண்டபத்தில் சைவ சோறு &amp; கறி (6 உணவுகள்). 1 என அனுப்பவும்.
                </p>
                {smsReplied && (
                  <p className="font-bold text-emerald-900 pt-2 border-t border-dashed border-stone-400">
                    You &gt; 1 → குறியீடு: 4721
                  </p>
                )}
              </>
            )}
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => setSmsReplied(!smsReplied)}
              className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <MessageSquare className="w-4 h-4" />
              {smsReplied ? 'Reset' : 'Reply "1"'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
