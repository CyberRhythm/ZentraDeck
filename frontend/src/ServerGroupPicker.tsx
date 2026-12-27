import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Check,
  ChevronDown,
  Code2,
  Database,
  FlaskConical,
  Folder,
  Globe,
  HardDrive,
  Home,
  PenLine,
  Rocket,
  Shield,
  Tag,
} from 'lucide-react';
import { getIssue29Strings, localizeGroupName } from './issue29I18n';

export interface GroupPreset {
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  keywords: string[];
}

export const SERVER_GROUP_PRESETS: GroupPreset[] = [
  { name: 'Production', Icon: Rocket, colorClass: 'text-emerald-400', keywords: ['prod', 'live', 'main'] },
  { name: 'Staging', Icon: FlaskConical, colorClass: 'text-amber-400', keywords: ['stag', 'qa', 'test', 'pre'] },
  { name: 'Development', Icon: Code2, colorClass: 'text-sky-400', keywords: ['dev', 'sandbox', 'build'] },
  { name: 'Databases', Icon: Database, colorClass: 'text-violet-400', keywords: ['db', 'data', 'sql', 'redis', 'mongo', 'postgres'] },
  { name: 'Edge', Icon: Globe, colorClass: 'text-cyan-400', keywords: ['edge', 'cdn', 'web', 'front', 'gateway', 'ingress'] },
  { name: 'VPN / Proxy', Icon: Shield, colorClass: 'text-indigo-400', keywords: ['vpn', 'proxy', 'tunnel', 'wireguard', 'xray', 'v2ray', 'relay'] },
  { name: 'Backup', Icon: HardDrive, colorClass: 'text-teal-400', keywords: ['back', 'stor', 'nas', 'archive', 's3'] },
  { name: 'Monitoring', Icon: Activity, colorClass: 'text-rose-400', keywords: ['monit', 'metric', 'log', 'alert', 'grafana', 'prom'] },
  { name: 'HomeLab', Icon: Home, colorClass: 'text-orange-400', keywords: ['home', 'lab', 'local', 'nas', 'pi', 'proxmox'] },
];

export function resolveGroupIcon(groupName: string): {
  Icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
} {
  const lower = (groupName || '').trim().toLowerCase();
  if (lower) {
    for (const preset of SERVER_GROUP_PRESETS) {
      if (
        preset.name.toLowerCase() === lower ||
        preset.keywords.some((kw) => lower.includes(kw))
      ) {
        return { Icon: preset.Icon, colorClass: preset.colorClass };
      }
    }
  }
  return { Icon: Folder, colorClass: 'text-indigo-400/80' };
}

interface ServerGroupPickerProps {
  value: string;
  onChange: (next: string) => void;
  existingGroups: string[];
  language: string;
}

const ServerGroupPicker: React.FC<ServerGroupPickerProps> = ({
  value,
  onChange,
  existingGroups,
  language,
}) => {
  const s = getIssue29Strings(language);
  const [open, setOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (ev: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const extraUserGroups = useMemo(() => {
    const presetLower = new Set(SERVER_GROUP_PRESETS.map((p) => p.name.toLowerCase()));
    const seen = new Set<string>();
    const list: string[] = [];
    for (const raw of existingGroups) {
      const clean = (raw || '').trim();
      const key = clean.toLowerCase();
      if (!clean || presetLower.has(key) || seen.has(key)) continue;
      seen.add(key);
      list.push(clean);
    }
    return list.sort((a, b) => a.localeCompare(b));
  }, [existingGroups]);

  const currentRaw = value?.trim() || 'Production';
  const currentDisplay = localizeGroupName(currentRaw, language);
  const currentMeta = resolveGroupIcon(currentRaw);
  const CurrentIcon = currentMeta.Icon;

  if (customMode) {
    return (
      <div ref={rootRef} className="relative flex items-center gap-1.5">
        <div className="relative flex-1">
          <CurrentIcon
            className={`pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${currentMeta.colorClass}`}
          />
          <input
            ref={customInputRef}
            type="text"
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={s.customGroupPlaceholder}
            className="w-full rounded-xl border border-cyan-400/50 bg-slate-950/90 py-2 pe-3 ps-8 text-white outline-none focus:border-cyan-400"
          />
        </div>
        <button
          type="button"
          title={s.choosePresetTooltip}
          onClick={() => {
            setCustomMode(false);
            setOpen(true);
          }}
          className="flex h-[34px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950/80 px-2.5 text-slate-300 transition hover:border-cyan-400/40 hover:text-white"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-slate-950/80 px-3 py-2 text-start text-white outline-none transition ${
          open ? 'border-cyan-400/60' : 'border-white/10 hover:border-white/25'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CurrentIcon className={`h-3.5 w-3.5 shrink-0 ${currentMeta.colorClass}`} />
          <span className="truncate">{currentDisplay}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          dir={language === 'fa' ? 'rtl' : 'ltr'}
          className="absolute end-0 top-full z-[60] mt-1.5 w-[320px] max-w-[85vw] rounded-2xl border border-white/15 bg-slate-900/98 p-2.5 text-xs shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {s.groupPresetsTitle}
          </div>

          <div className="grid grid-cols-2 gap-1">
            {SERVER_GROUP_PRESETS.map((preset) => {
              const Icon = preset.Icon;
              const selected = (value || '').trim().toLowerCase() === preset.name.toLowerCase();
              const label = localizeGroupName(preset.name, language);
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    onChange(preset.name);
                    setOpen(false);
                  }}
                  title={label}
                  className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-xl border px-2.5 py-1.5 text-start transition ${
                    selected
                      ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                      : 'border-white/5 bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${preset.colorClass}`} />
                    <span className="truncate text-[11px] font-medium">{label}</span>
                  </span>
                  {selected && <Check className="h-3 w-3 shrink-0 text-cyan-300" />}
                </button>
              );
            })}
          </div>

          {extraUserGroups.length > 0 && (
            <div className="mt-2 border-t border-white/10 pt-2">
              <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {s.yourGroupsLabel}
              </div>
              <div className="flex flex-wrap gap-1">
                {extraUserGroups.map((g) => {
                  const selected = (value || '').trim().toLowerCase() === g.toLowerCase();
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        onChange(g);
                        setOpen(false);
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition ${
                        selected
                          ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Tag className="h-3 w-3 text-indigo-300" />
                      <span>{g}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-2 border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setCustomMode(true);
                setTimeout(() => {
                  customInputRef.current?.focus();
                  customInputRef.current?.select();
                }, 20);
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>{s.customGroupBtn}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServerGroupPicker;