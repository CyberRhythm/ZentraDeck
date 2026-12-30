import React, { useEffect, useState } from 'react';
import { Minus, Maximize2, Minimize2, X, Sparkles, Snowflake } from 'lucide-react';
import {
  Quit,
  WindowIsMaximised,
  WindowMinimise,
  WindowToggleMaximise,
} from '../wailsjs/runtime/runtime';
import type { UiShellId } from './shells/types';
import SeasonalLogo, { type SeasonalIconVariant } from './SeasonalLogo';

interface CustomTitlebarProps {
  shellId: UiShellId;
  appVersion: string;
  seasonalVariant: SeasonalIconVariant;
  subtitle?: string;
  snowActiveHint?: boolean;
  onOpenAboutUpdates?: () => void;
  onTriggerSnowPreview?: () => void;
}

const CustomTitlebar: React.FC<CustomTitlebarProps> = ({
  shellId,
  appVersion,
  seasonalVariant,
  subtitle,
  snowActiveHint,
  onOpenAboutUpdates,
  onTriggerSnowPreview,
}) => {
  const [isMaximised, setIsMaximised] = useState(false);

  useEffect(() => {
    let alive = true;
    const sync = () => {
      try {
        WindowIsMaximised()
          .then((v) => {
            if (alive) setIsMaximised(Boolean(v));
          })
          .catch(() => {});
      } catch {
        // running outside Wails runtime
      }
    };
    sync();
    window.addEventListener('resize', sync);
    return () => {
      alive = false;
      window.removeEventListener('resize', sync);
    };
  }, []);

  const handleMinimize = () => {
    try {
      WindowMinimise();
    } catch {}
  };

  const handleToggleMax = () => {
    try {
      WindowToggleMaximise();
      window.setTimeout(() => {
        WindowIsMaximised().then((v) => setIsMaximised(Boolean(v))).catch(() => {});
      }, 60);
    } catch {}
  };

  const handleClose = () => {
    try {
      Quit();
    } catch {}
  };

  // Theme-matched styling for all 4 shells
  const styleByShell: Record<
    UiShellId,
    {
      bar: string;
      brandText: string;
      badge: string;
      subText: string;
      ctrlBtn: string;
      closeBtn: string;
      accentGlow: string;
    }
  > = {
    bento: {
      bar: 'border-b border-white/[0.07] bg-gradient-to-r from-[#0c0f17] via-[#111522] to-[#0c0f17] text-zinc-100',
      brandText: 'font-semibold tracking-tight text-white',
      badge: 'rounded-full border border-lime-400/30 bg-lime-400/12 text-lime-300 hover:bg-lime-400/20',
      subText: 'text-zinc-400',
      ctrlBtn: 'rounded-full text-zinc-400 hover:bg-white/10 hover:text-white',
      closeBtn: 'rounded-full text-zinc-400 hover:bg-rose-500/85 hover:text-white',
      accentGlow: 'via-lime-400/35',
    },
    cockpit: {
      bar: 'border-b border-amber-500/20 bg-[#08090c] text-zinc-100',
      brandText: 'font-mono text-xs font-bold tracking-[0.14em] uppercase text-amber-100',
      badge: 'rounded-[3px] border border-amber-400/35 bg-amber-500/12 font-mono text-amber-300 hover:bg-amber-500/25',
      subText: 'font-mono text-[10px] tracking-wider text-zinc-500',
      ctrlBtn: 'rounded-[3px] text-zinc-400 hover:bg-amber-500/15 hover:text-amber-200',
      closeBtn: 'rounded-[3px] text-zinc-400 hover:bg-rose-600 hover:text-white',
      accentGlow: 'via-amber-400/45',
    },
    atelier: {
      bar: 'border-b border-[#d9d4c7] bg-gradient-to-r from-[#efeae0] via-[#f6f3ec] to-[#efeae0] text-[#1c1917]',
      brandText: 'font-semibold tracking-tight text-[#1c1917]',
      badge: 'rounded-full border border-teal-700/20 bg-teal-700/10 text-teal-800 hover:bg-teal-700/15',
      subText: 'text-[#78716c]',
      ctrlBtn: 'rounded-lg text-[#57534e] hover:bg-black/[0.07] hover:text-[#1c1917]',
      closeBtn: 'rounded-lg text-[#57534e] hover:bg-rose-500 hover:text-white',
      accentGlow: 'via-teal-600/30',
    },
    original: {
      bar: 'border-b border-cyan-400/15 bg-gradient-to-r from-[#070b14] via-[#0c1424] to-[#070b14] text-slate-100',
      brandText: 'font-bold tracking-tight text-white',
      badge: 'rounded-md border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20',
      subText: 'text-slate-400',
      ctrlBtn: 'rounded-lg text-slate-400 hover:bg-white/10 hover:text-white',
      closeBtn: 'rounded-lg text-slate-400 hover:bg-rose-500/90 hover:text-white',
      accentGlow: 'via-cyan-400/40',
    },
  };

  const st = styleByShell[shellId] || styleByShell.bento;
  const dragStyle = { ['--wails-draggable' as any]: 'drag' } as React.CSSProperties;
  const noDragStyle = { ['--wails-draggable' as any]: 'no-drag' } as React.CSSProperties;

  return (
    <div
      dir="ltr"
      onDoubleClick={handleToggleMax}
      style={dragStyle}
      className={`relative z-[70] flex h-9 shrink-0 items-center justify-between px-3 select-none ${st.bar}`}
    >
      {/* Subtle top shimmer accent line matching theme */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent ${st.accentGlow} to-transparent`}
      />

      {/* Left: Seasonal Logo + Brand + Version */}
      <div className="flex items-center gap-2">
        <SeasonalLogo variant={seasonalVariant} size={20} />
        <span className={`text-xs ${st.brandText}`}>ZentraDeck</span>
        <button
          type="button"
          style={noDragStyle}
          onClick={(e) => {
            e.stopPropagation();
            onOpenAboutUpdates?.();
          }}
          className={`cursor-pointer px-1.5 py-0.5 text-[10px] font-semibold transition ${st.badge}`}
          title="Version & Optional Update Check"
        >
          {appVersion}
        </button>
        {seasonalVariant !== 'normal' && (
          <span
            className={`hidden items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium sm:inline-flex ${
              shellId === 'atelier'
                ? 'bg-sky-600/10 text-sky-800'
                : 'bg-sky-400/10 text-sky-200'
            }`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            Holiday
          </span>
        )}
      </div>

      {/* Center: Subtle context subtitle (draggable) */}
      {subtitle && (
        <div className={`pointer-events-none hidden max-w-[38%] truncate text-[11px] md:block ${st.subText}`}>
          {subtitle}
        </div>
      )}

      {/* Right: Optional Snow preview chip + Window Controls */}
      <div className="flex items-center gap-1" style={noDragStyle}>
        {snowActiveHint && onTriggerSnowPreview && (
          <button
            type="button"
            onClick={onTriggerSnowPreview}
            title="Snowfall preview"
            className={`me-1 flex h-6 w-6 cursor-pointer items-center justify-center transition ${st.ctrlBtn}`}
          >
            <Snowflake className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={handleMinimize}
          aria-label="Minimize"
          className={`flex h-7 w-7 cursor-pointer items-center justify-center transition ${st.ctrlBtn}`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleToggleMax}
          aria-label={isMaximised ? 'Restore' : 'Maximize'}
          className={`flex h-7 w-7 cursor-pointer items-center justify-center transition ${st.ctrlBtn}`}
        >
          {isMaximised ? (
            <Minimize2 className="h-3 w-3" />
          ) : (
            <Maximize2 className="h-3 w-3" />
          )}
        </button>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className={`flex h-7 w-7 cursor-pointer items-center justify-center transition ${st.closeBtn}`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export default CustomTitlebar;
