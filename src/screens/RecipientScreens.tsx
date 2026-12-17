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
  onReserveMeal: () => void;
  onSendThankYou: () => void;
  onReportIssue: (reason: string) => void;
  onNavigate: (s: ScreenId) => void;
}

export const RecipientScreens: React.FC<RecipientScreensProps> = ({
  screen,
  listing,
  accessibility,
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
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                activeFilter === f.key
                  ? 'bg-emerald-800 text-white border-emerald-900 dark:bg-emerald-700'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-amber-50 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {primaryMatchesFilter && (
            <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 flex flex-col justify-between gap-4 shadow-2xs">
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-base font-extrabold text-stone-900 dark:text-stone-50">
                    {getLocalizedTitle(listing.title, listing.titleSi, listing.titleTa)}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800 shrink-0">
                    {listing.portions} portions
                  </span>
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-300">
                  {listing.hubName} · {listing.hubDistanceKm} km · 8:30–{listing.hubOpenUntil}
                </div>
                <div className="text-xs font-bold text-amber-800 dark:text-amber-400">
                  {t.eatByLabel}: {listing.eatByLabel}
                </div>
              </div>

              <button
                onClick={() => {
                  onReserveMeal();
                  onNavigate('recipient_code');
                }}
                className={`w-full py-3 rounded-2xl font-extrabold text-xs transition ${
                  listing.reservedByRecipient
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {listing.reservedByRecipient ? `✓ ${t.reservedBadge} · PIN ${listing.recipientCode}` : t.reserveBtn}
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
              className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-base font-extrabold text-stone-900 dark:text-stone-50">
                    {getLocalizedTitle(item.title, item.titleSi, item.titleTa)}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 shrink-0">
                    {item.portions} portions
                  </span>
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-300">
                  {item.hubName} · {item.distanceKm} km · {item.windowLabel}
                </div>
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                  {item.eatByLabel}
                </div>
              </div>
              <button
                onClick={() => setSecondaryReserved(!secondaryReserved)}
                className={`w-full py-3 rounded-2xl font-bold text-xs transition ${
                  secondaryReserved
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-300 dark:border-emerald-700 p-6 text-center space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
            {t.yourPickupCode}
          </div>
          <div className="text-4xl font-extrabold tracking-[0.3em] text-stone-900 dark:text-emerald-100 pl-3 py-2">
            {listing.recipientCode}
          </div>
          <p className="text-xs font-semibold text-stone-700 dark:text-stone-300">
            {t.noIdNoForms}
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-extrabold text-stone-900 dark:text-stone-50">
              <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400" /> {listing.hubName}
            </div>
            <div className="text-xs text-stone-600 dark:text-stone-300">
              8:30 PM – {listing.hubOpenUntil} · {t.eatByLabel}: {listing.eatByLabel}
            </div>
          </div>

          <button
            onClick={onSendThankYou}
            className={`w-full py-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition ${
              listing.thankYouSent
                ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-700 dark:text-amber-200'
                : 'bg-white border-stone-300 hover:bg-amber-50 text-stone-800 dark:bg-stone-900 dark:border-stone-700 dark:text-stone-100'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                listing.thankYouSent ? 'text-rose-600 fill-rose-500' : 'text-stone-500'
              }`}
            />
            {listing.thankYouSent ? 'Thank-you sent!' : 'Send anonymous thank-you'}
          </button>

          <button
            onClick={() => onReportIssue('Food quality issue reported')}
            className="w-full py-2.5 rounded-2xl border border-red-200 dark:border-red-800 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Flag className="w-3.5 h-3.5" /> Report issue
          </button>
        </div>
      </div>
    );
  }

  // Feature Phone SMS
  return (
    <div className="max-w-md mx-auto space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-extrabold text-stone-900 dark:text-stone-50 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-amber-700 dark:text-amber-400" /> SMS Fallback
        </span>
        <div className="inline-flex rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-0.5 text-xs font-bold">
          <button
            onClick={() => setSmsLang('si')}
            className={`px-3 py-1 rounded-lg ${
              smsLang === 'si' ? 'bg-stone-900 text-white dark:bg-amber-600' : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            සිංහල
          </button>
          <button
            onClick={() => setSmsLang('ta')}
            className={`px-3 py-1 rounded-lg ${
              smsLang === 'ta' ? 'bg-stone-900 text-white dark:bg-amber-600' : 'text-stone-600 dark:text-stone-300'
            }`}
          >
            தமிழ்
          </button>
        </div>
      </div>

      <div className="rounded-[1.75rem] bg-stone-800 p-4 text-stone-100 shadow-inner space-y-3 border-2 border-stone-700">
        <div className="rounded-xl bg-[#EEF2EC] text-stone-900 p-4 space-y-2 text-xs leading-relaxed border border-stone-400">
          <div className="text-[11px] font-extrabold text-center text-emerald-900 border-b border-stone-300 pb-1">
            SAFFRON · 8:12 PM
          </div>
          {smsLang === 'si' ? (
            <>
              <p className="font-medium">
                අද රෑ 8.30–9.15 ට සේවන හෝල් එකේ නිර්මාංශ උණු බත් සහ කරි (කොටස් 6). වෙන් කර ගැනීමට 1 යවන්න.
              </p>
              {smsReplied && (
                <p className="font-bold text-emerald-900 pt-1 border-t border-dashed border-stone-400">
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
                <p className="font-bold text-emerald-900 pt-1 border-t border-dashed border-stone-400">
                  You &gt; 1 → குறியீடு: 4721
                </p>
              )}
            </>
          )}
        </div>
        <div className="flex justify-center">
          <button
            onClick={() => setSmsReplied(!smsReplied)}
            className="px-4 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {smsReplied ? 'Reset' : 'Reply "1"'}
          </button>
        </div>
      </div>
    </div>
  );
};
