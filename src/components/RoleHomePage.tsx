import React from 'react';
import homeBg from '../../home.jpg';
import saffronLogo from '../../icon.jpg';
import { Language, Role } from '../types';
import { TRANSLATIONS } from '../data/i18n';
import { Camera, Clock, Utensils, KeyRound, ArrowRight, LogIn, LayoutDashboard } from 'lucide-react';

interface RoleHomePageProps {
  language: Language;
  isAuthenticated?: boolean;
  authLoading?: boolean;
  onChangeLanguage: (lang: Language) => void;
  onSelectRoleAndEnter: (role: Role) => void;
  onAuthAction?: () => void;
}

export const RoleHomePage: React.FC<RoleHomePageProps> = ({
  language,
  isAuthenticated = false,
  authLoading = false,
  onChangeLanguage,
  onSelectRoleAndEnter,
  onAuthAction,
}) => {
  const t = TRANSLATIONS[language];

  const roles: {
    id: Role;
    title: string;
    subtitle: string;
    accent: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'donor',
      title: t.roleDonor,
      subtitle: 'Post surplus in 30s',
      accent: 'from-amber-500 to-orange-600',
      icon: <Camera className="w-6 h-6 text-white" />,
    },
    {
      id: 'volunteer',
      title: t.roleVolunteer,
      subtitle: 'Rescue & deliver meals',
      accent: 'from-emerald-600 to-teal-700',
      icon: <Clock className="w-6 h-6 text-white" />,
    },
    {
      id: 'recipient',
      title: t.roleRecipient,
      subtitle: 'Reserve with a PIN',
      accent: 'from-sky-600 to-emerald-700',
      icon: <Utensils className="w-6 h-6 text-white" />,
    },
    {
      id: 'hub',
      title: 'House Keeper',
      subtitle: 'Verify handover PIN',
      accent: 'from-orange-600 to-amber-700',
      icon: <KeyRound className="w-6 h-6 text-white" />,
    },
  ];

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between text-white animate-app-enter">
      <img
        src={homeBg}
        alt="People sharing food together"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/70 via-stone-950/55 to-black/85"
      />

      {/* Top-Left Saffron Icon + Top-Right Language Selector */}
      <header className="relative z-10 w-full px-4 sm:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-3 px-3 py-2 rounded-2xl bg-black/45 backdrop-blur-xl border border-white/20 shadow-lg">
          <img
            src={saffronLogo}
            alt="Saffron logo"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl object-cover object-center border border-white/25 shrink-0"
          />
          <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white pr-1">
            Saffron
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            className="inline-flex items-center rounded-2xl p-1.5 bg-black/45 backdrop-blur-xl border border-white/20 shadow-lg shrink-0"
            role="group"
            aria-label="Language selector"
          >
            {(
              [
                { code: 'si', label: 'සිං' },
                { code: 'ta', label: 'தமி' },
                { code: 'en', label: 'EN' },
              ] as const
            ).map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => onChangeLanguage(lang.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-amber-500 text-stone-950 shadow-sm'
                      : 'text-stone-200 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          {onAuthAction && !authLoading && (
            <button
              onClick={onAuthAction}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-black/45 hover:bg-black/65 backdrop-blur-xl border border-white/20 hover:border-amber-400/70 text-xs font-bold text-white shadow-lg transition shrink-0"
            >
              {isAuthenticated ? (
                <>
                  <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                  <span>My Dashboard</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-amber-300" />
                  <span>Sign in</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Clean Hero + 4 Role Cards */}
      <main className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 flex flex-col items-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-center mb-8 sm:mb-10 drop-shadow-sm animate-fade-up-1">
          {t.tagline}
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {roles.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => onSelectRoleAndEnter(item.id)}
              style={{ animationDelay: `${0.08 * (idx + 1)}s` }}
              className="group text-left rounded-3xl p-5 bg-stone-950/60 hover:bg-stone-950/80 backdrop-blur-xl border border-white/20 hover:border-amber-400/80 shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5 animate-fade-up-1"
            >
              <div className="space-y-3">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.accent} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}
                >
                  {item.icon}
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-white">{item.title}</h2>
                  <p className="text-xs text-stone-200/85 mt-1">{item.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center justify-end text-amber-300 group-hover:text-amber-200">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </main>

      <div className="h-6" />
    </div>
  );
};
