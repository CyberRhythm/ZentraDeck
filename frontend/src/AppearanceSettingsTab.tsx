import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Layout,
  RotateCcw,
  Terminal as TerminalIcon,
  Type,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { main } from '../wailsjs/go/models';
import { getV05Strings } from './v05I18n';
import { getV09Strings } from './v09I18n';
import SeasonalLogo, { type SeasonalIconVariant } from './SeasonalLogo';
import { UI_SHELLS, normalizeShellId, type UiShellId } from './shells/types';
import {
  TERMINAL_FONTS,
  TERMINAL_THEMES,
  getTerminalThemePreset,
  resolveTerminalFontFamily,
  type TerminalCursorStyle,
  extractCustomFontName,
  isCustomTerminalFont,
  makeCustomTerminalFontId,
  sanitizeCustomFontDraft,
  sanitizeCustomFontName,
} from './terminalThemes';

interface AppearanceSettingsTabProps {
  settings: main.AppSettings;
  onUpdateSettings: (patch: Partial<main.AppSettings>) => void;
  onReopenWelcome: () => void;
  seasonalVariant?: SeasonalIconVariant;
  seasonalDaysRemaining?: number;
  onPreviewSnow?: () => void;
}

function MiniShellThumb({ id }: { id: UiShellId }) {
  if (id === 'bento') {
    return (
      <div className="flex h-14 w-full flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0c0d11] p-1.5">
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-8 rounded-full bg-[#1f222e]" />
          <div className="h-1.5 w-1.5 rounded-full bg-lime-400" />
        </div>
        <div className="grid grid-cols-12 gap-1">
          <div className="col-span-5 h-5 rounded-md bg-[#26204a]" />
          <div className="col-span-7 flex items-center justify-around rounded-md bg-[#161820] px-1">
            <span className="h-3 w-3 rounded-full border border-lime-400" />
            <span className="h-3 w-3 rounded-full border border-sky-400" />
            <span className="h-3 w-3 rounded-full border border-purple-400" />
          </div>
        </div>
        <div className="mx-auto h-1.5 w-12 rounded-full bg-lime-400/80" />
      </div>
    );
  }
  if (id === 'cockpit') {
    return (
      <div className="flex h-14 w-full flex-col overflow-hidden border border-[#2b303b] bg-[#0a0b0d]">
        <div className="flex h-2.5 border-b border-[#232730] bg-[#101216]">
          <div className="w-3 border-e border-[#232730] bg-amber-500/25" />
          <div className="w-6 border-e border-t border-t-amber-500 border-e-[#232730] bg-[#0a0b0d]" />
        </div>
        <div className="flex flex-1">
          <div className="w-3 border-e border-[#232730] bg-[#101216]" />
          <div className="grid flex-1 grid-cols-3 gap-px bg-[#232730] p-1">
            <div className="bg-[#12151b]" />
            <div className="bg-[#12151b]" />
            <div className="bg-[#12151b]" />
          </div>
        </div>
        <div className="h-1.5 border-t border-[#232730] bg-[#101216]" />
      </div>
    );
  }
  if (id === 'atelier') {
    return (
      <div className="flex h-14 w-full flex-col overflow-hidden rounded-lg border border-[#cfc9bc] bg-[#ece9e2]">
        <div className="flex h-3 items-center justify-center border-b border-[#d6d1c6] bg-[#f5f3ee]">
          <div className="h-1.5 w-10 rounded bg-slate-200" />
        </div>
        <div className="flex flex-1">
          <div className="w-6 border-e border-slate-200 bg-[#e3dfd6] p-1">
            <div className="h-1.5 w-full rounded bg-[#0f766e]" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1 p-1">
            <div className="rounded bg-[#f9f7f3]" />
            <div className="rounded bg-[#f9f7f3]" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-14 w-full overflow-hidden rounded-lg border border-white/10 bg-[#090d16]">
      <div className="w-6 border-e border-white/10 bg-slate-950 p-1">
        <div className="h-1.5 w-full rounded bg-cyan-400/70" />
      </div>
      <div className="flex flex-1 flex-col p-1 gap-1">
        <div className="h-2 rounded bg-slate-900" />
        <div className="flex-1 rounded bg-slate-900/70" />
      </div>
    </div>
  );
}

export default function AppearanceSettingsTab({
  settings,
  onUpdateSettings,
  onReopenWelcome, seasonalVariant = 'normal', seasonalDaysRemaining = 0, onPreviewSnow }: AppearanceSettingsTabProps) {
  const v5 = getV05Strings(settings.language);
  const v9 = getV09Strings((settings.language || 'en') as any);
  const activeShell = normalizeShellId(settings.uiTheme);
  const activeTerm = useMemo(
    () => getTerminalThemePreset(settings.terminalTheme),
    [settings.terminalTheme]
  );
  const activeFontSize =
    settings.terminalFontSize >= 10 && settings.terminalFontSize <= 24
      ? settings.terminalFontSize
      : 13;
  const activeCursor: TerminalCursorStyle =
    settings.terminalCursor === 'block' || settings.terminalCursor === 'underline'
      ? settings.terminalCursor
      : 'bar';
  const previewFontFamily = useMemo(
    () => resolveTerminalFontFamily(settings.terminalFont, '"JetBrains Mono", Consolas, monospace'),
    [settings.terminalFont]
  );
  const [customFontDraft, setCustomFontDraft] = useState(() =>
    extractCustomFontName(settings.terminalFont)
  );
  useEffect(() => {
    const incoming = extractCustomFontName(settings.terminalFont);
    setCustomFontDraft((prev) => (prev.trim() === incoming ? prev : incoming));
  }, [settings.terminalFont]);

  const tt = activeTerm.theme;

  return (
    <div className="space-y-4">
      {/* UI Shell Architecture Selector */}
      <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layout className="h-4 w-4 text-cyan-400" />
            <div>
              <h3 className="text-xs font-semibold text-white">
                {v5.interfaceArchTitle}
              </h3>
              <p className="text-[11px] text-slate-400">
                {v5.interfaceArchDesc}
              </p>
            </div>
          </div>
          <span className="hidden rounded border border-white/10 bg-slate-950/60 px-2 py-0.5 font-mono text-[10px] text-slate-300 sm:inline">
            {activeShell}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {UI_SHELLS.map((shell) => {
            const selected = shell.id === activeShell;
            return (
              <button
                key={shell.id}
                type="button"
                onClick={() => onUpdateSettings({ uiTheme: shell.id })}
                className={`flex cursor-pointer flex-col overflow-hidden rounded-xl border p-2 text-start transition ${
                  selected
                    ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/50'
                    : 'border-white/10 bg-slate-950/35 hover:border-white/25'
                }`}
              >
                <div data-shell-preserve="true" className="w-full"><MiniShellThumb id={shell.id} /></div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <span className="truncate text-[11px] font-semibold text-white">{shell.name}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-400" />}
                </div>
                <span className="mt-0.5 truncate text-[9px] text-slate-400">{shell.layoutTag}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Terminal Palette (Termius-style) */}
      <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TerminalIcon className="h-4 w-4 text-cyan-400" />
            <div>
              <h3 className="text-xs font-semibold text-white">
                {v5.terminalThemeTitle}
              </h3>
              <p className="text-[11px] text-slate-400">
                {v5.terminalThemeDesc}
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] text-slate-400">{activeTerm.name}</span>
        </div>

        <div
          dir="ltr"
          data-terminal-surface="true"
          className="overflow-hidden rounded-lg border border-white/10 p-3 leading-relaxed"
          style={{
            backgroundColor: tt.background,
            color: tt.foreground,
            fontFamily: previewFontFamily,
            fontSize: `${activeFontSize}px`,
          }}
        >
          <div>
            <span style={{ color: tt.green }}>root@zentra-node</span>
            <span>:</span>
            <span style={{ color: tt.blue }}>/etc/nginx</span>
            <span>$ ls -la</span>
          </div>
          <div className="mt-0.5 flex flex-wrap gap-3 text-[0.92em]">
            <span style={{ color: tt.cyan }}>nginx.conf</span>
            <span style={{ color: tt.yellow }}>sites-enabled/</span>
            <span style={{ color: tt.magenta }}>ssl-certs/</span>
            <span style={{ color: tt.red }}>error.log</span>
          </div>
          <div className="mt-1 flex items-center">
            <span style={{ color: tt.green }}>root@zentra-node</span>
            <span>:</span>
            <span style={{ color: tt.blue }}>/etc/nginx</span>
            <span>$ </span>
            {activeCursor === 'block' && (
              <span
                className="ml-1 inline-block h-[1.05em] w-[0.55em]"
                style={{ backgroundColor: tt.cursor }}
              />
            )}
            {activeCursor === 'bar' && (
              <span
                className="ml-1 inline-block h-[1.1em] w-[2px]"
                style={{ backgroundColor: tt.cursor }}
              />
            )}
            {activeCursor === 'underline' && (
              <span
                className="ml-1 inline-block h-[2px] w-[0.6em] self-end"
                style={{ backgroundColor: tt.cursor }}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {TERMINAL_THEMES.map((preset) => {
            const isSelected = preset.id === activeTerm.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdateSettings({ terminalTheme: preset.id })}
                className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-lg border p-2 text-start transition ${
                  isSelected
                    ? 'border-cyan-400 ring-1 ring-cyan-400/60'
                    : 'border-white/10 hover:border-white/30'
                }`}
                data-shell-preserve="true" style={{ backgroundColor: preset.theme.background }}
              >
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.red }} />
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.green }} />
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.blue }} />
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.yellow }} />
                </div>
                <span
                  className="w-full truncate text-[10px] font-medium"
                  style={{ color: preset.theme.foreground }}
                >
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Terminal Typography & Cursor */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
            <Type className="h-3.5 w-3.5 text-cyan-400" />
            {v5.terminalFontLabel}
          </label>
          <select
            value={isCustomTerminalFont(settings.terminalFont) ? 'custom' : (settings.terminalFont || 'auto')}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'custom') {
                const nextId = makeCustomTerminalFontId(customFontDraft || extractCustomFontName(settings.terminalFont));
                onUpdateSettings({ terminalFont: nextId });
              } else {
                onUpdateSettings({ terminalFont: val });
              }
            }}
            className="w-full rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-400"
          >
            {TERMINAL_FONTS.map((f) => (
              <option key={f.id} value={f.id} className="bg-slate-900 text-white">
                {f.label}
              </option>
            ))}
          </select>
          {isCustomTerminalFont(settings.terminalFont) && (
            <div className="space-y-1 pt-1">
              <input
                type="text"
                maxLength={64}
                value={customFontDraft}
                onChange={(e) => {
                  const draft = sanitizeCustomFontDraft(e.target.value);
                  setCustomFontDraft(draft);
                  onUpdateSettings({ terminalFont: makeCustomTerminalFontId(draft) });
                }}
                onBlur={() => setCustomFontDraft(sanitizeCustomFontName(customFontDraft))}
                placeholder="e.g. MesloLGS NF"
                aria-label="Custom system terminal font name"
                className="w-full rounded-lg border border-cyan-400/30 bg-slate-950/80 px-2.5 py-1.5 font-mono text-[11px] text-cyan-100 placeholder-slate-500 outline-none focus:border-cyan-400"
              />
              <p className="text-[10px] leading-relaxed text-slate-500">
                Local system font (e.g. MesloLGS NF, JetBrainsMono Nerd Font). Symbols Nerd Font Mono fallback is bundled offline.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-medium text-slate-300">
            {v5.fontSizeLabel.replace('{n}', String(activeFontSize))}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={10}
              max={22}
              value={activeFontSize}
              onChange={(e) => onUpdateSettings({ terminalFontSize: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-medium text-slate-300">
            {v5.cursorStyleLabel}
          </label>
          <div className="grid grid-cols-3 gap-1">
            {(['bar', 'block', 'underline'] as TerminalCursorStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onUpdateSettings({ terminalCursor: style })}
                className={`cursor-pointer truncate rounded-lg border px-1.5 py-1.5 text-[10px] font-medium capitalize transition ${
                  activeCursor === style
                    ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                    : 'border-white/10 bg-slate-950/40 text-slate-400 hover:text-white'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Holiday Snowfall & Seasonal VLC-Style Icon */}
      <div className="space-y-3 rounded-xl border border-sky-400/20 bg-gradient-to-br from-sky-500/[0.06] via-white/[0.02] to-indigo-500/[0.06] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Snowflake className="h-4 w-4 text-sky-300" />
            <span>{v9.festiveSectionTitle}</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium text-sky-200">
            <Sparkles className="h-2.5 w-2.5" />
            {v9.seasonalOfflineBadge}
          </span>
        </div>

        {/* Idle Christmas Snowfall toggle + live preview */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-950/45 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-white">{v9.snowToggleLabel}</div>
            <div className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{v9.snowToggleDesc}</div>
          </div>
          <div className="flex items-center gap-2">
            {onPreviewSnow && (
              <button
                type="button"
                onClick={onPreviewSnow}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 hover:text-white"
              >
                <Snowflake className="h-3.5 w-3.5" />
                <span>{v9.snowPreviewBtn}</span>
              </button>
            )}
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.snowEnabled !== false}
                onChange={(e) => onUpdateSettings({ snowEnabled: e.target.checked, snowPrefsInit: true })}
                className="peer sr-only"
              />
              <div className="h-5 w-9 rounded-full bg-slate-700 transition peer-checked:bg-sky-400 after:absolute after:top-0.5 after:start-[2px] after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-4" />
            </label>
          </div>
        </div>

        {/* Seasonal App Icon (VLC-style 30-day cycle) */}
        <div className="space-y-2 rounded-lg border border-white/10 bg-slate-950/45 px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/90">
                <SeasonalLogo variant={seasonalVariant} size={24} />
              </div>
              <div>
                <div className="text-xs font-medium text-white">{v9.seasonalIconLabel}</div>
                <div className="text-[11px] text-slate-400">{v9.seasonalIconDesc}</div>
              </div>
            </div>
            {seasonalDaysRemaining > 0 && (
              <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {v9.seasonalDaysLeft.replace('{d}', String(seasonalDaysRemaining))}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(
              [
                { id: 'auto', label: v9.seasonalAuto },
                { id: 'santa', label: v9.seasonalSanta },
                { id: 'snowy', label: v9.seasonalSnowy },
                { id: 'normal', label: v9.seasonalClassic },
              ] as const
            ).map((opt) => {
              const active = (settings.seasonalIconMode || 'auto') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ seasonalIconMode: opt.id })}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reopen Welcome Screen */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
        <div>
          <div className="text-xs font-medium text-white">
            {v5.reopenWelcomeTitle}
          </div>
          <div className="text-[11px] text-slate-400">
            {v5.reopenWelcomeDesc}
          </div>
        </div>
        <button
          type="button"
          onClick={onReopenWelcome}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/60 px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{v5.openBtn}</span>
        </button>
      </div>
    </div>
  );
}