import React, { useState } from 'react';
import { AccessibilitySettings, Language, Role, ScreenId } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { SaffronBrand } from '../components/SaffronBrand';
import { CheckCircle2, ShieldCheck, ArrowRight, SignalLow, Phone, Clock } from 'lucide-react';

interface OnboardingProps {
  screen: 'welcome' | 'otp_join' | 'safety_lesson';
  role: Role;
  accessibility: AccessibilitySettings;
  onSelectRole: (r: Role) => void;
  onChangeLanguage: (l: Language) => void;
  onToggleLowData: () => void;
  onNavigate: (s: ScreenId) => void;
}

export const OnboardingScreens: React.FC<OnboardingProps> = ({
  screen,
  role,
  accessibility,
  onSelectRole,
  onChangeLanguage,
  onToggleLowData,
  onNavigate,
}) => {
  const t = TRANSLATIONS[accessibility.language];
  const [phone, setPhone] = useState('077 412 8890');
  const [otp, setOtp] = useState(['4', '8', '2', '1']);
  const [freeWindow, setFreeWindow] = useState('8:00 – 9:30 PM');
  const [checkedLesson, setCheckedLesson] = useState([true, true, false]);

  const roleHome: Record<Role, ScreenId> = {
    volunteer: 'volunteer_home',
    donor: 'donor_home',
    recipient: 'recipient_table',
    hub: 'hub_incoming',
  };

  if (screen === 'welcome') {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-amber-50 via-white to-emerald-50 dark:from-amber-950/35 dark:via-stone-900 dark:to-emerald-950/35 border border-amber-200/80 dark:border-stone-800 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <SaffronBrand size="lg" showTagline highContrast={accessibility.highContrast} />
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-50 mt-4">
              {t.welcomeTitle}
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">
              {t.welcomeSubtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0 md:w-64">
            <div className="flex items-center justify-between rounded-2xl bg-white/95 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-700 px-4 py-3">
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                <SignalLow className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                Low-data (&lt; 2 MB)
              </span>
              <button
                onClick={onToggleLowData}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  accessibility.lowDataMode
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                {accessibility.lowDataMode ? 'ON' : 'OFF'}
              </button>
            </div>
            <button
              onClick={() => onNavigate(role === 'recipient' ? 'recipient_table' : 'otp_join')}
              className="w-full py-3.5 px-5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition"
            >
              {t.continueBtn} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5">
            <div className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-3">
              {t.chooseLanguage}
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { code: 'si', name: 'සිංහල', sub: 'Sinhala' },
                  { code: 'ta', name: 'தமிழ்', sub: 'Tamil' },
                  { code: 'en', name: 'English', sub: 'Default' },
                ] as const
              ).map((l) => (
                <button
                  key={l.code}
                  onClick={() => onChangeLanguage(l.code)}
                  className={`py-3 px-2 rounded-xl border text-center transition ${
                    accessibility.language === l.code
                      ? 'bg-emerald-800 text-white border-emerald-900 dark:bg-emerald-700 dark:border-emerald-600 shadow-xs'
                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-amber-50 dark:bg-stone-800/70 dark:text-stone-200 dark:border-stone-700 dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="text-sm font-bold">{l.name}</div>
                  <div
                    className={`text-[10px] ${
                      accessibility.language === l.code
                        ? 'text-emerald-100'
                        : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {l.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5">
            <div className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-3">
              Choose how you use Saffron
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'volunteer', title: t.roleVolunteer, desc: 'Rescue & deliver in 30–60m' },
                  { id: 'donor', title: t.roleDonor, desc: 'Post surplus in 30 sec' },
                  { id: 'recipient', title: t.roleRecipient, desc: 'Reserve with private code' },
                  { id: 'hub', title: t.roleHub, desc: 'Scan & confirm handovers' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectRole(item.id)}
                  className={`p-3 rounded-xl border text-left transition ${
                    role === item.id
                      ? 'border-amber-600 bg-amber-50/90 dark:bg-amber-950/50 dark:border-amber-500 ring-1 ring-amber-500'
                      : 'border-stone-200 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800/70'
                  }`}
                >
                  <div className="text-xs font-extrabold text-stone-900 dark:text-stone-100">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5 leading-snug">
                    {item.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'otp_join') {
    return (
      <div className="max-w-lg mx-auto">
        <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300">
              2-Minute Join
            </span>
            <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
              PDPA Minimal Data
            </span>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
              Phone + 4-digit OTP
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">
              No passwords or long forms. Your exact location stays hidden until you accept a match.
            </p>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5 mb-1">
              <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Mobile Number
            </span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm font-semibold dark:bg-stone-800 dark:border-stone-700 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </label>

          <div>
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1.5">
              Enter 4-digit SMS code
            </span>
            <div className="grid grid-cols-4 gap-2.5">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const next = [...otp];
                    next[idx] = e.target.value;
                    setOtp(next);
                  }}
                  className="text-center text-lg font-extrabold py-2.5 rounded-xl border border-stone-300 bg-white dark:bg-stone-800 dark:border-stone-700 dark:text-stone-100 focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              ))}
            </div>
          </div>

          {role === 'volunteer' && (
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5">
              <div className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5 mb-2">
                <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" /> Set your free
                window tonight
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['7:30 – 8:30 PM', '8:00 – 9:30 PM', 'Weekends only'].map((w) => (
                  <button
                    key={w}
                    onClick={() => setFreeWindow(w)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      freeWindow === w
                        ? 'bg-emerald-800 text-white border-emerald-900 dark:bg-emerald-700'
                        : 'bg-white text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => onNavigate(role === 'volunteer' ? 'safety_lesson' : roleHome[role])}
            className="w-full py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition"
          >
            Verify &amp; Continue
          </button>
        </div>
      </div>
    );
  }

  // S3: Safety micro-lesson
  const allChecked = checkedLesson.every(Boolean);
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> 5-Min Safety Lesson
          </span>
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            Unlocks Trust Level 1
          </span>
        </div>

        <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-50">
          3 Rules Every Saffron Rescuer Knows
        </h2>

        <div className="grid grid-cols-1 gap-2.5">
          {[
            {
              title: '2-Hour Cooked Food Rule (WHO Key 4)',
              body: 'Cooked meals must reach the hub before the Rescue Window ends so recipients eat within 2 hours.',
            },
            {
              title: 'Covered, Sealed & Photo-Checked',
              body: 'Take one quick pickup photo. Never transport uncovered trays or raw meat/fish.',
            },
            {
              title: 'Release Early, Never Ghost',
              body: 'Stuck in traffic or exam week? Tap "Not now" or "Release safely" to keep your streak.',
            },
          ].map((rule, i) => (
            <button
              key={i}
              onClick={() => {
                const next = [...checkedLesson];
                next[i] = !next[i];
                setCheckedLesson(next);
              }}
              className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 ${
                checkedLesson[i]
                  ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
                  : 'bg-stone-50 border-stone-200 dark:bg-stone-800/70 dark:border-stone-700'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  checkedLesson[i]
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-stone-400 dark:text-stone-500'
                }`}
              />
              <div>
                <div className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {rule.title}
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-300 mt-0.5 leading-snug">
                  {rule.body}
                </div>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => onNavigate('volunteer_home')}
          disabled={!allChecked}
          className={`w-full py-3.5 rounded-xl font-bold text-sm transition ${
            allChecked
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-500 cursor-not-allowed'
          }`}
        >
          {allChecked ? 'Unlock Rescue Feed →' : 'Tap all 3 safety checks to unlock'}
        </button>
      </div>
    </div>
  );
};
