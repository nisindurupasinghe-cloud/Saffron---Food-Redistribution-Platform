import React, { useState } from 'react';
import saffronLogo from '../../icon.jpg';

interface SplashScreenProps {
  onEnter: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnter }) => {
  const [exiting, setExiting] = useState(false);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 420);
  };

  return (
    <div
      onClick={handleEnter}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleEnter();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Enter Saffron"
      className={`relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-6 select-none cursor-pointer transition-all duration-500 bg-gradient-to-br from-black via-[#0B0A09] to-[#1A130D] text-stone-100 ${
        exiting ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle Ambient Animated Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl animate-splash-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-500/12 blur-3xl animate-splash-glow"
        style={{ animationDelay: '1.6s' }}
      />

      {/* Centered Logo + Name Only */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex items-center justify-center animate-fade-up-1">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2.8rem] border border-dashed border-amber-400/40 animate-spin-slow"
          />
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2.4rem] bg-gradient-to-tr from-amber-500/30 via-orange-500/20 to-emerald-500/25 blur-2xl animate-splash-glow"
          />
          <div className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-[2.4rem] p-2 bg-stone-950/90 border border-amber-400/30 shadow-[0_20px_70px_rgba(245,158,11,0.2)] animate-splash-float">
            <img
              src={saffronLogo}
              alt="Saffron logo"
              className="w-full h-full rounded-[1.9rem] object-cover object-center"
            />
          </div>
        </div>

        <h1 className="mt-8 text-5xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-amber-300 via-orange-400 to-emerald-400 bg-clip-text text-transparent animate-fade-up-2">
          Saffron
        </h1>
      </div>
    </div>
  );
};
