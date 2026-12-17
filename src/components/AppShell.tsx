import React, { useState } from 'react';
import {
  AccessibilitySettings,
  Language,
  RescueStage,
  Role,
  ScreenId,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { SaffronBrand, SaffronMark } from './SaffronBrand';
import {
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  KeyRound,
  MessageSquare,
  Moon,
  RotateCcw,
  SignalLow,
  SlidersHorizontal,
  Sun,
  Type,
  Utensils,
  Volume2,
  WifiOff,
  ChevronDown,
  ArrowLeft,
} from 'lucide-react';

interface AppShellProps {
  role: Role;
  screen: ScreenId;
  stage: RescueStage;
  accessibility: AccessibilitySettings;
  onSelectRole: (r: Role) => void;
  onNavigate: (s: ScreenId, roleOverride?: Role) => void;
  onGoHome: () => void;
  onChangeLanguage: (l: Language) => void;
  onToggleAccessibility: (key: keyof AccessibilitySettings) => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  role,
  screen,
  stage,
  accessibility,
  onSelectRole,
  onNavigate,
  onGoHome,
  onChangeLanguage,
  onToggleAccessibility,
  onResetDemo,
  children,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const hc = accessibility.highContrast;
  const isDark = accessibility.darkMode && !hc;
  const [a11yMenuOpen, setA11yMenuOpen] = useState(false);

  // Clean role-specific sub-tabs (no redundant "Home" screen inside)
  const navByRole: Record<Role, { id: ScreenId; label: string; icon: React.ReactNode }[]> = {
    donor: [
      { id: 'donor_post', label: '30s Post', icon: <Camera className="w-4 h-4" /> },
      { id: 'donor_tracker', label: 'Live Window', icon: <Compass className="w-4 h-4" /> },
      { id: 'donor_impact', label: 'Impact', icon: <Award className="w-4 h-4" /> },
    ],
    volunteer: [
      { id: 'volunteer_match', label: 'Rescue Match', icon: <Clock className="w-4 h-4" /> },
      { id: 'volunteer_pickup', label: 'Pickup', icon: <Camera className="w-4 h-4" /> },
      { id: 'volunteer_impact', label: 'Impact', icon: <Award className="w-4 h-4" /> },
      { id: 'match_inspector', label: 'Smart Match', icon: <SlidersHorizontal className="w-4 h-4" /> },
    ],
    recipient: [
      { id: 'recipient_table', label: 'Table', icon: <Utensils className="w-4 h-4" /> },
      { id: 'recipient_code', label: 'My Code', icon: <KeyRound className="w-4 h-4" /> },
      { id: 'recipient_sms', label: 'SMS', icon: <MessageSquare className="w-4 h-4" /> },
    ],
    hub: [
      { id: 'hub_incoming', label: 'Verify PIN', icon: <KeyRound className="w-4 h-4" /> },
      { id: 'hub_complete', label: 'Guest Check', icon: <CheckCircle2 className="w-4 h-4" /> },
    ],
  };

  const rolePills: { id: Role; label: string }[] = [
    { id: 'donor', label: t.roleDonor },
    { id: 'volunteer', label: t.roleVolunteer },
    { id: 'recipient', label: t.roleRecipient },
    { id: 'hub', label: t.roleHub },
  ];

  const journeySteps = [
    {
      step: '1. Post',
      target: 'donor_post' as ScreenId,
      role: 'donor' as Role,
      done: ['posted', 'matched', 'picked_up', 'at_hub', 'completed'].includes(stage),
    },
    {
      step: '2. Match',
      target: 'volunteer_match' as ScreenId,
      role: 'volunteer' as Role,
      done: ['matched', 'picked_up', 'at_hub', 'completed'].includes(stage),
    },
    {
      step: '3. Pickup',
      target: 'volunteer_pickup' as ScreenId,
      role: 'volunteer' as Role,
      done: ['picked_up', 'at_hub', 'completed'].includes(stage),
    },
    {
      step: '4. Hub PIN',
      target: 'hub_incoming' as ScreenId,
      role: 'hub' as Role,
      done: ['at_hub', 'completed'].includes(stage),
    },
    {
      step: '5. Table',
      target: 'recipient_table' as ScreenId,
      role: 'recipient' as Role,
      done: stage === 'completed',
    },
  ];

  return (
    <div
      className={`relative min-h-screen flex flex-col transition-colors ${
        hc
          ? 'bg-white text-black'
          : 'bg-[#FAF7F2] text-stone-900 dark:bg-[#12100E] dark:text-stone-100'
      } ${accessibility.largeText ? 'text-[16px]' : 'text-sm'}`}
    >
      {/* Subtle Ambient Aura */}
      {!hc && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-32 left-1/4 w-[30rem] h-[30rem] rounded-full bg-amber-300/15 dark:bg-amber-600/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/5 w-[26rem] h-[26rem] rounded-full bg-emerald-400/10 dark:bg-emerald-700/10 blur-3xl" />
        </div>
      )}

      {/* Clean Sticky Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
          hc
            ? 'bg-white border-black'
            : 'bg-white/85 border-stone-200/90 dark:bg-stone-950/85 dark:border-stone-800/90'
        }`}
      >
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Left: Back to Home + Brand */}
          <div className="flex items-center gap-2">
            <button
              onClick={onGoHome}
              title="Back to Home"
              className="inline-flex items-center gap-2 text-left group focus:outline-none"
            >
              <span className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-stone-800 transition">
                <ArrowLeft className="w-4 h-4" />
              </span>
              <div className="hidden sm:block">
                <SaffronBrand size="sm" highContrast={hc} />
              </div>
              <div className="flex sm:hidden items-center gap-2">
                <SaffronMark className="w-8 h-8" />
                <span className="font-extrabold text-base tracking-tight">Saffron</span>
              </div>
            </button>
          </div>

          {/* Center: Role Switcher */}
          <div
            className={`hidden md:flex items-center gap-1 p-1 rounded-2xl border ${
              hc
                ? 'border-black bg-white'
                : 'border-stone-200 bg-stone-100/80 dark:border-stone-800 dark:bg-stone-900'
            }`}
          >
            {rolePills.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRole(r.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? hc
                        ? 'bg-black text-white'
                        : 'bg-amber-600 text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Right: Light/Dark + Language + Access + Reset */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onToggleAccessibility('darkMode')}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                isDark
                  ? 'bg-stone-800 border-stone-700 text-amber-300 hover:bg-stone-700'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-amber-50'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>

            <div
              className={`inline-flex rounded-xl p-0.5 border ${
                hc
                  ? 'border-black bg-white'
                  : 'border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-900'
              }`}
            >
              {(
                [
                  { code: 'si', label: 'සිං' },
                  { code: 'ta', label: 'தமி' },
                  { code: 'en', label: 'EN' },
                ] as const
              ).map((lang) => {
                const active = accessibility.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => onChangeLanguage(lang.code)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                      active
                        ? hc
                          ? 'bg-black text-white'
                          : 'bg-emerald-800 text-white dark:bg-emerald-600'
                        : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <button
                onClick={() => setA11yMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border bg-white border-stone-200 text-stone-700 hover:bg-stone-50 dark:bg-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 text-xs font-bold transition"
                title="Accessibility"
              >
                <SignalLow className="w-4 h-4" />
                <ChevronDown className="w-3 h-3" />
              </button>

              {a11yMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setA11yMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl p-2.5 z-50 space-y-1">
                    {(
                      [
                        { key: 'lowDataMode', label: 'Low-Data (<2 MB)', icon: <SignalLow className="w-4 h-4" /> },
                        { key: 'largeText', label: 'Large Text', icon: <Type className="w-4 h-4" /> },
                        { key: 'highContrast', label: 'High Contrast', icon: <Eye className="w-4 h-4" /> },
                        { key: 'offlineQueuePending', label: 'Offline Queue', icon: <WifiOff className="w-4 h-4" /> },
                        { key: 'voiceAssistActive', label: 'Voice Read', icon: <Volume2 className="w-4 h-4" /> },
                      ] as const
                    ).map((opt) => {
                      const on = accessibility[opt.key];
                      return (
                        <button
                          key={opt.key}
                          onClick={() => onToggleAccessibility(opt.key)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                            on
                              ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                              : 'hover:bg-stone-100 text-stone-800 dark:text-stone-200 dark:hover:bg-stone-800'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {opt.icon}
                            {opt.label}
                          </span>
                          <span className="text-[10px] font-bold">{on ? 'ON' : 'OFF'}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={onResetDemo}
              title="Reset"
              className="p-2 rounded-xl border border-stone-200 hover:bg-amber-50 text-stone-700 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Workspace */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 md:pb-10 space-y-4">
        {/* Mobile Role Strip */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {rolePills.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                onClick={() => onSelectRole(r.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition ${
                  active
                    ? 'bg-amber-600 text-white border-amber-700'
                    : 'bg-white text-stone-700 border-stone-200 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-700'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Live Rescue Window Stepper + Role Sub-Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* 5-Stage Core Concept Bar */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-white/85 dark:bg-stone-900/85 border border-stone-200/80 dark:border-stone-800 p-1.5 backdrop-blur-md">
            {journeySteps.map((item) => {
              const isCurrent = screen === item.target;
              return (
                <button
                  key={item.step}
                  onClick={() => onNavigate(item.target, item.role)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition ${
                    isCurrent
                      ? 'bg-amber-600 text-white shadow-xs'
                      : item.done
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isCurrent
                        ? 'bg-white animate-pulse'
                        : item.done
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : 'bg-stone-300 dark:bg-stone-600'
                    }`}
                  />
                  {item.step}
                </button>
              );
            })}
          </div>

          {/* Compact Desktop Role Sub-tabs */}
          <div className="hidden md:flex items-center gap-1 rounded-2xl bg-white/85 dark:bg-stone-900/85 border border-stone-200/80 dark:border-stone-800 p-1.5 backdrop-blur-md shrink-0">
            {navByRole[role].map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessibility Banners (only when toggled ON) */}
        {accessibility.offlineQueuePending && (
          <div className="rounded-2xl px-4 py-2 bg-amber-100 border border-amber-300 text-amber-950 dark:bg-amber-950/70 dark:border-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            Offline queue · 1 action saved locally
          </div>
        )}
        {accessibility.voiceAssistActive && (
          <div className="rounded-2xl px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            Voice guidance active
          </div>
        )}

        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-md ${
          hc
            ? 'bg-white border-black'
            : 'bg-white/95 border-stone-200 dark:bg-stone-950/95 dark:border-stone-800'
        }`}
      >
        {navByRole[role].map((item) => {
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-bold transition ${
                active
                  ? hc
                    ? 'bg-black text-white'
                    : 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
