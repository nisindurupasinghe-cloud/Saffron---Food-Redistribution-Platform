import React from 'react';

interface CountdownRingProps {
  secondsLeft: number;
  totalSeconds?: number;
  deadlineLabel: string;
  subtitle: string;
  lowDataMode?: boolean;
  highContrast?: boolean;
  darkMode?: boolean;
}

export function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const CountdownRing: React.FC<CountdownRingProps> = ({
  secondsLeft,
  totalSeconds = 3600,
  deadlineLabel,
  subtitle,
  lowDataMode = false,
  highContrast = false,
  darkMode = false,
}) => {
  const progress = Math.min(1, Math.max(0, secondsLeft / totalSeconds));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const isUrgent = secondsLeft < 15 * 60;

  if (lowDataMode) {
    return (
      <div
        className={`rounded-3xl p-6 text-center border-2 ${
          highContrast
            ? 'border-black bg-white text-black'
            : isUrgent
            ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/50 dark:border-orange-600'
            : 'border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 dark:border-emerald-600'
        }`}
      >
        <div className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
          Rescue Window (Low-Data)
        </div>
        <div className="text-5xl font-extrabold tabular-nums mt-2 text-stone-900 dark:text-stone-100">
          {formatMmSs(secondsLeft)}
        </div>
        <div className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-2">
          {subtitle} (by {deadlineLabel})
        </div>
      </div>
    );
  }

  const trackStroke = highContrast ? '#e5e5e5' : darkMode ? '#292524' : '#ece7dc';
  const activeStroke = highContrast
    ? '#000000'
    : isUrgent
    ? '#f97316'
    : darkMode
    ? '#22c55e'
    : '#15803d';

  return (
    <div className="flex flex-col items-center justify-center py-3">
      <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={trackStroke}
            strokeWidth="9"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={activeStroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
            Window
          </span>
          <span className="text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-stone-900 dark:text-stone-50 mt-0.5">
            {formatMmSs(secondsLeft)}
          </span>
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 mt-1">
            by {deadlineLabel}
          </span>
        </div>
      </div>
      <p className="text-sm font-medium text-stone-600 dark:text-stone-300 mt-2 text-center">
        {subtitle} (by {deadlineLabel})
      </p>
    </div>
  );
};
