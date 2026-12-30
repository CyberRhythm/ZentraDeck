import { useMemo, useState, type ReactNode, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Layout,
  ShieldCheck,
  Terminal as TerminalIcon,
  Type,
} from 'lucide-react';
import zentraLogo from './assets/images/zentradeck-logo.png';
import { LANGUAGES } from './i18n';
import { getV05Strings } from './v05I18n';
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

interface WelcomeOnboardingProps {
  appVersion: string;
  language: string;
  uiTheme: string;
  terminalTheme: string;
  terminalFont: string;
  terminalFontSize: number;
  terminalCursor: TerminalCursorStyle;
  onSelectLanguage: (lang: string) => void;
  onSelectUiTheme: (shellId: UiShellId) => void;
  onSelectTerminalTheme: (termThemeId: string) => void;
  onSelectTerminalFont: (fontId: string) => void;
  onSelectTerminalFontSize: (size: number) => void;
  onSelectTerminalCursor: (cursor: TerminalCursorStyle) => void;
  onComplete: () => void;
}

function ShellWireframe({ id }: { id: UiShellId }) {
  if (id === 'bento') {
    return (
      <div className="relative flex h-32 w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0c0d11] p-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full bg-lime-400" />
            <div className="h-3 w-16 rounded-full bg-[#1d202b]" />
          </div>
          <div className="flex gap-1">
            <div className="h-3 w-3 rounded-full bg-[#1d202b]" />
            <div className="h-3 w-3 rounded-full bg-[#1d202b]" />
          </div>
        </div>
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-5 h-12 rounded-xl bg-gradient-to-br from-[#2a2254] to-[#171925] p-1.5">
            <div className="h-1.5 w-8 rounded-full bg-lime-400" />
            <div className="mt-2 h-1.5 w-12 rounded-full bg-white/30" />
          </div>
          <div className="col-span-7 grid grid-cols-3 gap-1 rounded-xl bg-[#161820] p-1.5">
            <div className="flex items-center justify-center">
              <div className="h-6 w-6 rounded-full border-2 border-lime-400" />
            </div>
            <div className="flex items-center justify-center">
              <div className="h-6 w-6 rounded-full border-2 border-sky-400" />
            </div>
            <div className="flex items-center justify-center">
              <div className="h-6 w-6 rounded-full border-2 border-purple-400" />
            </div>
          </div>
        </div>
        <div className="mx-auto flex items-center gap-1 rounded-full border border-white/10 bg-[#171a24] px-2 py-1">
          <div className="h-2.5 w-8 rounded-full bg-lime-400" />
          <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <div className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </div>
      </div>
    );
  }

  if (id === 'cockpit') {
    return (
      <div className="flex h-32 w-full flex-col overflow-hidden border border-[#2a2f3a] bg-[#0a0b0d]">
        {/* Top IDE Server Tabs */}
        <div className="flex h-4 items-stretch border-b border-[#232730] bg-[#101216]">
          <div className="w-5 border-e border-[#232730] bg-amber-500/20" />
          <div className="w-12 border-e border-t border-t-amber-500 border-e-[#232730] bg-[#0a0b0d]" />
          <div className="w-10 border-e border-[#232730]" />
          <div className="w-10 border-e border-[#232730]" />
        </div>
        <div className="flex min-h-0 flex-1">
          {/* Left Slim Icon Rail */}
          <div className="flex w-5 flex-col items-center gap-1.5 border-e border-[#232730] bg-[#101216] py-2">
            <div className="h-2 w-2 bg-amber-400" />
            <div className="h-2 w-2 bg-zinc-600" />
            <div className="h-2 w-2 bg-zinc-600" />
          </div>
          {/* Dense Matrix */}
          <div className="grid flex-1 grid-cols-4 gap-px bg-[#232730] p-1.5">
            <div className="bg-[#12151b] p-1">
              <div className="h-1 w-full bg-amber-500" />
            </div>
            <div className="bg-[#12151b] p-1">
              <div className="h-1 w-3/4 bg-sky-400" />
            </div>
            <div className="bg-[#12151b] p-1">
              <div className="h-1 w-2/3 bg-emerald-400" />
            </div>
            <div className="bg-[#12151b] p-1">
              <div className="h-1 w-1/2 bg-zinc-500" />
            </div>
            <div className="col-span-4 bg-[#12151b]" />
          </div>
        </div>
        {/* Bottom Telemetry Bar */}
        <div className="h-3 border-t border-[#232730] bg-[#101216]" />
      </div>
    );
  }

  if (id === 'atelier') {
    return (
      <div className="flex h-32 w-full flex-col overflow-hidden rounded-xl border border-[#cfc9bc] bg-[#ece9e2]">
        {/* Top Segmented Bar */}
        <div className="flex h-6 items-center justify-between border-b border-[#d6d1c6] bg-[#f5f3ee] px-2">
          <div className="h-2.5 w-2.5 rounded bg-[#0f766e]" />
          <div className="flex gap-1 rounded-md bg-[#e6e2d9] p-0.5">
            <div className="h-2 w-7 rounded bg-white shadow-xs" />
            <div className="h-2 w-6 rounded bg-transparent" />
            <div className="h-2 w-6 rounded bg-transparent" />
          </div>
          <div className="h-2.5 w-5 rounded bg-slate-200" />
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="flex w-14 flex-col gap-1 border-e border-slate-200 bg-[#e3dfd6] p-1.5">
            <div className="h-2.5 w-full rounded bg-white" />
            <div className="h-3 w-full rounded bg-[#0f766e]" />
            <div className="h-2.5 w-full rounded bg-slate-200" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1.5 p-2">
            <div className="rounded-lg border border-[#d6d1c6] bg-[#f9f7f3]" />
            <div className="rounded-lg border border-[#d6d1c6] bg-[#f9f7f3]" />
            <div className="rounded-lg border border-[#d6d1c6] bg-[#f9f7f3]" />
            <div className="col-span-3 rounded-lg border border-[#d6d1c6] bg-[#f9f7f3]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-32 w-full overflow-hidden rounded-xl border border-white/10 bg-[#090d16]">
      <div className="flex w-14 flex-col gap-1.5 border-e border-white/10 bg-slate-950/90 p-2">
        <div className="h-2.5 w-8 rounded bg-cyan-400/70" />
        <div className="h-3 w-full rounded bg-indigo-500/35" />
        <div className="h-2.5 w-full rounded bg-white/10" />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="h-5 border-b border-white/10 bg-slate-950/70" />
        <div className="grid flex-1 grid-cols-2 gap-1.5 p-2">
          <div className="rounded-lg border border-white/10 bg-slate-900/70" />
          <div className="rounded-lg border border-white/10 bg-slate-900/70" />
          <div className="col-span-2 rounded-lg border border-white/10 bg-slate-900/70" />
        </div>
      </div>
    </div>
  );
}

export default function WelcomeOnboarding({
  appVersion,
  language,
  uiTheme,
  terminalTheme,
  terminalFont,
  terminalFontSize,
  terminalCursor,
  onSelectLanguage,
  onSelectUiTheme,
  onSelectTerminalTheme,
  onSelectTerminalFont,
  onSelectTerminalFontSize,
  onSelectTerminalCursor,
  onComplete,
}: WelcomeOnboardingProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const isFa = language === 'fa';
  const v5 = getV05Strings(language);
  const activeShell = normalizeShellId(uiTheme);
  const activeTerm = useMemo(() => getTerminalThemePreset(terminalTheme), [terminalTheme]);
  const previewFont = useMemo(
    () => resolveTerminalFontFamily(terminalFont, '"JetBrains Mono", Consolas, monospace'),
    [terminalFont]
  );
  const [customFontDraft, setCustomFontDraft] = useState(() =>
    extractCustomFontName(terminalFont)
  );
  useEffect(() => {
    const incoming = extractCustomFontName(terminalFont);
    setCustomFontDraft((prev) => (prev.trim() === incoming ? prev : incoming));
  }, [terminalFont]);

  const steps: { num: 1 | 2 | 3; label: string; icon: ReactNode }[] = [
    { num: 1, label: v5.stepLanguage, icon: <Globe className="h-3.5 w-3.5" /> },
    { num: 2, label: v5.stepInterface, icon: <Layout className="h-3.5 w-3.5" /> },
    { num: 3, label: v5.stepTerminal, icon: <TerminalIcon className="h-3.5 w-3.5" /> },
  ];

  const tt = activeTerm.theme;

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#0a0c11] text-zinc-100"
    >
      {/* Top Stepper Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0f1219] px-6 py-3.5">
        <div className="flex items-center gap-3">
          <img
            src={zentraLogo}
            alt="ZentraDeck"
            className="h-8 w-8 rounded-xl object-contain"
          />
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-white">ZentraDeck</span>
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              v{appVersion}
            </span>
          </div>
        </div>

        {/* Clickable 3-Step Pills */}
        <div className="flex items-center gap-1.5">
          {steps.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-zinc-950'
                    : done
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.icon}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-zinc-400 md:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>{v5.offlineBadge}</span>
        </div>
      </header>

      {/* Main Step Stage */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-6">
        {/* STEP 1: WELCOME & LANGUAGE */}
        {step === 1 && (
          <div className="w-full max-w-3xl space-y-8 text-center">
            <div className="flex flex-col items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/12 bg-[#141824] p-3 shadow-2xl">
                <img
                  src={zentraLogo}
                  alt="ZentraDeck"
                  className="h-full w-full object-contain"
                />
              </div>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white">
                {v5.welcomeTitle}
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-400">
                {v5.welcomeSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {LANGUAGES.map((lang) => {
                const selected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onSelectLanguage(lang.code)}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-start text-xs font-semibold transition ${
                      selected
                        ? 'border-white bg-white text-zinc-950 shadow-lg'
                        : 'border-white/10 bg-[#121620] text-zinc-200 hover:border-white/25 hover:bg-[#171c28]'
                    }`}
                  >
                    <span className="truncate">{lang.name}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: CHOOSE UI ARCHITECTURE */}
        {step === 2 && (
          <div className="w-full max-w-5xl space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                {v5.chooseInterfaceTitle}
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                {v5.chooseInterfaceSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {UI_SHELLS.map((shell) => {
                const selected = shell.id === activeShell;
                return (
                  <button
                    key={shell.id}
                    type="button"
                    onClick={() => onSelectUiTheme(shell.id)}
                    className={`flex cursor-pointer flex-col justify-between rounded-3xl border p-4 text-start transition ${
                      selected
                        ? 'border-white bg-[#171c28] ring-2 ring-white/80'
                        : 'border-white/10 bg-[#11141d] hover:border-white/25'
                    }`}
                  >
                    <div>
                      <ShellWireframe id={shell.id} />
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-sm font-bold text-white">{shell.name}</span>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-zinc-950">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-zinc-400">
                        {shell.layoutTag}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                        {v5.shells[shell.id]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: TERMINAL STYLING */}
        {step === 3 && (
          <div className="w-full max-w-4xl space-y-5">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                {v5.craftTerminalTitle}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {v5.craftTerminalSubtitle}
              </p>
            </div>

            {/* Live Terminal Preview */}
            <div
              dir="ltr"
              data-terminal-surface="true"
              className="overflow-hidden rounded-2xl border border-white/12 p-5 leading-relaxed shadow-2xl"
              style={{
                backgroundColor: tt.background,
                color: tt.foreground,
                fontFamily: previewFont,
                fontSize: `${terminalFontSize}px`,
              }}
            >
              <div>
                <span style={{ color: tt.green }}>root@zentra-prod</span>
                <span>:</span>
                <span style={{ color: tt.blue }}>~</span>
                <span>$ systemctl status nginx --no-pager</span>
              </div>
              <div className="mt-1">
                <span style={{ color: tt.green }}>●</span> nginx.service — High performance web server
              </div>
              <div className="pl-3">
                Active: <span style={{ color: tt.green }}>active (running)</span> · memory 24.8M
              </div>
              <div className="mt-2">
                <span style={{ color: tt.green }}>root@zentra-prod</span>
                <span>:</span>
                <span style={{ color: tt.blue }}>~</span>
                <span>$ docker ps --format &quot;table &#123;&#123;.Names&#125;&#125;&quot;</span>
              </div>
              <div className="mt-1 flex gap-4">
                <span style={{ color: tt.cyan }}>api-gateway</span>
                <span style={{ color: tt.yellow }}>postgres-16</span>
                <span style={{ color: tt.magenta }}>redis-cache</span>
              </div>
              <div className="mt-2 flex items-center">
                <span style={{ color: tt.green }}>root@zentra-prod</span>
                <span>:</span>
                <span style={{ color: tt.blue }}>~</span>
                <span>$ </span>
                {terminalCursor === 'block' && (
                  <span
                    className="ml-1 inline-block h-[1.1em] w-[0.55em]"
                    style={{ backgroundColor: tt.cursor }}
                  />
                )}
                {terminalCursor === 'bar' && (
                  <span
                    className="ml-1 inline-block h-[1.15em] w-[2px]"
                    style={{ backgroundColor: tt.cursor }}
                  />
                )}
                {terminalCursor === 'underline' && (
                  <span
                    className="ml-1 inline-block h-[2px] w-[0.6em] self-end"
                    style={{ backgroundColor: tt.cursor }}
                  />
                )}
              </div>
            </div>

            {/* 10 Palettes Grid */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {TERMINAL_THEMES.map((preset) => {
                const selected = preset.id === activeTerm.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectTerminalTheme(preset.id)}
                    className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-2.5 text-start transition ${
                      selected
                        ? 'border-white ring-1 ring-white'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                    style={{ backgroundColor: preset.theme.background }}
                  >
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.red }} />
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.green }} />
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.blue }} />
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.theme.yellow }} />
                    </div>
                    <span
                      className="w-full truncate text-[11px] font-semibold"
                      style={{ color: preset.theme.foreground }}
                    >
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Font, Size & Cursor Controls */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#11151f] p-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400">
                  <Type className="h-3.5 w-3.5" />
                  {v5.terminalFontLabel}
                </label>
                <select
                  value={isCustomTerminalFont(terminalFont) ? 'custom' : (terminalFont || 'auto')}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      onSelectTerminalFont(makeCustomTerminalFontId(customFontDraft || extractCustomFontName(terminalFont)));
                    } else {
                      onSelectTerminalFont(val);
                    }
                  }}
                  className="w-full rounded-xl border border-white/12 bg-[#0a0c11] px-3 py-2 text-xs text-white outline-none focus:border-white/40"
                >
                  {TERMINAL_FONTS.map((f) => (
                    <option key={f.id} value={f.id} className="bg-[#0f1219] text-white">
                      {f.label}
                    </option>
                  ))}
                </select>
                {isCustomTerminalFont(terminalFont) && (
                  <input
                    type="text"
                    maxLength={64}
                    value={customFontDraft}
                    onChange={(e) => {
                      const draft = sanitizeCustomFontDraft(e.target.value);
                      setCustomFontDraft(draft);
                      onSelectTerminalFont(makeCustomTerminalFontId(draft));
                    }}
                    onBlur={() => setCustomFontDraft(sanitizeCustomFontName(customFontDraft))}
                    placeholder="e.g. MesloLGS NF"
                    aria-label="Custom system terminal font name"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0a0c11] px-3 py-1.5 font-mono text-[11px] text-white placeholder-zinc-500 outline-none focus:border-white/40"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-zinc-400">
                  {v5.fontSizeLabel.replace('{n}', String(terminalFontSize))}
                </label>
                <input
                  type="range"
                  min={10}
                  max={22}
                  value={terminalFontSize}
                  onChange={(e) => onSelectTerminalFontSize(Number(e.target.value))}
                  className="mt-2 w-full accent-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-zinc-400">
                  {v5.cursorStyleLabel}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['bar', 'block', 'underline'] as TerminalCursorStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onSelectTerminalCursor(style)}
                      className={`cursor-pointer rounded-xl border py-2 text-[11px] font-semibold capitalize transition ${
                        terminalCursor === style
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-white/10 bg-[#0a0c11] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Wizard Navigation Bar */}
      <footer className="flex shrink-0 items-center justify-between border-t border-white/[0.08] bg-[#0f1219] px-6 py-4">
        <div>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/[0.1]"
            >
              <ArrowLeft className={`h-4 w-4 ${isFa ? 'rotate-180' : ''}`} />
              <span>{v5.back}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="cursor-pointer text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
            >
              {v5.skipSetup}
            </button>
          )}
        </div>

        <div>
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev === 1 ? 2 : 3))}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
            >
              <span>{v5.continueBtn}</span>
              <ArrowRight className={`h-4 w-4 ${isFa ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-400 px-6 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-300"
            >
              <span>{v5.launchApp}</span>
              <ArrowRight className={`h-4 w-4 ${isFa ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}