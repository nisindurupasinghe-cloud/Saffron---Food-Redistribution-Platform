import React, { useState } from 'react';
import { AccessibilitySettings, DietaryTag, ScreenId, SurplusListing } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { PHOTO_PRESETS, ScriptedPhotoPreset } from '../data/mockData';
import { evaluateFoodSafety } from '../engines/safetyRules';
import { CountdownRing } from '../components/CountdownRing';
import { CheckCircle2, ShieldAlert, MapPin, Heart } from 'lucide-react';

interface DonorScreensProps {
  screen: 'donor_home' | 'donor_post' | 'donor_tracker' | 'donor_impact';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
  onPublishListing: (updated: Partial<SurplusListing>) => void;
  onNavigate: (s: ScreenId) => void;
}

export const DonorScreens: React.FC<DonorScreensProps> = ({
  screen,
  listing,
  accessibility,
  onPublishListing,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];

  const [selectedPreset, setSelectedPreset] = useState<ScriptedPhotoPreset>(PHOTO_PRESETS[0]);
  const [portions, setPortions] = useState(12);
  const [dietary, setDietary] = useState<DietaryTag[]>(['Veg', 'Halal', 'Soft food']);
  const [coveredHot, setCoveredHot] = useState(true);
  const [pickupSlot, setPickupSlot] = useState<'8:15 – 9:00 PM' | '8:30 – 9:15 PM'>('8:15 – 9:00 PM');

  const safety = evaluateFoodSafety(selectedPreset.category, selectedPreset.preparedAt, coveredHot);

  const applyPreset = (preset: ScriptedPhotoPreset) => {
    setSelectedPreset(preset);
    setPortions(preset.portions);
    setDietary(preset.dietary);
  };

  const toggleDietary = (tag: DietaryTag) => {
    setDietary((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  if (screen === 'donor_post' || screen === 'donor_home') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Left: Photo + Chips */}
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-stone-900 dark:text-stone-50">
              {t.postSurplusTitle}
            </h2>
            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
              {listing.donorName}
            </span>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-emerald-400 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 py-4 px-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-2xl shrink-0">
              {selectedPreset.emoji}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-stone-900 dark:text-stone-50 truncate">
                {selectedPreset.title}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium truncate">
                {selectedPreset.aiConfidence}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {PHOTO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className={`px-2.5 py-2 rounded-xl text-xs font-semibold border text-left truncate transition ${
                  selectedPreset.id === preset.id
                    ? 'bg-stone-900 text-white border-stone-900 dark:bg-amber-600 dark:border-amber-500'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-amber-50 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
                }`}
              >
                {preset.emoji} {preset.label}
              </button>
            ))}
          </div>

          {/* Portions & Dietary Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700 px-3 py-1 text-xs font-bold gap-2.5">
              <button
                onClick={() => setPortions((p) => Math.max(2, p - 2))}
                className="w-4 h-4 rounded-full bg-white dark:bg-stone-800 leading-none"
              >
                -
              </button>
              <span>{portions} portions</span>
              <button
                onClick={() => setPortions((p) => Math.min(40, p + 2))}
                className="w-4 h-4 rounded-full bg-white dark:bg-stone-800 leading-none"
              >
                +
              </button>
            </div>
            {(['Veg', 'Halal', 'Soft food'] as DietaryTag[]).map((tag) => {
              const active = dietary.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleDietary(tag)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700'
                      : 'bg-stone-50 text-stone-500 border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Eat-by Safety Rule + Pickup Window + Post CTA */}
        <div className="space-y-4">
          {!safety.accepted ? (
            <div className="rounded-3xl bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-red-900 dark:text-red-300">
                <ShieldAlert className="w-4 h-4" /> Not accepted
              </div>
              <p className="text-xs text-red-800 dark:text-red-200">{safety.guidance}</p>
            </div>
          ) : (
            <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-amber-950 dark:text-amber-200">
                  {t.eatByLabel}: {safety.eatByTime}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950 dark:bg-amber-900 dark:text-amber-200">
                  Safe rule
                </span>
              </div>
              <div className="text-xs text-amber-900 dark:text-amber-300">
                {safety.eatByRuleLabel}
              </div>
              <button
                onClick={() => setCoveredHot(!coveredHot)}
                className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-stone-100 pt-1"
              >
                <CheckCircle2
                  className={`w-4 h-4 ${
                    coveredHot ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400'
                  }`}
                />
                {t.keptCoveredLabel}
              </button>
            </div>
          )}

          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <div className="text-xs font-bold text-stone-600 dark:text-stone-300">
              {t.pickupWindowLabel} {safety.handoverDeadline})
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['8:15 – 9:00 PM', '8:30 – 9:15 PM'] as const).map((slot) => (
                <button
                  key={slot}
                  onClick={() => setPickupSlot(slot)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    pickupSlot === slot
                      ? 'bg-emerald-800 text-white border-emerald-900 dark:bg-emerald-700'
                      : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={!safety.accepted}
            onClick={() => {
              onPublishListing({
                title: selectedPreset.title,
                titleSi: selectedPreset.titleSi,
                titleTa: selectedPreset.titleTa,
                category: selectedPreset.category,
                portions,
                weightKg: Number((portions * 0.5).toFixed(1)),
                dietary,
                cookedOrPreparedAt: selectedPreset.preparedAt,
                eatByLabel: safety.eatByTime,
                eatByRuleText: safety.eatByRuleLabel,
                handoverDeadline: safety.handoverDeadline,
                pickupWindowStart: pickupSlot.split(' – ')[0],
                donorChecklistOk: coveredHot,
                stage: 'posted',
                countdownSeconds: 47 * 60 + 12,
              });
              onNavigate('donor_tracker');
            }}
            className={`w-full py-4 rounded-2xl font-extrabold text-sm shadow-sm transition ${
              safety.accepted
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
            }`}
          >
            {t.postOneTap}
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'donor_tracker') {
    const stageText: Record<string, string> = {
      posted: 'Matching nearby volunteers…',
      matched: 'Kasun arriving ~8:20 PM (4 min)',
      picked_up: 'Picked up · Heading to Sevana Hall',
      at_hub: 'Confirmed at Sevana Hall',
      completed: 'Safely collected by community',
      flagged: 'Paused for safety review',
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 text-center shadow-2xs">
          <CountdownRing
            secondsLeft={listing.countdownSeconds}
            deadlineLabel={listing.handoverDeadline}
            subtitle={t.leftToHandOver}
            lowDataMode={accessibility.lowDataMode}
            highContrast={accessibility.highContrast}
            darkMode={accessibility.darkMode}
          />
          <div className="mt-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {stageText[listing.stage] || stageText.posted}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                Handover PIN
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">
                Show to Kasun at pickup
              </div>
            </div>
            <div className="flex gap-1.5">
              {listing.pickupCode.split('').map((d, i) => (
                <span
                  key={i}
                  className="w-10 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 flex items-center justify-center font-extrabold text-lg text-stone-900 dark:text-amber-200"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 flex items-center gap-3 text-xs text-stone-600 dark:text-stone-300">
            <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Fallback hub: <strong className="text-stone-900 dark:text-stone-100">{listing.hubName}</strong> (0.9 km)
            </span>
          </div>

          {listing.thankYouSent && (
            <div className="rounded-3xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-4 flex items-center gap-2.5 text-xs font-semibold text-amber-950 dark:text-amber-200">
              <Heart className="w-4 h-4 text-rose-600 fill-rose-500 shrink-0" />
              &ldquo;Thank you for the warm meal tonight!&rdquo;
            </div>
          )}
        </div>
      </div>
    );
  }

  // Donor Impact
  return (
    <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
          {listing.donorName}
        </h2>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
          0 Safety Flags
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4">
          <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">186</div>
          <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
            Meals saved
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4">
          <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">93 kg</div>
          <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
            Food saved
          </div>
        </div>
        <div className="rounded-2xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 p-4">
          <div className="text-2xl font-extrabold text-stone-900 dark:text-stone-50">~230</div>
          <div className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">
            kg CO₂e est.
          </div>
        </div>
      </div>
    </div>
  );
};
