import React, { useState } from 'react';
import { AccessibilitySettings, DietaryTag, ScreenId, SurplusListing } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { PHOTO_PRESETS, ScriptedPhotoPreset } from '../data/mockData';
import { evaluateFoodSafety } from '../engines/safetyRules';
import { CountdownRing } from '../components/CountdownRing';
import { CameraCaptureButton } from '../components/CameraCaptureButton';
import { RouteMap } from '../components/RouteMap';
import { useImpactMetrics } from '../hooks/useImpactMetrics';
import { CheckCircle2, ShieldAlert, MapPin, Heart, ArrowRight } from 'lucide-react';
import { PublishListingInput } from '../hooks/useRescueStore';

interface DonorScreensProps {
  screen: 'donor_home' | 'donor_post' | 'donor_tracker' | 'donor_impact';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
  busy?: boolean;
  onPublishListing: (input: PublishListingInput) => Promise<void>;
  onError?: (msg: string) => void;
  onNavigate: (s: ScreenId) => void;
}

const glassCard =
  'rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-xl';

export const DonorScreens: React.FC<DonorScreensProps> = ({
  screen,
  listing,
  accessibility,
  busy = false,
  onPublishListing,
  onError,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const impact = useImpactMetrics(listing.stage);

  const [selectedPreset, setSelectedPreset] = useState<ScriptedPhotoPreset>(PHOTO_PRESETS[0]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Photo + AI Chips */}
        <div className={`${glassCard} lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6`}>
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50">
                {t.postSurplusTitle}
              </h2>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                {listing.donorName}
              </span>
            </div>

            <CameraCaptureButton
              label="Take or upload food photo"
              previewUrl={photoPreviewUrl}
              onSelectFile={(file, url) => {
                setPhotoFile(file);
                setPhotoPreviewUrl(url);
              }}
              onClear={() => {
                setPhotoFile(null);
                setPhotoPreviewUrl(null);
              }}
              onError={onError}
            />

            <div className="rounded-2xl border-2 border-dashed border-emerald-400/80 dark:border-emerald-500/50 bg-emerald-50/50 dark:bg-emerald-950/25 p-5 sm:p-6 flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-white/10 flex items-center justify-center text-4xl shrink-0 shadow-md">
                {selectedPreset.emoji}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-50 truncate">
                  {selectedPreset.title}
                </div>
                <div className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 font-semibold truncate">
                  {selectedPreset.aiConfidence}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PHOTO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-3 rounded-2xl text-xs font-bold border text-center transition hover:-translate-y-0.5 ${
                    selectedPreset.id === preset.id
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent shadow-md'
                      : 'bg-white/70 text-stone-700 border-stone-200 hover:border-amber-400 dark:bg-white/5 dark:text-stone-200 dark:border-white/10 dark:hover:border-amber-400/50'
                  }`}
                >
                  <div className="text-2xl mb-1">{preset.emoji}</div>
                  <div className="truncate">{preset.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-200/70 dark:border-white/10">
            <div className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/30 px-3.5 py-1.5 text-sm font-bold gap-3">
              <button
                onClick={() => setPortions((p) => Math.max(2, p - 2))}
                className="w-6 h-6 rounded-full bg-white dark:bg-stone-900 leading-none shadow-xs"
              >
                -
              </button>
              <span>{portions} portions</span>
              <button
                onClick={() => setPortions((p) => Math.min(40, p + 2))}
                className="w-6 h-6 rounded-full bg-white dark:bg-stone-900 leading-none shadow-xs"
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                    active
                      ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40'
                      : 'bg-stone-50 text-stone-500 border-stone-200 dark:bg-white/5 dark:text-stone-400 dark:border-white/10'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Eat-by Safety Rule + Window + Post CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          {!safety.accepted ? (
            <div className="rounded-3xl bg-red-50/90 dark:bg-red-950/45 backdrop-blur-xl border-2 border-red-300 dark:border-red-700 p-6 sm:p-7 space-y-2 shadow-xl">
              <div className="flex items-center gap-2 text-lg font-extrabold text-red-900 dark:text-red-300">
                <ShieldAlert className="w-5 h-5" /> Not accepted
              </div>
              <p className="text-sm text-red-800 dark:text-red-200">{safety.guidance}</p>
            </div>
          ) : (
            <div className="rounded-3xl bg-amber-50/90 dark:bg-amber-950/40 backdrop-blur-xl border border-amber-300/90 dark:border-amber-500/40 p-6 sm:p-7 space-y-3 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xl sm:text-2xl font-extrabold text-amber-950 dark:text-amber-200">
                  {t.eatByLabel}: {safety.eatByTime}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-200/80 text-amber-950 dark:bg-amber-500/25 dark:text-amber-200">
                  Safe rule
                </span>
              </div>
              <div className="text-sm text-amber-900/90 dark:text-amber-300/90">
                {safety.eatByRuleLabel}
              </div>
              <button
                onClick={() => setCoveredHot(!coveredHot)}
                className="flex items-center gap-2.5 text-sm font-bold text-stone-900 dark:text-stone-100 pt-2"
              >
                <CheckCircle2
                  className={`w-5 h-5 ${
                    coveredHot ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400'
                  }`}
                />
                {t.keptCoveredLabel}
              </button>
            </div>
          )}

          <div className={`${glassCard} p-6 sm:p-7 space-y-4`}>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {t.pickupWindowLabel} {safety.handoverDeadline})
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['8:15 – 9:00 PM', '8:30 – 9:15 PM'] as const).map((slot) => (
                <button
                  key={slot}
                  onClick={() => setPickupSlot(slot)}
                  className={`py-3.5 px-4 rounded-2xl text-sm font-bold border transition ${
                    pickupSlot === slot
                      ? 'bg-emerald-700 text-white border-emerald-600 shadow-md'
                      : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-white/5 dark:text-stone-200 dark:border-white/10'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={!safety.accepted || busy}
            onClick={async () => {
              try {
                await onPublishListing({
                  photoFile,
                  photoPreviewUrl,
                  patch: {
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
                  },
                });
                onNavigate('donor_tracker');
              } catch {
                // error toast already displayed by store
              }
            }}
            className={`w-full py-4 sm:py-5 px-6 rounded-2xl font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition hover:-translate-y-0.5 ${
              safety.accepted && !busy
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white'
                : 'bg-stone-200 text-stone-500 dark:bg-stone-800 cursor-not-allowed'
            }`}
          >
            <span>{busy ? 'Publishing…' : t.postOneTap}</span>
            {safety.accepted && !busy && <ArrowRight className="w-5 h-5" />}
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className={`${glassCard} lg:col-span-6 p-8 flex flex-col items-center justify-center text-center`}>
          <CountdownRing
            secondsLeft={listing.countdownSeconds}
            deadlineLabel={listing.handoverDeadline}
            subtitle={t.leftToHandOver}
            lowDataMode={accessibility.lowDataMode}
            highContrast={accessibility.highContrast}
            darkMode={accessibility.darkMode}
          />
          <div className="mt-5 px-5 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-bold text-emerald-800 dark:text-emerald-200">
            {stageText[listing.stage] || stageText.posted}
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center gap-5">
          <div className={`${glassCard} p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Handover PIN
              </div>
              <div className="text-lg font-extrabold text-stone-900 dark:text-stone-50 mt-1">
                Show to Kasun at pickup
              </div>
            </div>
            <div className="flex gap-2">
              {listing.pickupCode.split('').map((d, i) => (
                <span
                  key={i}
                  className="w-14 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border-2 border-amber-400/70 flex items-center justify-center font-extrabold text-2xl text-stone-900 dark:text-amber-200 shadow-sm"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <RouteMap
            donorName={listing.donorName}
            hubName={listing.hubName}
            donorDistanceKm={listing.donorDistanceKm}
            hubDistanceKm={listing.hubDistanceKm}
            lowDataMode={accessibility.lowDataMode}
            darkMode={accessibility.darkMode && !accessibility.highContrast}
          />

          <div className={`${glassCard} p-6 flex items-center gap-3.5 text-sm text-stone-700 dark:text-stone-200`}>
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <span>
              Fallback hub: <strong className="text-stone-900 dark:text-stone-50">{listing.hubName}</strong> (0.9 km)
            </span>
          </div>

          {listing.thankYouSent && (
            <div className="rounded-3xl bg-amber-50/90 dark:bg-amber-950/50 backdrop-blur-xl border border-amber-300/70 p-6 flex items-center gap-3 text-sm font-semibold text-amber-950 dark:text-amber-200 shadow-lg">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500 shrink-0" />
              &ldquo;Thank you for the warm meal tonight!&rdquo;
            </div>
          )}
        </div>
      </div>
    );
  }

  // Donor Impact
  return (
    <div className={`${glassCard} p-6 sm:p-10 space-y-8`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-50">
          {listing.donorName}
        </h2>
        <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
          {impact.donor_safety_flags} Safety Flags {impact.isLive ? '· Live' : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-center">
        <div className="rounded-3xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-300/70 dark:border-amber-500/30 p-8">
          <div className="text-5xl font-extrabold text-stone-900 dark:text-amber-200">
            {impact.donor_meals_saved.toLocaleString()}
          </div>
          <div className="text-sm font-semibold text-stone-600 dark:text-stone-300 mt-2">
            Meals saved
          </div>
        </div>
        <div className="rounded-3xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-300/70 dark:border-emerald-500/30 p-8">
          <div className="text-5xl font-extrabold text-stone-900 dark:text-emerald-200">
            {impact.donor_kg_saved} kg
          </div>
          <div className="text-sm font-semibold text-stone-600 dark:text-stone-300 mt-2">
            Food saved
          </div>
        </div>
        <div className="rounded-3xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 p-8">
          <div className="text-5xl font-extrabold text-stone-900 dark:text-stone-100">
            ~{impact.donor_co2e_kg_est}
          </div>
          <div className="text-sm font-semibold text-stone-600 dark:text-stone-300 mt-2">
            kg CO₂e est.
          </div>
        </div>
      </div>
    </div>
  );
};
