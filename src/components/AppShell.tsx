import React, { useState } from 'react';
import {
  AccessibilitySettings,
  Language,
  RescueStage,
  Role,
  ScreenId,
} from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { APP_ENV } from '../config/env';
import { notificationService } from '../services/notificationService';
import { SaffronBrand, SaffronMark } from './SaffronBrand';
import {
  Award,
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  KeyRound,
  LogOut,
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
  isAuthenticated?: boolean;
  isOnline?: boolean;
  queuedCount?: number;
  onSyncNow?: () => void;
  onSignOut?: () => void;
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
  isAuthenticated = false,
  isOnline = true,
  queuedCount = 0,
  onSyncNow,
  onSignOut,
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
  const showDemoControls = APP_ENV.isDemo;
  const [a11yMenuOpen, setA11yMenuOpen] = useState(false);
  const [notifStatus, setNotifStatus] = useState(() => notificationService.getStatus());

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

  const roleHeader: Record<Role, { title: string; accent: string; badge: string }> = {
    donor: {
      title: t.roleDonor,
      accent: 'from-amber-600 via-orange-500 to-amber-500 dark:from-amber-300 dark:via-orange-400 dark:to-amber-200',
      badge: "Chamari's Bakery · Moratuwa",
    },
    volunteer: {
      title: t.roleVolunteer,
      accent: 'from-emerald-700 via-teal-600 to-emerald-500 dark:from-emerald-300 dark:via-teal-300 dark:to-amber-200',
      badge: 'Kasun Fernando · Level 3',
    },
    recipient: {
      title: t.communityTableTitle,
      accent: 'from-sky-700 via-teal-600 to-emerald-600 dark:from-sky-300 dark:via-teal-300 dark:to-emerald-300',
      badge: 'Private & dignified',
    },
    hub: {
      title: 'House Keeper',
      accent: 'from-orange-600 via-amber-500 to-emerald-600 dark:from-orange-300 dark:via-amber-300 dark:to-emerald-300',
      badge: 'Sevana Hall · Trusted Hub',
    },
  };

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

  const meta = roleHeader[role];

  return (
    <div
      className={`relative min-h-screen w-full flex flex-col overflow-x-hidden transition-colors ${
        hc
          ? 'bg-white text-black'
          : 'bg-gradient-to-br from-[#FFFBF4] via-[#FAF7F2] to-[#EFF5F0] text-stone-900 dark:from-black dark:via-[#0D0B09] dark:to-[#121612] dark:text-stone-100'
      } ${accessibility.largeText ? 'text-[16px]' : 'text-sm'}`}
    >
      {/* Full-Screen Atmospheric Gradient Orbs (matches Page 1, no photos) */}
      {!hc && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-36 -left-24 w-[36rem] h-[36rem] rounded-full bg-amber-400/20 dark:bg-amber-500/15 blur-3xl animate-splash-glow" />
          <div
            className="absolute -bottom-40 -right-24 w-[40rem] h-[40rem] rounded-full bg-emerald-400/15 dark:bg-emerald-500/12 blur-3xl animate-splash-glow"
            style={{ animationDelay: '1.8s' }}
          />
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[32rem] h-[32rem] rounded-full bg-orange-300/10 dark:bg-orange-600/8 blur-3xl" />
        </div>
      )}

      {/* Full-Width Edge-to-Edge Header (mirrors RoleHomePage corners) */}
      <header className="relative z-30 w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        {/* Top-Left: Back to Home + Saffron Brand Pill */}
        <button
          onClick={onGoHome}
          title="Back to Home"
          className={`inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-2xl border backdrop-blur-xl shadow-md transition hover:scale-[1.01] focus:outline-none ${
            hc
              ? 'bg-white border-black text-black'
              : 'bg-white/80 border-stone-200/80 hover:border-amber-300 dark:bg-stone-950/70 dark:border-white/15 dark:hover:border-amber-400/50'
          }`}
        >
          <span className="p-1 rounded-lg text-stone-500 dark:text-stone-400">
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

        {/* Center: Sleek Role Switcher Pill (Demo Mode only) */}
        {showDemoControls && (
          <div
            className={`hidden md:flex items-center gap-1 p-1.5 rounded-2xl border backdrop-blur-xl shadow-md ${
              hc
                ? 'border-black bg-white'
                : 'bg-white/80 border-stone-200/80 dark:bg-stone-950/70 dark:border-white/15'
            }`}
          >
            {rolePills.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRole(r.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? hc
                        ? 'bg-black text-white'
                        : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/10'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Top-Right: Controls Pill */}
        <div
          className={`inline-flex items-center gap-1.5 p-1.5 rounded-2xl border backdrop-blur-xl shadow-md ${
            hc
              ? 'bg-white border-black'
              : 'bg-white/80 border-stone-200/80 dark:bg-stone-950/70 dark:border-white/15'
          }`}
        >
          <button
            onClick={() => onToggleAccessibility('darkMode')}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition ${
              isDark
                ? 'bg-stone-800 text-amber-300 hover:bg-stone-700'
                : 'text-stone-700 hover:bg-amber-50'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden xl:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <div className="inline-flex rounded-xl p-0.5 bg-stone-100/90 dark:bg-white/10">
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
                        : 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950'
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
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-white/10 text-xs font-bold transition"
              title="Accessibility"
            >
              <SignalLow className="w-4 h-4" />
              <ChevronDown className="w-3 h-3" />
            </button>

            {a11yMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setA11yMenuOpen(false)} />
                <div className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-white/95 dark:bg-stone-900/95 backdrop-blur-xl border border-stone-200 dark:border-white/15 shadow-2xl p-2.5 z-50 space-y-1">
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
                            ? 'bg-emerald-700 text-white'
                            : 'hover:bg-stone-100 text-stone-800 dark:text-stone-200 dark:hover:bg-white/10'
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
                  <button
                    onClick={async () => {
                      const next = await notificationService.requestPermission();
                      setNotifStatus(next);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                      notifStatus === 'granted'
                        ? 'bg-amber-600 text-white'
                        : 'hover:bg-stone-100 text-stone-800 dark:text-stone-200 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      Rescue Alerts
                    </span>
                    <span className="text-[10px] font-bold uppercase">
                      {notifStatus === 'unsupported' ? 'N/A' : notifStatus === 'granted' ? 'ON' : 'ENABLE'}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>

          {showDemoControls && (
            <button
              onClick={onResetDemo}
              title="Reset"
              className="p-1.5 rounded-xl text-stone-700 hover:bg-amber-50 dark:text-stone-200 dark:hover:bg-white/10 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          {isAuthenticated && onSignOut && (
            <button
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-xl text-stone-700 hover:bg-red-50 hover:text-red-700 dark:text-stone-200 dark:hover:bg-red-950/40 dark:hover:text-red-300 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Full-Screen Main Canvas */}
      <main className="relative z-10 flex-1 w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-6 sm:py-8 pb-24 md:pb-10 flex flex-col gap-6">
        {/* Mobile Role Strip (Demo Mode only) */}
        {showDemoControls && (
          <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
            {rolePills.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onSelectRole(r.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border transition ${
                    active
                      ? 'bg-amber-600 text-white border-amber-700'
                      : 'bg-white/80 text-stone-700 border-stone-200 dark:bg-stone-900/80 dark:text-stone-200 dark:border-white/15'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Full-Width Role Hero Header + Role Sub-Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300/90">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {meta.badge}
            </span>
            <h1
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r bg-clip-text text-transparent ${meta.accent}`}
            >
              {meta.title}
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Desktop Role Sub-Tabs */}
            <div className="hidden md:flex items-center gap-1 rounded-2xl bg-white/80 dark:bg-stone-950/70 border border-stone-200/80 dark:border-white/15 p-1.5 backdrop-blur-xl shadow-sm">
              {navByRole[role].map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      active
                        ? 'bg-stone-900 text-white shadow-sm dark:bg-amber-500 dark:text-stone-950'
                        : 'text-stone-600 hover:bg-stone-100/80 dark:text-stone-300 dark:hover:bg-white/10'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Width 5-Step Rescue Window Progress Bar (Demo Mode interactive / Prod read-only status) */}
        {showDemoControls && (
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto rounded-2xl bg-white/75 dark:bg-stone-950/60 border border-stone-200/80 dark:border-white/12 p-2 backdrop-blur-xl shadow-sm">
            {journeySteps.map((item, idx) => {
              const isCurrent = screen === item.target;
              return (
                <React.Fragment key={item.step}>
                  <button
                    onClick={() => onNavigate(item.target, item.role)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
                      isCurrent
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                        : item.done
                        ? 'bg-emerald-500/15 text-emerald-800 border border-emerald-500/30 dark:text-emerald-300'
                        : 'text-stone-600 hover:bg-stone-100/80 dark:text-stone-300 dark:hover:bg-white/10'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isCurrent
                          ? 'bg-white animate-pulse'
                          : item.done
                          ? 'bg-emerald-500'
                          : 'bg-stone-300 dark:bg-stone-600'
                      }`}
                    />
                    {item.step}
                  </button>
                  {idx < journeySteps.length - 1 && (
                    <div
                      className={`hidden sm:block flex-1 h-px min-w-[16px] ${
                        item.done ? 'bg-emerald-500/40' : 'bg-stone-200 dark:bg-white/10'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Accessibility & Offline Queue Banners */}
        {(accessibility.offlineQueuePending || !isOnline || queuedCount > 0) && (
          <div className="rounded-2xl px-4 py-2.5 bg-amber-100/90 border border-amber-300 text-amber-950 dark:bg-amber-950/70 dark:border-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              {!isOnline
                ? `Offline · ${queuedCount} action${queuedCount === 1 ? '' : 's'} saved locally`
                : queuedCount > 0
                ? `${queuedCount} queued action${queuedCount === 1 ? '' : 's'} ready to sync`
                : 'Offline queue simulation active'}
            </span>
            {queuedCount > 0 && isOnline && onSyncNow && (
              <button
                onClick={onSyncNow}
                className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shrink-0"
              >
                Sync now
              </button>
            )}
          </div>
        )}
        {accessibility.voiceAssistActive && (
          <div className="rounded-2xl px-4 py-2.5 bg-emerald-50/90 border border-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            Voice guidance active
          </div>
        )}

        {/* Full-Height Content Stage */}
        <div className="flex-1 flex flex-col justify-center">{children}</div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-2 py-2 flex items-center justify-around backdrop-blur-xl ${
          hc
            ? 'bg-white border-black'
            : 'bg-white/90 border-stone-200 dark:bg-stone-950/90 dark:border-white/10'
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
