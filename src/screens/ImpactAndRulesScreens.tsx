import React, { useState } from 'react';
import {
  AccessibilitySettings,
  MatchBreakdown,
  SurplusListing,
  VolunteerCandidate,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { MOCK_VOLUNTEERS, TRUST_LADDER } from '../data/mockData';
import { evaluateSmartMatch } from '../engines/smartMatch';
import { useImpactMetrics } from '../hooks/useImpactMetrics';
import {
  Snowflake,
  Building2,
  ShieldCheck,
  TrendingUp,
  PauseCircle,
  Award,
} from 'lucide-react';

interface ImpactAndRulesProps {
  screen: 'volunteer_impact' | 'match_inspector';
  listing: SurplusListing;
  accessibility: AccessibilitySettings;
}

const glassCard =
  'rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 shadow-xl';

export const ImpactAndRulesScreens: React.FC<ImpactAndRulesProps> = ({
  screen,
  listing,
  accessibility,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const impact = useImpactMetrics(listing.stage);
  const [examPause, setExamPause] = useState(false);
  const [showLadder, setShowLadder] = useState(false);

  const [simPortions, setSimPortions] = useState(listing.portions);
  const [simMinutesLeft, setSimMinutesLeft] = useState(47);
  const [simEvening, setSimEvening] = useState(true);
  const [simCandidates, setSimCandidates] = useState<VolunteerCandidate[]>(MOCK_VOLUNTEERS);

  if (screen === 'volunteer_impact') {
    const missionPct = Math.round((312 / 500) * 100);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className={`${glassCard} p-6 sm:p-8 space-y-5`}>
            <div className="flex items-center justify-between">
              <span className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-stone-50">
                {t.missionTitle}
              </span>
              <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                312 / 500
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all"
                style={{ width: `${missionPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2 text-center">
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 py-5 px-2">
                <div className="text-3xl font-extrabold text-stone-900 dark:text-amber-200">
                  {impact.meals_saved.toLocaleString()}
                </div>
                <div className="text-xs font-semibold text-stone-500 dark:text-stone-300 mt-1">
                  {t.mealsLabel}
                </div>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 py-5 px-2">
                <div className="text-3xl font-extrabold text-stone-900 dark:text-emerald-200">
                  {impact.kg_saved}
                </div>
                <div className="text-xs font-semibold text-stone-500 dark:text-stone-300 mt-1">
                  {t.kgSavedLabel}
                </div>
              </div>
              <div className="rounded-2xl bg-stone-50/80 dark:bg-white/5 border border-stone-200 dark:border-white/10 py-5 px-2">
                <div className="text-3xl font-extrabold text-stone-900 dark:text-stone-100">
                  {impact.active_volunteers}
                </div>
                <div className="text-xs font-semibold text-stone-500 dark:text-stone-300 mt-1">
                  {t.volunteersLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-emerald-50/90 dark:bg-emerald-950/40 backdrop-blur-xl border border-emerald-300/70 dark:border-emerald-500/35 p-5 sm:p-6 flex items-center justify-between shadow-lg">
            <span className="text-sm font-extrabold text-emerald-950 dark:text-emerald-200 flex items-center gap-2.5">
              <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />{' '}
              {t.teamVsLastWeek}
            </span>
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Verified only
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className={`${glassCard} p-6 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                {t.yourStreakLabel}
              </span>
              <button
                onClick={() => setExamPause(!examPause)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  examPause
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-white/5 dark:text-stone-200 dark:border-white/15'
                }`}
              >
                <PauseCircle className="w-3.5 h-3.5" />
                {examPause ? 'Paused' : 'Exam pause'}
              </button>
            </div>
            <div className="flex items-center gap-2.5">
              {[1, 2, 3, 4, 5].map((w) => (
                <span
                  key={w}
                  className="w-6 h-6 rounded-full bg-emerald-600 dark:bg-emerald-500 inline-block shadow-sm"
                />
              ))}
              <span className="w-6 h-6 rounded-full border-2 border-emerald-600 dark:border-emerald-400 bg-transparent inline-block" />
            </div>
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              1 grace day left
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                icon: <Snowflake className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
                label: 'Cold-chain',
              },
              {
                icon: <Building2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
                label: 'Hub helper',
              },
              {
                icon: <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
                label: 'Safe ×10',
              },
            ].map((b) => (
              <div
                key={b.label}
                className={`${glassCard} p-4 flex flex-col items-center gap-1.5 text-center`}
              >
                {b.icon}
                <span className="text-xs font-bold text-stone-700 dark:text-stone-200">
                  {b.label}
                </span>
              </div>
            ))}
          </div>

          <div className={`${glassCard} p-5 space-y-3`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                  Trust level {impact.volunteer_trust_level}{' '}
                  {impact.isLive ? '· Live' : ': Trusted'}
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {impact.volunteer_clean_handovers} clean handovers
                </div>
              </div>
              <button
                onClick={() => setShowLadder(!showLadder)}
                className="text-xs font-bold text-amber-700 dark:text-amber-400 underline"
              >
                {showLadder ? 'Hide' : 'Levels 1–5'}
              </button>
            </div>

            {showLadder && (
              <div className="pt-2 border-t border-stone-200/70 dark:border-white/10 space-y-1.5">
                {TRUST_LADDER.map((lvl) => (
                  <div
                    key={lvl.level}
                    className={`p-2.5 rounded-xl text-xs border ${
                      lvl.level === 3
                        ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/40'
                        : 'bg-stone-50 border-stone-200 dark:bg-white/5 dark:border-white/10'
                    }`}
                  >
                    <span className="font-extrabold text-stone-900 dark:text-stone-100">
                      L{lvl.level} {lvl.name}
                    </span>{' '}
                    <span className="text-stone-600 dark:text-stone-300">· {lvl.unlocks}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Smart Match Simulator
  const simListing: SurplusListing = {
    ...listing,
    portions: simPortions,
    countdownSeconds: simMinutesLeft * 60,
  };
  const results: MatchBreakdown[] = evaluateSmartMatch(simListing, simCandidates, simEvening);
  const usingFallback = results.some((r) => r.usedFallback);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4">
        <div className={`${glassCard} p-6 sm:p-8 space-y-5`}>
          <div>
            <div className="flex justify-between text-sm font-bold text-stone-700 dark:text-stone-200 mb-2">
              <span>Portions</span>
              <span>{simPortions}</span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              step={2}
              value={simPortions}
              onChange={(e) => setSimPortions(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm font-bold text-stone-700 dark:text-stone-200 mb-2">
              <span>Window left</span>
              <span>{simMinutesLeft} min</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={simMinutesLeft}
              onChange={(e) => setSimMinutesLeft(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-bold text-stone-700 dark:text-stone-200">Time</span>
            <button
              onClick={() => setSimEvening(!simEvening)}
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                simEvening
                  ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950'
                  : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
              }`}
            >
              {simEvening ? 'Evening (L2+)' : 'Daylight (L1+)'}
            </button>
          </div>

          <button
            onClick={() =>
              setSimCandidates((prev) =>
                prev.map((v) =>
                  v.id === 'vol-amaya'
                    ? { ...v, distanceKm: v.distanceKm > 5 ? 2.8 : 8.5 }
                    : v
                )
              )
            }
            className="w-full py-3 rounded-2xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/5 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-amber-50 dark:hover:bg-white/10"
          >
            Test &lt;3 volunteers fallback
          </button>
        </div>

        {usingFallback && (
          <div className="rounded-2xl bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 px-4 py-3 text-xs font-bold text-amber-950 dark:text-amber-200">
            Nearest-first fallback active
          </div>
        )}
      </div>

      <div className="lg:col-span-7 space-y-3">
        {results.map((res, idx) => (
          <div
            key={res.candidate.id}
            className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 space-y-1.5 shadow-lg ${
              res.eligible
                ? idx === 0
                  ? 'bg-emerald-50/85 border-emerald-300 dark:bg-emerald-950/45 dark:border-emerald-500/45'
                  : 'bg-white/80 border-stone-200 dark:bg-stone-950/65 dark:border-white/12'
                : 'bg-stone-100/70 border-stone-200 dark:bg-stone-950/40 dark:border-white/8 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                {res.eligible && idx === 0 && (
                  <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                )}
                {res.candidate.name}
              </div>
              <span
                className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  res.eligible
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-300 text-stone-700 dark:bg-stone-700 dark:text-stone-300'
                }`}
              >
                {res.eligible ? `${res.totalScore} pts` : 'Filtered'}
              </span>
            </div>

            <div className="text-xs text-stone-600 dark:text-stone-300">
              {res.eligible ? res.reasons.slice(0, 3).join(' · ') : res.ineligibleReason}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
