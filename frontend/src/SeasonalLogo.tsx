import React from 'react';
import zentraLogo from './assets/images/zentradeck-logo.png';

export type SeasonalIconVariant = 'normal' | 'santa' | 'snowy';

interface SeasonalLogoProps {
  variant?: SeasonalIconVariant | string;
  size?: number;
  className?: string;
}

const SeasonalLogo: React.FC<SeasonalLogoProps> = ({
  variant = 'normal',
  size = 24,
  className = '',
}) => {
  const mode: SeasonalIconVariant =
    variant === 'santa' || variant === 'snowy' ? variant : 'normal';

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={zentraLogo}
        alt="ZentraDeck"
        draggable={false}
        className="h-full w-full rounded-md object-contain"
        style={
          mode === 'santa'
            ? { transform: 'translateY(1px) scale(0.92)' }
            : undefined
        }
      />

      {mode === 'santa' && (
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -top-[34%] -left-[12%] h-[92%] w-[124%] overflow-visible drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M11 32 C16 12, 34 5, 49 14 C53 16, 56 21, 56 25 C50 23, 44 24, 41 29 C32 25, 20 26, 11 32 Z"
            fill="#e11d48"
          />
          <path
            d="M36 9 C44 10, 52 15, 55 24 C50 22, 45 22, 41 25 C40 18, 39 13, 36 9 Z"
            fill="#be123c"
          />
          <path
            d="M8 31 C18 25, 34 25, 44 30 C46 31, 46 35, 42 36 C32 33, 20 33, 10 36 C7 36, 6 33, 8 31 Z"
            fill="#f8fafc"
          />
          <circle cx="56" cy="26" r="5.4" fill="#ffffff" />
          <circle cx="55" cy="25" r="2.2" fill="#e2e8f0" opacity="0.65" />
        </svg>
      )}

      {mode === 'snowy' && (
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -inset-[14%] h-[128%] w-[128%] overflow-visible drop-shadow-[0_1px_2px_rgba(14,165,233,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M10 15 C14 8, 22 9, 26 12 C31 7, 40 7, 44 12 C49 9, 55 11, 56 16 C51 19, 46 18, 42 20 C37 17, 30 21, 24 18 C18 20, 13 19, 10 15 Z"
            fill="#f8fafc"
          />
          <path
            d="M14 16 C22 19, 34 19, 52 16"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <g stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round">
            <line x1="9" y1="45" x2="9" y2="55" />
            <line x1="4" y1="50" x2="14" y2="50" />
            <line x1="55" y1="43" x2="55" y2="51" />
            <line x1="51" y1="47" x2="59" y2="47" />
          </g>
          <circle cx="55" cy="11" r="2.4" fill="#e0f2fe" />
          <circle cx="10" cy="28" r="1.8" fill="#ffffff" opacity="0.9" />
          <circle cx="54" cy="31" r="1.6" fill="#bae6fd" opacity="0.9" />
        </svg>
      )}
    </span>
  );
};

export default SeasonalLogo;
