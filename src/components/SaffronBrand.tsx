import React from 'react';
import saffronLogo from '../../icon.jpg';

interface BrandProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  highContrast?: boolean;
}

export const SaffronMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <img
    src={saffronLogo}
    alt="Saffron logo"
    className={`${className} rounded-xl object-cover object-center shrink-0 border border-stone-200/80 dark:border-stone-700 shadow-xs`}
  />
);

export const SaffronBrand: React.FC<BrandProps> = ({
  size = 'md',
  showTagline = false,
  highContrast = false,
}) => {
  const titleClass =
    size === 'lg'
      ? 'text-2xl font-extrabold tracking-tight'
      : size === 'sm'
      ? 'text-base font-extrabold tracking-tight'
      : 'text-lg font-extrabold tracking-tight';

  return (
    <div className="flex items-center gap-2.5">
      <SaffronMark className={size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11'} />
      <div>
        <span
          className={`${titleClass} ${
            highContrast ? 'text-black' : 'text-stone-900 dark:text-stone-100'
          }`}
        >
          Saffron
        </span>
        {showTagline && (
          <p
            className={`text-[11px] leading-tight ${
              highContrast ? 'text-black font-medium' : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            Every meal has a window.
          </p>
        )}
      </div>
    </div>
  );
};
