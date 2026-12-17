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

export const ImpactAndRulesScreens: React.FC<ImpactAndRulesProps> = ({
  screen,
  listing,
  accessibility,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [examPause, setExamPause] = useState(false);
  const [showLadder, setShowLadder] = useState(false);

  const [simPortions, setSimPortions] = useState(listing.portions);
  const [simMinutesLeft, setSimMinutesLeft] = useState(47);
  const [simEvening, setSimEvening] = useState(true);
  const [simCandidates, setSimCandidates] = useState<VolunteerCandidate[]>(MOCK_VOLUNTEERS);

  if (screen === 'volunteer_impact') {
    const missionPct = Math.round((312 / 500) * 100);

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-stone-900 dark:text-stone-50">
                {t.missionTitle}
              </span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                312 / 500
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-700 dark:bg-emerald-500 transition-all"
                style={{ width: `${missionPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="rounded-2xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 py-3 px-1">
                <div className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                  1,240
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {t.mealsLabel}
                </div>
              </div>
              <div className="rounded-2xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 py-3 px-1">
                <div className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                  410
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {t.kgSavedLabel}
                </div>
              </div>
              <div className="rounded-2xl bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 py-3 px-1">
                <div className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
                  38
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {t.volunteersLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center justify-between">
            <span className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />{' '}
              {t.teamVsLastWeek}
            </span>
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              Verified only
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-stone-900 dark:text-stone-50">
                {t.yourStreakLabel}
              </span>
              <button
                onClick={() => setExamPause(!examPause)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                  examPause
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-stone-50 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
                }`}
              >
                <PauseCircle className="w-3.5 h-3.5" />
                {examPause ? 'Paused' : 'Exam pause'}
              </button>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((w) => (
                <span
                  key={w}
                  className="w-5 h-5 rounded-full bg-emerald-700 dark:bg-emerald-500 inline-block"
                />
              ))}
              <span className="w-5 h-5 rounded-full border-2 border-emerald-700 dark:border-emerald-500 bg-white dark:bg-stone-900 inline-block" />
            </div>
            <div className="text-xs text-stone-500 dark:text-stone-400">1 grace day left</div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                icon: <Snowflake className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
                label: 'Cold-chain',
              },
              {
                icon: <Building2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />,
                label: 'Hub helper',
              },
              {
                icon: <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />,
                label: 'Safe ×10',
              },
            ].map((b) => (
              <div
                key={b.label}
                className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex flex-col items-center gap-1 text-center"
              >
                {b.icon}
                <span className="text-[11px] font-bold text-stone-700 dark:text-stone-200">
                  {b.label}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-extrabold text-stone-900 dark:text-stone-50">
                  {t.trustLevelLabel}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">21 / 30</div>
              </div>
              <button
                onClick={() => setShowLadder(!showLadder)}
                className="text-xs font-bold text-amber-700 dark:text-amber-400 underline"
              >
                {showLadder ? 'Hide' : 'Levels 1–5'}
              </button>
            </div>

            {showLadder && (
              <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-1.5">
                {TRUST_LADDER.map((lvl) => (
                  <div
                    key={lvl.level}
                    className={`p-2 rounded-xl text-[11px] border ${
                      lvl.level === 3
                        ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
                        : 'bg-stone-50 border-stone-200 dark:bg-stone-800/70 dark:border-stone-700'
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      <div className="space-y-3">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-bold text-stone-700 dark:text-stone-200 mb-1.5">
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
            <div className="flex justify-between text-xs font-bold text-stone-700 dark:text-stone-200 mb-1.5">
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
              className="w-full accent-emerald-700"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-stone-700 dark:text-stone-200">Time</span>
            <button
              onClick={() => setSimEvening(!simEvening)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                simEvening
                  ? 'bg-stone-900 text-white dark:bg-amber-600'
                  : 'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300'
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
            className="w-full py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-amber-50 dark:hover:bg-stone-700"
          >
            Test &lt;3 volunteers fallback
          </button>
        </div>

        {usingFallback && (
          <div className="rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 px-3.5 py-2.5 text-xs font-bold text-amber-950 dark:text-amber-200">
            Nearest-first fallback active
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        {results.map((res, idx) => (
          <div
            key={res.candidate.id}
            className={`rounded-3xl border p-4 space-y-1.5 ${
              res.eligible
                ? idx === 0
                  ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
                  : 'bg-white border-stone-200 dark:bg-stone-900 dark:border-stone-800'
                : 'bg-stone-100 border-stone-200 dark:bg-stone-900/50 dark:border-stone-800 opacity-75'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                {res.eligible && idx === 0 && (
                  <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                )}
                {res.candidate.name}
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                  res.eligible
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-300 text-stone-700 dark:bg-stone-700 dark:text-stone-300'
                }`}
              >
                {res.eligible ? `${res.totalScore} pts` : 'Filtered'}
              </span>
            </div>

            <div className="text-[11px] text-stone-600 dark:text-stone-300">
              {res.eligible ? res.reasons.slice(0, 3).join(' · ') : res.ineligibleReason}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
