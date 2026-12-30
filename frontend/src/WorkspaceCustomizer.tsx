import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Cpu,
  FolderOpen,
  Globe,
  GripVertical,
  HardDrive,
  History,
  Layers,
  Minus,
  Network,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  RotateCw,
  Search,
  Server,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  Square,
  StickyNote,
  Terminal,
  Timer,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import type { main } from '../wailsjs/go/models';
import type { LanguageCode } from './i18n';
import type { ServerTabId, ShellHistoryPoint, UiShellId } from './shells/types';
import { getV09Strings } from './v09I18n';
import {
  type AccessoryCategory,
  getAccessoryById,
  WORKSPACE_ACCESSORIES,
} from './workspaceAccessories';
import {
  copyStickersToAllThemes,
  type CustomWidgetType,
  createDefaultViewConfig,
  getViewStickers,
  makeUniqueId,
  type PlacedSticker,
  type PlacedWidget,
  setViewStickers,
  type StickerScope,
  toggleStickerScope,
  type ViewWorkspaceConfig,
  type WidgetSize,
  type WorkspaceViewKey,
} from './workspaceLayout';
import ModalPortal from './ModalPortal';

interface WorkspaceCustomizerProps {
  viewKey: WorkspaceViewKey;
  shellId: UiShellId;
  lang: LanguageCode;
  config: ViewWorkspaceConfig;
  editMode: boolean;
  onToggleEditMode: () => void;
  onChangeConfig: (next: ViewWorkspaceConfig) => void;
  servers: main.ServerConfig[];
  selectedServer: main.ServerConfig | null;
  metricsMap: Record<string, main.ServerMetrics>;
  currentMetrics?: main.ServerMetrics;
  currentHistory?: ShellHistoryPoint[];
  privacyMode: boolean;
  onSelectServer?: (id: string) => void;
  onReorderServers?: (fromId: string, toId: string) => void;
  onSelectTab: (tab: ServerTabId) => void;
  onOpenAddServer: () => void;
  onOpenBroadcast: () => void;
  onOpenSettings: (tab?: 'general' | 'appearance' | 'sftp' | 'alerts' | 'backup' | 'about') => void;
  onPushToast?: (type: 'success' | 'error', msg: string) => void;
}

const SIZE_COL_CLASS: Record<WidgetSize, string> = {
  s: 'col-span-12 sm:col-span-6 lg:col-span-3',
  m: 'col-span-12 sm:col-span-6 lg:col-span-4',
  l: 'col-span-12 lg:col-span-6',
  full: 'col-span-12',
};

interface CatalogItem {
  type: CustomWidgetType;
  group: 'core' | 'extra';
  views: WorkspaceViewKey[];
  defaultSize: WidgetSize;
  icon: React.ReactNode;
}

const WIDGET_CATALOG: CatalogItem[] = [
  // Default Core Blocks (now 100% draggable, resizable, removable & re-addable!)
  { type: 'core-host-hero', group: 'core', views: ['overview'], defaultSize: 'l', icon: <Server className="h-4 w-4 text-lime-400" /> },
  { type: 'core-gauges', group: 'core', views: ['overview'], defaultSize: 'l', icon: <Activity className="h-4 w-4 text-cyan-400" /> },
  { type: 'core-cpu-trend', group: 'core', views: ['overview'], defaultSize: 'm', icon: <Cpu className="h-4 w-4 text-emerald-400" /> },
  { type: 'core-network-io', group: 'core', views: ['overview'], defaultSize: 'm', icon: <Network className="h-4 w-4 text-sky-400" /> },
  { type: 'core-docker-systemd', group: 'core', views: ['overview'], defaultSize: 'm', icon: <Layers className="h-4 w-4 text-violet-400" /> },
  { type: 'core-top-processes', group: 'core', views: ['overview'], defaultSize: 'l', icon: <Terminal className="h-4 w-4 text-amber-400" /> },
  { type: 'core-storage', group: 'core', views: ['overview'], defaultSize: 'l', icon: <HardDrive className="h-4 w-4 text-fuchsia-400" /> },
  { type: 'core-fleet-kpis', group: 'core', views: ['fleet'], defaultSize: 'full', icon: <Activity className="h-4 w-4 text-cyan-400" /> },
  { type: 'core-fleet-servers', group: 'core', views: ['fleet'], defaultSize: 'full', icon: <Server className="h-4 w-4 text-lime-400" /> },

  // 16 Extra Useful Widgets
  { type: 'quick-actions', group: 'extra', views: ['overview', 'fleet'], defaultSize: 'l', icon: <Sliders className="h-4 w-4 text-cyan-400" /> },
  { type: 'sticky-note', group: 'extra', views: ['overview', 'fleet'], defaultSize: 'm', icon: <StickyNote className="h-4 w-4 text-amber-400" /> },
  { type: 'clock-uptime', group: 'extra', views: ['overview', 'fleet'], defaultSize: 's', icon: <Clock className="h-4 w-4 text-indigo-400" /> },
  { type: 'world-clocks', group: 'extra', views: ['overview', 'fleet'], defaultSize: 'l', icon: <Globe className="h-4 w-4 text-sky-400" /> },
  { type: 'docker-pulse', group: 'extra', views: ['overview'], defaultSize: 's', icon: <Box className="h-4 w-4 text-sky-400" /> },
  { type: 'security-shield', group: 'extra', views: ['overview'], defaultSize: 'm', icon: <Shield className="h-4 w-4 text-emerald-400" /> },
  { type: 'fleet-radar', group: 'extra', views: ['fleet', 'overview'], defaultSize: 'l', icon: <Activity className="h-4 w-4 text-lime-400" /> },
  { type: 'ping-meter', group: 'extra', views: ['overview'], defaultSize: 's', icon: <Wifi className="h-4 w-4 text-emerald-400" /> },
  { type: 'ram-swap', group: 'extra', views: ['overview'], defaultSize: 'm', icon: <Cpu className="h-4 w-4 text-purple-400" /> },
  { type: 'load-avg', group: 'extra', views: ['overview'], defaultSize: 's', icon: <Activity className="h-4 w-4 text-amber-400" /> },
  { type: 'systemd-pulse', group: 'extra', views: ['overview'], defaultSize: 's', icon: <Layers className="h-4 w-4 text-teal-400" /> },
  { type: 'host-specs', group: 'extra', views: ['overview'], defaultSize: 'm', icon: <Server className="h-4 w-4 text-indigo-300" /> },
  { type: 'disk-alert', group: 'extra', views: ['overview'], defaultSize: 's', icon: <AlertTriangle className="h-4 w-4 text-rose-400" /> },
  { type: 'focus-timer', group: 'extra', views: ['overview', 'fleet'], defaultSize: 's', icon: <Timer className="h-4 w-4 text-rose-300" /> },
  { type: 'checklist', group: 'extra', views: ['overview', 'fleet'], defaultSize: 'm', icon: <CheckSquare className="h-4 w-4 text-emerald-300" /> },
  { type: 'quick-tools', group: 'extra', views: ['overview', 'fleet'], defaultSize: 'm', icon: <History className="h-4 w-4 text-fuchsia-300" /> },
];

function maskHost(host: string, privacy: boolean): string {
  if (!privacy) return host;
  return '•••.•••.•••.•••';
}

function formatRate(kbps: number): string {
  if (!Number.isFinite(kbps) || kbps <= 0) return '0 KB/s';
  if (kbps >= 1024) return `${(kbps / 1024).toFixed(1)} MB/s`;
  return `${kbps.toFixed(1)} KB/s`;
}

function pctColor(pct: number): string {
  if (pct >= 85) return 'text-rose-400';
  if (pct >= 65) return 'text-amber-400';
  return 'text-emerald-400';
}

function barGradient(pct: number): string {
  if (pct >= 85) return 'from-rose-500 to-orange-500';
  if (pct >= 65) return 'from-amber-400 to-orange-400';
  return 'from-cyan-400 to-emerald-400';
}

const RingGauge: React.FC<{
  percent: number;
  label: string;
  sub: string;
  color: string;
  isLight: boolean;
}> = ({ percent, label, sub, color, isLight }) => {
  const safe = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - safe / 100);
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex h-24 w-24 items-center justify-center">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 84 84">
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={isLight ? 'rgba(28,25,23,0.1)' : 'rgba(255,255,255,0.08)'}
            strokeWidth="7"
          />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-base font-bold">{Math.round(safe)}%</span>
          <span className={`text-[9px] font-semibold tracking-wider uppercase ${isLight ? 'text-[#78716c]' : 'text-zinc-400'}`}>
            {label}
          </span>
        </div>
      </div>
      <span className={`font-mono text-[10px] ${isLight ? 'text-[#78716c]' : 'text-zinc-400'}`}>{sub}</span>
    </div>
  );
};

const MiniSparkline: React.FC<{
  values: number[];
  stroke: string;
  fill: string;
  maxVal?: number;
}> = ({ values, stroke, fill, maxVal }) => {
  const pts = values.length > 1 ? values : [0, 0];
  const hi = Math.max(maxVal || 10, ...pts, 1);
  const w = 240;
  const h = 58;
  const step = w / Math.max(1, pts.length - 1);
  const coords = pts.map((v, idx) => {
    const x = idx * step;
    const y = h - 4 - (Math.max(0, v) / hi) * (h - 10);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePath = `M ${coords.join(' L ')}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full overflow-visible">
      <path d={areaPath} fill={fill} opacity="0.22" />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const WorkspaceToolbar: React.FC<{
  shellId: UiShellId;
  lang: LanguageCode;
  editMode: boolean;
  widgetCount: number;
  stickerCount: number;
  stickerScope: StickerScope;
  onToggleStickerScope: () => void;
  onCopyStickersAll: () => void;
  onToggleEditMode: () => void;
  onOpenAddModal: () => void;
  onResetView: () => void;
}> = ({
  shellId,
  lang,
  editMode,
  widgetCount,
  stickerCount,
  stickerScope,
  onToggleStickerScope,
  onCopyStickersAll,
  onToggleEditMode,
  onOpenAddModal,
  onResetView,
}) => {
  const s = getV09Strings(lang);
  const isLight = shellId === 'atelier';

  const btnIdle = isLight
    ? 'border-[#d6d0c4] bg-white/90 text-[#292524] hover:border-teal-600/40 hover:bg-teal-50/70'
    : shellId === 'bento'
      ? 'border-white/12 bg-white/[0.05] text-zinc-200 hover:border-lime-400/40 hover:bg-lime-400/10 hover:text-lime-200'
      : shellId === 'cockpit'
        ? 'border-amber-500/25 bg-[#101319] font-mono text-amber-200 hover:bg-amber-500/15'
        : 'border-cyan-400/25 bg-slate-900/70 text-cyan-100 hover:border-cyan-400/50 hover:bg-cyan-500/15';

  const btnActive = isLight
    ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
    : shellId === 'bento'
      ? 'border-lime-400 bg-lime-400 text-black font-semibold'
      : shellId === 'cockpit'
        ? 'border-amber-400 bg-amber-400 text-black font-mono font-bold'
        : 'border-cyan-400 bg-cyan-400 text-slate-950 font-semibold';

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 select-none">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleEditMode}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
            editMode ? btnActive : btnIdle
          }`}
        >
          {editMode ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span>{editMode ? s.doneEditingBtn : s.customizeBtn}</span>
          {!editMode && (
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                isLight ? 'bg-teal-700/10 text-teal-800' : 'bg-white/10 text-white/80'
              }`}
            >
              {widgetCount + stickerCount}
            </span>
          )}
        </button>

        {editMode && (
          <>
            <button
              type="button"
              onClick={onOpenAddModal}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                isLight
                  ? 'border-teal-600/35 bg-teal-50 text-teal-900 hover:bg-teal-100'
                  : 'border-indigo-400/35 bg-indigo-500/20 text-indigo-100 hover:bg-indigo-500/30'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{s.addStuffBtn}</span>
            </button>

            <button
              type="button"
              onClick={onToggleStickerScope}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition ${
                isLight
                  ? 'border-[#d6d0c4] bg-white text-[#292524] hover:border-teal-600/40 hover:bg-teal-50/70'
                  : 'border-fuchsia-400/30 bg-fuchsia-500/12 text-fuchsia-200 hover:bg-fuchsia-500/22'
              }`}
            >
              {stickerScope === 'theme' ? <Layers className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
              <span>{stickerScope === 'theme' ? s.stickersPerTheme : s.stickersShared}</span>
            </button>

            {stickerScope === 'theme' && stickerCount > 0 && (
              <button
                type="button"
                onClick={onCopyStickersAll}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition ${
                  isLight
                    ? 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100'
                    : 'border-sky-400/30 bg-sky-500/12 text-sky-200 hover:bg-sky-500/22'
                }`}
              >
                <Copy className="h-3 w-3" />
                <span>{s.copyStickersAllBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetView}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] transition ${
                isLight
                  ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  : 'border-rose-400/25 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              <span>{s.resetLayoutBtn}</span>
            </button>
          </>
        )}
      </div>

      {editMode && (
        <div
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] ${
            isLight
              ? 'border border-amber-300/70 bg-amber-50 text-amber-900'
              : 'border border-white/10 bg-white/[0.04] text-slate-300'
          }`}
        >
          <Sliders className="h-3 w-3 shrink-0 opacity-75" />
          <span>{s.editModeBanner}</span>
        </div>
      )}
    </div>
  );
};

export const WorkspaceStickersLayer: React.FC<{
  stickers: PlacedSticker[];
  editMode: boolean;
  isLight: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onChangeStickers: (next: PlacedSticker[]) => void;
}> = ({ stickers, editMode, isLight, containerRef, onChangeStickers }) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const stickersRef = useRef(stickers);
  stickersRef.current = stickers;

  const startDrag = (st: PlacedSticker, e: React.PointerEvent) => {
    if (!editMode) return;
    e.preventDefault();
    e.stopPropagation();
    const box = containerRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return;

    setDraggingId(st.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = st.x;
    const origY = st.y;

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / box.width) * 100;
      const dyPct = ((ev.clientY - startY) / box.height) * 100;
      const nx = Math.max(2, Math.min(94, origX + dxPct));
      const ny = Math.max(3, Math.min(90, origY + dyPct));
      onChangeStickers(
        stickersRef.current.map((item) =>
          item.id === st.id ? { ...item, x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 } : item
        )
      );
    };

    const onUp = () => {
      setDraggingId(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  if (stickers.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden select-none">
      {stickers.map((st) => {
        const def = getAccessoryById(st.stickerId);
        if (!def) return null;
        const pxSize = Math.round(68 * st.scale);

        return (
          <div
            key={st.id}
            onPointerDown={(e) => startDrag(st, e)}
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: pxSize,
              height: pxSize,
              transform: `translate(-50%, -50%) rotate(${st.rotate}deg)`,
            }}
            className={`absolute select-none transition-shadow ${
              editMode
                ? 'pointer-events-auto cursor-grab rounded-2xl border border-dashed border-cyan-400/65 bg-cyan-400/[0.06] p-1 active:cursor-grabbing'
                : 'pointer-events-none'
            } ${draggingId === st.id ? 'z-40 scale-105' : ''}`}
          >
            <div className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.34)]">
              {def.render()}
            </div>

            {editMode && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className={`absolute -top-8 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border px-1.5 py-0.5 shadow-lg ${
                  isLight
                    ? 'border-[#d6d0c4] bg-white text-[#1c1917]'
                    : 'border-white/15 bg-slate-950/95 text-white'
                }`}
              >
                <button
                  type="button"
                  title="Smaller"
                  onClick={() =>
                    onChangeStickers(
                      stickers.map((i) =>
                        i.id === st.id ? { ...i, scale: Math.max(0.45, Math.round((i.scale - 0.15) * 100) / 100) } : i
                      )
                    )
                  }
                  className="cursor-pointer rounded-full p-0.5 hover:bg-white/15"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Larger"
                  onClick={() =>
                    onChangeStickers(
                      stickers.map((i) =>
                        i.id === st.id ? { ...i, scale: Math.min(2.5, Math.round((i.scale + 0.15) * 100) / 100) } : i
                      )
                    )
                  }
                  className="cursor-pointer rounded-full p-0.5 hover:bg-white/15"
                >
                  <Plus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Rotate"
                  onClick={() =>
                    onChangeStickers(
                      stickers.map((i) =>
                        i.id === st.id ? { ...i, rotate: i.rotate >= 24 ? -24 : i.rotate + 12 } : i
                      )
                    )
                  }
                  className="cursor-pointer rounded-full p-0.5 hover:bg-white/15"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Remove"
                  onClick={() => onChangeStickers(stickers.filter((i) => i.id !== st.id))}
                  className="cursor-pointer rounded-full p-0.5 text-rose-400 hover:bg-rose-500/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const WorkspaceCustomizer: React.FC<WorkspaceCustomizerProps> = ({
  viewKey,
  shellId,
  lang,
  config,
  editMode,
  onToggleEditMode,
  onChangeConfig,
  servers,
  selectedServer,
  metricsMap,
  currentMetrics,
  currentHistory = [],
  privacyMode,
  onSelectServer,
  onReorderServers,
  onSelectTab,
  onOpenAddServer,
  onOpenBroadcast,
  onOpenSettings,
  onPushToast,
}) => {
  const s = getV09Strings(lang);
  const isLight = shellId === 'atelier';
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTab, setAddTab] = useState<'core' | 'widgets' | 'accessories'>('widgets');
  const [catFilter, setCatFilter] = useState<'all' | AccessoryCategory>('all');
  const [stickerQuery, setStickerQuery] = useState('');
  const [dragWidgetId, setDragWidgetId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());
  const [newTaskText, setNewTaskText] = useState('');

  // Focus timer (Pomodoro) local state
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const needsClock = config.widgets.some((w) => w.type === 'clock-uptime' || w.type === 'world-clocks');
  useEffect(() => {
    if (!needsClock) return;
    const t = window.setInterval(() => setNowClock(new Date()), 1000);
    return () => window.clearInterval(t);
  }, [needsClock]);

  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  const cardSurface = isLight
    ? 'rounded-2xl border border-[#ded8cc] bg-white/95 text-[#1c1917] shadow-[0_2px_10px_rgba(28,25,23,0.05)]'
    : shellId === 'bento'
      ? 'rounded-[22px] border border-white/[0.08] bg-[#141720]/95 text-zinc-100'
      : shellId === 'cockpit'
        ? 'rounded-md border border-[#232730] bg-[#101218]/95 text-zinc-100'
        : 'rounded-2xl border border-white/10 bg-slate-900/75 text-slate-100 backdrop-blur-md';

  const heroSurface = isLight
    ? 'rounded-2xl border border-[#d6d0c4] bg-gradient-to-br from-white via-[#faf7f1] to-[#f2ede3] text-[#1c1917] shadow-sm'
    : shellId === 'bento'
      ? 'rounded-[22px] border border-indigo-400/20 bg-gradient-to-br from-[#1d1939] via-[#151727] to-[#121520] text-zinc-100'
      : shellId === 'cockpit'
        ? 'rounded-md border border-amber-500/25 bg-[#101319] text-zinc-100'
        : 'rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-slate-900/90 via-indigo-950/50 to-slate-900/80 text-slate-100 backdrop-blur-md';

  const pillSurface = isLight
    ? 'border-[#ded8cc] bg-[#f7f4ee] text-[#292524] hover:border-teal-600/40 hover:bg-teal-50/70'
    : 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.11]';

  const subTile = isLight ? 'bg-[#f5f1e8]' : 'bg-white/[0.04]';

  const fleetSummary = useMemo(() => {
    const total = servers.length;
    let online = 0;
    let sumCpu = 0;
    let sumRam = 0;
    let hottestName = '-';
    let hottestCpu = -1;
    for (const srv of servers) {
      const m = metricsMap[srv.id];
      if (m?.online) {
        online++;
        sumCpu += m.cpuPercent || 0;
        sumRam += m.ramPercent || 0;
        if ((m.cpuPercent || 0) > hottestCpu) {
          hottestCpu = m.cpuPercent || 0;
          hottestName = srv.name;
        }
      }
    }
    return {
      total,
      online,
      avgCpu: online > 0 ? (sumCpu / online).toFixed(1) : '0.0',
      avgRam: online > 0 ? (sumRam / online).toFixed(1) : '0.0',
      hottestName,
      hottestCpu: hottestCpu >= 0 ? hottestCpu.toFixed(1) : '0.0',
    };
  }, [servers, metricsMap]);

  const addWidget = (type: CustomWidgetType, defaultSize: WidgetSize) => {
    if (config.widgets.some((w) => w.type === type)) return;
    onChangeConfig({
      ...config,
      widgets: [...config.widgets, { id: makeUniqueId('w'), type, size: defaultSize }],
    });
  };

  const removeWidget = (id: string) => {
    onChangeConfig({
      ...config,
      widgets: config.widgets.filter((w) => w.id !== id),
    });
  };

  const resizeWidget = (id: string, size: WidgetSize) => {
    onChangeConfig({
      ...config,
      widgets: config.widgets.map((w) => (w.id === id ? { ...w, size } : w)),
    });
  };

  const reorderWidgets = (fromId: string, toId: string) => {
    if (!fromId || !toId || fromId === toId) return;
    const list = [...config.widgets];
    const fromIdx = list.findIndex((w) => w.id === fromId);
    const toIdx = list.findIndex((w) => w.id === toId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    onChangeConfig({ ...config, widgets: list });
  };

  const nudgeWidget = (id: string, delta: -1 | 1) => {
    const list = [...config.widgets];
    const idx = list.findIndex((w) => w.id === id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(nextIdx, 0, moved);
    onChangeConfig({ ...config, widgets: list });
  };

  const activeStickers = useMemo(() => getViewStickers(config, shellId), [config, shellId]);
  const stickerScope: StickerScope = config.stickerScope || 'theme';

  const addSticker = (stickerId: string) => {
    const count = activeStickers.length;
    const x = 16 + ((count * 19) % 70);
    const y = 20 + ((count * 17) % 58);
    onChangeConfig(
      setViewStickers(config, shellId, [
        ...activeStickers,
        { id: makeUniqueId('stk'), stickerId, x, y, scale: 1, rotate: 0 },
      ])
    );
  };

  const getWidgetMeta = (type: CustomWidgetType): { title: string; desc: string } => {
    switch (type) {
      case 'core-host-hero': return { title: s.coreHostHero, desc: s.coreHostHeroDesc };
      case 'core-gauges': return { title: s.coreGauges, desc: s.coreGaugesDesc };
      case 'core-cpu-trend': return { title: s.coreCpuTrend, desc: s.coreCpuTrendDesc };
      case 'core-network-io': return { title: s.coreNetworkIo, desc: s.coreNetworkIoDesc };
      case 'core-docker-systemd': return { title: s.coreDockerSystemd, desc: s.coreDockerSystemdDesc };
      case 'core-top-processes': return { title: s.coreTopProcesses, desc: s.coreTopProcessesDesc };
      case 'core-storage': return { title: s.coreStorage, desc: s.coreStorageDesc };
      case 'core-fleet-kpis': return { title: s.coreFleetKpis, desc: s.coreFleetKpisDesc };
      case 'core-fleet-servers': return { title: s.coreFleetServers, desc: s.coreFleetServersDesc };
      case 'quick-actions': return { title: s.widgetQuickActions, desc: s.widgetQuickActionsDesc };
      case 'sticky-note': return { title: s.widgetStickyNote, desc: s.widgetStickyNoteDesc };
      case 'clock-uptime': return { title: s.widgetClockUptime, desc: s.widgetClockUptimeDesc };
      case 'world-clocks': return { title: s.widgetWorldClocks, desc: s.widgetWorldClocksDesc };
      case 'docker-pulse': return { title: s.widgetDockerPulse, desc: s.widgetDockerPulseDesc };
      case 'security-shield': return { title: s.widgetSecurityBadge, desc: s.widgetSecurityBadgeDesc };
      case 'fleet-radar': return { title: s.widgetFleetHealth, desc: s.widgetFleetHealthDesc };
      case 'ping-meter': return { title: s.widgetPingMeter, desc: s.widgetPingMeterDesc };
      case 'ram-swap': return { title: s.widgetRamSwap, desc: s.widgetRamSwapDesc };
      case 'load-avg': return { title: s.widgetLoadAvg, desc: s.widgetLoadAvgDesc };
      case 'systemd-pulse': return { title: s.widgetSystemdPulse, desc: s.widgetSystemdPulseDesc };
      case 'host-specs': return { title: s.widgetHostSpecs, desc: s.widgetHostSpecsDesc };
      case 'disk-alert': return { title: s.widgetDiskAlert, desc: s.widgetDiskAlertDesc };
      case 'focus-timer': return { title: s.widgetFocusTimer, desc: s.widgetFocusTimerDesc };
      case 'checklist': return { title: s.widgetChecklist, desc: s.widgetChecklistDesc };
      case 'quick-tools': return { title: s.widgetQuickTools, desc: s.widgetQuickToolsDesc };
    }
  };

  const copyHost = () => {
    if (!selectedServer?.host) return;
    try {
      navigator.clipboard?.writeText(selectedServer.host);
      onPushToast?.('success', s.copiedToast);
    } catch {}
  };

  const renderWidgetBody = (w: PlacedWidget) => {
    switch (w.type) {
      // ================== DEFAULT CORE BLOCKS ==================
      case 'core-host-hero': {
        const online = Boolean(currentMetrics?.online);
        const score = currentMetrics?.healthScore ?? 0;
        const pq = Boolean(currentMetrics?.isPostQuantum);
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      online
                        ? shellId === 'bento'
                          ? 'bg-lime-400 text-black'
                          : 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${online ? (shellId === 'bento' ? 'bg-black' : 'bg-emerald-400') : 'bg-rose-400'}`} />
                    {online ? `Online · ${currentMetrics?.latencyMs ?? 0} ms` : currentMetrics?.error ? 'Offline' : 'Connecting...'}
                  </span>
                  {online && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        pq
                          ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                          : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {pq ? 'Post-Quantum SSH' : 'Classic SSH'}
                    </span>
                  )}
                </div>
                <h2 className="mt-2.5 truncate text-2xl font-bold tracking-tight">
                  {selectedServer?.name || 'No Server'}
                </h2>
                <div className={`font-mono text-xs ${isLight ? 'text-[#78716c]' : 'text-slate-400'}`}>
                  {selectedServer ? `${selectedServer.username}@${maskHost(selectedServer.host, privacyMode)}` : '-'}
                </div>
              </div>

              <div className="text-end">
                <div className={`text-[10px] font-semibold tracking-wider uppercase ${isLight ? 'text-[#78716c]' : 'text-slate-400'}`}>
                  HEALTH
                </div>
                <div className={`font-mono text-3xl font-extrabold ${score >= 80 ? 'text-lime-400' : score >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {online ? score : '--'}
                </div>
              </div>
            </div>

            {!online && currentMetrics?.error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {currentMetrics.error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div className={`rounded-xl p-2.5 ${subTile}`}>
                <div className="text-[10px] uppercase opacity-60">OS</div>
                <div className="truncate text-xs font-semibold">{currentMetrics?.os || '-'}</div>
              </div>
              <div className={`rounded-xl p-2.5 ${subTile}`}>
                <div className="text-[10px] uppercase opacity-60">UPTIME</div>
                <div className="truncate font-mono text-xs font-semibold">{currentMetrics?.uptime || '-'}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectTab('terminal')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  shellId === 'bento'
                    ? 'bg-lime-400 text-black hover:bg-lime-300'
                    : isLight
                      ? 'bg-teal-700 text-white hover:bg-teal-800'
                      : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>{s.quickTerminal}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('files')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${pillSurface}`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>{s.quickSftp}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('processes')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${pillSurface}`}
              >
                <Activity className="h-3.5 w-3.5" />
                <span>Processes</span>
              </button>
            </div>
          </div>
        );
      }

      case 'core-gauges': {
        const cpu = currentMetrics?.cpuPercent || 0;
        const ram = currentMetrics?.ramPercent || 0;
        const disk = currentMetrics?.diskPercent || 0;
        const loadStr = currentMetrics
          ? `${(currentMetrics.load1 || 0).toFixed(2)} / ${(currentMetrics.load5 || 0).toFixed(2)} / ${(currentMetrics.load15 || 0).toFixed(2)}`
          : '0.00 / 0.00 / 0.00';
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono uppercase opacity-65">Load: {loadStr}</span>
              <span className="font-mono opacity-65">{currentMetrics?.cpuCores || 0} vCPU</span>
            </div>
            <div className="grid grid-cols-3 gap-2 py-1">
              <RingGauge
                percent={cpu}
                label="CPU"
                sub={`${currentMetrics?.cpuCores || 0} vCPU`}
                color="#a3e635"
                isLight={isLight}
              />
              <RingGauge
                percent={ram}
                label="RAM"
                sub={`${(currentMetrics?.ramUsedGB || 0).toFixed(1)} / ${(currentMetrics?.ramTotalGB || 0).toFixed(1)} GB`}
                color="#38bdf8"
                isLight={isLight}
              />
              <RingGauge
                percent={disk}
                label="DISK"
                sub={`${Math.round(currentMetrics?.diskUsedGB || 0)} / ${Math.round(currentMetrics?.diskTotalGB || 0)} GB`}
                color="#c084fc"
                isLight={isLight}
              />
            </div>
          </div>
        );
      }

      case 'core-cpu-trend': {
        const cpuSeries = currentHistory.map((p) => p.cpu);
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs opacity-65">Live CPU</span>
              <span className="font-mono text-lg font-bold text-lime-400">
                {(currentMetrics?.cpuPercent || 0).toFixed(1)}%
              </span>
            </div>
            <MiniSparkline values={cpuSeries} stroke="#a3e635" fill="#84cc16" maxVal={100} />
          </div>
        );
      }

      case 'core-network-io': {
        const rxSeries = currentHistory.map((p) => (p.rx || 0) + (p.tx || 0));
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-cyan-400">↓ {formatRate(currentMetrics?.netRxKBps || 0)}</span>
              <span className="font-mono text-indigo-400">↑ {formatRate(currentMetrics?.netTxKBps || 0)}</span>
              <span className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${subTile}`}>
                {(currentMetrics?.openPorts || []).length} ports
              </span>
            </div>
            <MiniSparkline values={rxSeries} stroke="#38bdf8" fill="#0ea5e9" />
          </div>
        );
      }

      case 'core-docker-systemd': {
        const containers = currentMetrics?.containers || [];
        const runningC = containers.filter((c) => c.state === 'running').length;
        const services = currentMetrics?.services || [];
        const activeS = services.filter((sv) => sv.status === 'active').length;
        const failedS = currentMetrics?.failedServices || 0;
        return (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSelectTab('docker')}
              className={`cursor-pointer rounded-xl border p-3 text-start transition ${pillSurface}`}
            >
              <div className="flex items-center justify-between text-[11px] opacity-75">
                <span>Docker</span>
                <Box className="h-3.5 w-3.5 text-sky-400" />
              </div>
              <div className="mt-1.5 font-mono text-xl font-bold text-sky-400">
                {runningC}
                <span className="text-xs font-normal opacity-60"> / {containers.length}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('services')}
              className={`cursor-pointer rounded-xl border p-3 text-start transition ${pillSurface}`}
            >
              <div className="flex items-center justify-between text-[11px] opacity-75">
                <span>Systemd</span>
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <div className="mt-1.5 font-mono text-xl font-bold text-emerald-400">
                {activeS}
                {failedS > 0 && <span className="ms-1.5 text-xs text-rose-400">({failedS}!)</span>}
              </div>
            </button>
          </div>
        );
      }

      case 'core-top-processes': {
        const procs = [...(currentMetrics?.processes || [])]
          .sort((a, b) => (b.cpu || 0) - (a.cpu || 0))
          .slice(0, 5);
        return (
          <div className="space-y-1.5">
            {procs.length === 0 ? (
              <div className="py-4 text-center text-xs opacity-55">No process data yet</div>
            ) : (
              procs.map((p) => {
                const procName = (p as any).command || (p as any).comm || (p as any).cmd || (p as any).name || `pid-${p.pid}`;
                return (
                <div
                  key={`${p.pid}-${procName}`}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${subTile}`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[10px] opacity-55">{p.pid}</span>
                    <span className="truncate font-medium">{procName}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono text-[11px]">
                    <span className="text-cyan-400">{(p.cpu || 0).toFixed(1)}%</span>
                    <span className="text-indigo-300">{(p.mem || 0).toFixed(1)}%</span>
                  </div>
                </div>
                );
              })
            )}
            <button
              type="button"
              onClick={() => onSelectTab('processes')}
              className={`mt-1 w-full cursor-pointer rounded-xl border py-1.5 text-xs font-medium transition ${pillSurface}`}
            >
              Processes →
            </button>
          </div>
        );
      }

      case 'core-storage': {
        const disks = (currentMetrics?.disks || []).slice(0, 5);
        return (
          <div className="space-y-2.5">
            {disks.length === 0 ? (
              <div className="py-4 text-center text-xs opacity-55">No storage mounts detected</div>
            ) : (
              disks.map((d: any, idx: number) => {
                const mount = d.mount || d.mountpoint || d.device || `disk-${idx}`;
                const pct = Math.round(Number(d.percent ?? d.usedPercent ?? 0));
                const used = d.used || (d.usedGB != null ? `${Number(d.usedGB).toFixed(1)}G` : '');
                const total = d.total || (d.totalGB != null ? `${Number(d.totalGB).toFixed(1)}G` : '');
                return (
                  <div key={`${mount}-${idx}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-mono font-medium">{mount}</span>
                      <span className={`font-mono font-semibold ${pctColor(pct)}`}>
                        {used && total ? `${used} / ${total} · ` : ''}{pct}%
                      </span>
                    </div>
                    <div className={`h-1.5 overflow-hidden rounded-full ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${barGradient(pct)}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );
      }

      case 'core-fleet-kpis':
        return (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className={`rounded-xl p-3.5 ${subTile}`}>
              <div className="text-[11px] opacity-65">Total Servers</div>
              <div className="mt-1 font-mono text-2xl font-bold">{fleetSummary.total}</div>
            </div>
            <div className={`rounded-xl p-3.5 ${subTile}`}>
              <div className="text-[11px] opacity-65">Online</div>
              <div className="mt-1 font-mono text-2xl font-bold text-emerald-400">
                {fleetSummary.online} / {fleetSummary.total}
              </div>
            </div>
            <div className={`rounded-xl p-3.5 ${subTile}`}>
              <div className="text-[11px] opacity-65">Avg CPU</div>
              <div className="mt-1 font-mono text-2xl font-bold text-cyan-400">{fleetSummary.avgCpu}%</div>
            </div>
            <div className={`rounded-xl p-3.5 ${subTile}`}>
              <div className="text-[11px] opacity-65">Avg RAM</div>
              <div className="mt-1 font-mono text-2xl font-bold text-indigo-400">{fleetSummary.avgRam}%</div>
            </div>
          </div>
        );

      case 'core-fleet-servers':
        return servers.length === 0 ? (
          <div className="py-8 text-center text-xs opacity-60">No servers configured yet.</div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {servers.map((srv) => {
              const m = metricsMap[srv.id];
              return (
                <div
                  key={srv.id}
                  draggable={!editMode && !srv.isDemo}
                  onDragStart={(e) => {
                    if (editMode) return;
                    e.stopPropagation();
                    e.dataTransfer.setData('text/plain', `srv:${srv.id}`);
                  }}
                  onDragOver={(e) => {
                    if (editMode || srv.isDemo) return;
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    if (editMode) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const raw = e.dataTransfer.getData('text/plain');
                    if (raw.startsWith('srv:')) {
                      const fromId = raw.slice(4);
                      if (fromId && fromId !== srv.id) onReorderServers?.(fromId, srv.id);
                    }
                  }}
                  onClick={() => {
                    if (!editMode) onSelectServer?.(srv.id);
                  }}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${pillSurface}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          m === undefined ? 'bg-slate-500' : m.online ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      <span className="truncate text-sm font-bold">{srv.name}</span>
                    </div>
                    {m?.online && (
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                        {m.healthScore}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono text-[11px] opacity-65">
                    <span>{maskHost(srv.host, privacyMode)}</span>
                    <span>{m?.online ? `${m.latencyMs} ms` : m ? 'Offline' : '...'}</span>
                  </div>
                  {m?.online && (
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                      <div className={`rounded-lg py-1 ${subTile}`}>
                        <div className="text-[9px] opacity-60">CPU</div>
                        <div className="font-bold text-lime-400">{Math.round(m.cpuPercent)}%</div>
                      </div>
                      <div className={`rounded-lg py-1 ${subTile}`}>
                        <div className="text-[9px] opacity-60">RAM</div>
                        <div className="font-bold text-sky-400">{Math.round(m.ramPercent)}%</div>
                      </div>
                      <div className={`rounded-lg py-1 ${subTile}`}>
                        <div className="text-[9px] opacity-60">DISK</div>
                        <div className="font-bold text-purple-400">{Math.round(m.diskPercent)}%</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );

      // ================== 16 EXTRA USEFUL WIDGETS ==================
      case 'quick-actions': {
        const actions =
          viewKey === 'overview' && selectedServer
            ? [
                { label: s.quickTerminal, icon: <Terminal className="h-3.5 w-3.5 text-cyan-400" />, onClick: () => onSelectTab('terminal') },
                { label: s.quickSftp, icon: <FolderOpen className="h-3.5 w-3.5 text-amber-400" />, onClick: () => onSelectTab('files') },
                { label: s.quickDocker, icon: <Box className="h-3.5 w-3.5 text-sky-400" />, onClick: () => onSelectTab('docker') },
                { label: s.quickSecurity, icon: <Shield className="h-3.5 w-3.5 text-emerald-400" />, onClick: () => onSelectTab('security') },
                { label: s.quickCopyIp, icon: <Copy className="h-3.5 w-3.5 text-fuchsia-400" />, onClick: copyHost },
                { label: s.quickSettings, icon: <Settings className="h-3.5 w-3.5 text-slate-400" />, onClick: () => onOpenSettings('appearance') },
              ]
            : [
                { label: s.quickAddServer, icon: <Server className="h-3.5 w-3.5 text-lime-400" />, onClick: onOpenAddServer },
                { label: s.quickBroadcast, icon: <Radio className="h-3.5 w-3.5 text-cyan-400" />, onClick: onOpenBroadcast },
                { label: s.quickSettings, icon: <Settings className="h-3.5 w-3.5 text-amber-400" />, onClick: () => onOpenSettings('appearance') },
              ];
        return (
          <div className="flex flex-wrap gap-2">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={a.onClick}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${pillSurface}`}
              >
                {a.icon}
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        );
      }

      case 'sticky-note':
        return (
          <textarea
            value={config.noteText}
            onChange={(e) => onChangeConfig({ ...config, noteText: e.target.value })}
            rows={3}
            placeholder={s.widgetStickyPlaceholder}
            className={`w-full resize-none rounded-xl border p-2.5 text-xs outline-none transition ${
              isLight
                ? 'border-amber-300/70 bg-amber-50/70 text-[#292524] placeholder-[#a8a29e] focus:border-amber-500'
                : 'border-amber-400/20 bg-amber-500/[0.06] text-amber-50 placeholder-slate-500 focus:border-amber-400/50'
            }`}
          />
        );

      case 'clock-uptime': {
        const timeStr = nowClock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const dateStr = nowClock.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
        return (
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-2xl font-bold tracking-tight">{timeStr}</div>
              <div className="text-[11px] opacity-65">{dateStr}</div>
            </div>
            {currentMetrics?.uptime && viewKey === 'overview' && (
              <div className="text-end">
                <div className="text-[10px] uppercase opacity-55">Uptime</div>
                <div className="font-mono text-xs font-semibold text-emerald-400">{currentMetrics.uptime}</div>
              </div>
            )}
          </div>
        );
      }

      case 'world-clocks': {
        const zones = [
          { label: 'UTC', tz: 'UTC' },
          { label: 'Tehran', tz: 'Asia/Tehran' },
          { label: 'London', tz: 'Europe/London' },
          { label: 'New York', tz: 'America/New_York' },
          { label: 'Tokyo', tz: 'Asia/Tokyo' },
        ];
        return (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {zones.map((z) => {
              let val = '--:--';
              try {
                val = nowClock.toLocaleTimeString('en-GB', {
                  timeZone: z.tz,
                  hour: '2-digit',
                  minute: '2-digit',
                });
              } catch {}
              return (
                <div key={z.label} className={`rounded-xl p-2 text-center ${subTile}`}>
                  <div className="text-[10px] opacity-65">{z.label}</div>
                  <div className="font-mono text-sm font-bold text-cyan-400">{val}</div>
                </div>
              );
            })}
          </div>
        );
      }

      case 'docker-pulse': {
        const list = currentMetrics?.containers || [];
        const running = list.filter((c) => c.state === 'running').length;
        return (
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-2xl font-bold text-sky-400">
                {running} <span className="text-sm font-normal opacity-60">/ {list.length}</span>
              </div>
              <div className="text-[11px] opacity-65">
                {currentMetrics?.dockerAvailable ? 'Docker Ready' : 'Not Installed'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('docker')}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition ${pillSurface}`}
            >
              {s.quickDocker}
            </button>
          </div>
        );
      }

      case 'security-shield': {
        const fw = currentMetrics?.firewallStatus || 'unknown';
        const ports = (currentMetrics?.openPorts || []).length;
        const pq = Boolean(currentMetrics?.isPostQuantum);
        return (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className={`rounded-lg px-2 py-1 font-mono font-semibold ${fw === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                FW: {fw}
              </span>
              <span className={`rounded-lg px-2 py-1 font-mono ${subTile}`}>Ports: {ports}</span>
              <span className={`rounded-lg px-2 py-1 font-mono ${pq ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/10 text-amber-300'}`}>
                {pq ? 'PQ-SSH' : 'Classic SSH'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('security')}
              className={`cursor-pointer rounded-xl border px-2.5 py-1 text-xs transition ${pillSurface}`}
            >
              {s.quickSecurity}
            </button>
          </div>
        );
      }

      case 'fleet-radar':
        return (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">Online</div>
              <div className="font-mono text-base font-bold text-emerald-400">
                {fleetSummary.online}/{fleetSummary.total}
              </div>
            </div>
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">Avg CPU / RAM</div>
              <div className="font-mono text-sm font-bold text-cyan-400">
                {fleetSummary.avgCpu}% · {fleetSummary.avgRam}%
              </div>
            </div>
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">Top Load</div>
              <div className="truncate font-mono text-xs font-semibold text-amber-400">
                {privacyMode ? '•••' : fleetSummary.hottestName} ({fleetSummary.hottestCpu}%)
              </div>
            </div>
          </div>
        );

      case 'ping-meter': {
        const ms = currentMetrics?.latencyMs || 0;
        const grade = ms <= 60 ? 'Excellent' : ms <= 180 ? 'Good' : ms <= 400 ? 'Fair' : 'High';
        const col = ms <= 60 ? 'text-emerald-400' : ms <= 180 ? 'text-cyan-400' : ms <= 400 ? 'text-amber-400' : 'text-rose-400';
        return (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className={`font-mono text-2xl font-bold ${col}`}>{ms} ms</span>
              <span className={`text-xs font-semibold ${col}`}>{grade}</span>
            </div>
            <div className="truncate font-mono text-[10px] opacity-60">
              {currentMetrics?.sshServerVersion || 'SSH-2.0'}
            </div>
          </div>
        );
      }

      case 'ram-swap': {
        const ramPct = Math.round(currentMetrics?.ramPercent || 0);
        const swapPct = Math.round(currentMetrics?.swapPercent || 0);
        return (
          <div className="space-y-2.5 text-xs">
            <div>
              <div className="mb-1 flex justify-between font-mono">
                <span>RAM</span>
                <span className="text-sky-400">
                  {(currentMetrics?.ramUsedGB || 0).toFixed(2)} / {(currentMetrics?.ramTotalGB || 0).toFixed(2)} GB ({ramPct}%)
                </span>
              </div>
              <div className={`h-2 overflow-hidden rounded-full ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
                <div className="h-full rounded-full bg-sky-400" style={{ width: `${Math.min(100, ramPct)}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between font-mono">
                <span>SWAP</span>
                <span className="text-purple-400">
                  {(currentMetrics?.swapUsedGB || 0).toFixed(2)} / {(currentMetrics?.swapTotalGB || 0).toFixed(2)} GB ({swapPct}%)
                </span>
              </div>
              <div className={`h-2 overflow-hidden rounded-full ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
                <div className="h-full rounded-full bg-purple-400" style={{ width: `${Math.min(100, swapPct)}%` }} />
              </div>
            </div>
          </div>
        );
      }

      case 'load-avg': {
        const cores = Math.max(1, currentMetrics?.cpuCores || 1);
        return (
          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            {[
              { lbl: '1m', val: currentMetrics?.load1 || 0 },
              { lbl: '5m', val: currentMetrics?.load5 || 0 },
              { lbl: '15m', val: currentMetrics?.load15 || 0 },
            ].map((it) => (
              <div key={it.lbl} className={`rounded-xl p-2 ${subTile}`}>
                <div className="text-[10px] opacity-60">{it.lbl}</div>
                <div className={`text-sm font-bold ${it.val > cores ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {it.val.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'systemd-pulse': {
        const svcs = currentMetrics?.services || [];
        const active = svcs.filter((sv) => sv.status === 'active').length;
        const failed = currentMetrics?.failedServices || 0;
        return (
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-mono text-xl font-bold text-emerald-400">
                {active} <span className="text-xs font-normal opacity-60">/ {svcs.length}</span>
              </div>
              <div className={`text-[11px] ${failed > 0 ? 'text-rose-400 font-semibold' : 'opacity-65'}`}>
                {failed > 0 ? `${failed} failed` : 'All healthy'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('services')}
              className={`cursor-pointer rounded-xl border px-2.5 py-1 text-xs transition ${pillSurface}`}
            >
              {s.quickServices}
            </button>
          </div>
        );
      }

      case 'host-specs':
        return (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">Hostname</div>
              <div className="truncate font-mono font-semibold">{currentMetrics?.hostname || selectedServer?.name || '-'}</div>
            </div>
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">Kernel</div>
              <div className="truncate font-mono font-semibold">{currentMetrics?.kernel || '-'}</div>
            </div>
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">OS</div>
              <div className="truncate font-semibold">{currentMetrics?.os || '-'}</div>
            </div>
            <div className={`rounded-xl p-2 ${subTile}`}>
              <div className="text-[10px] opacity-60">KEX</div>
              <div className="truncate font-mono font-semibold">{currentMetrics?.sshKeyExchange || '-'}</div>
            </div>
          </div>
        );

      case 'disk-alert': {
        const disks = currentMetrics?.disks || [];
        let topMount = '/';
        let topPct = Math.round(currentMetrics?.diskPercent || 0);
        for (const d of disks as any[]) {
          const p = Math.round(Number(d.percent ?? d.usedPercent ?? 0));
          if (p >= topPct) {
            topPct = p;
            topMount = d.mount || d.mountpoint || '/';
          }
        }
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="truncate">{topMount}</span>
              <span className={`text-base font-bold ${pctColor(topPct)}`}>{topPct}%</span>
            </div>
            <div className={`h-2 overflow-hidden rounded-full ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
              <div className={`h-full rounded-full bg-gradient-to-r ${barGradient(topPct)}`} style={{ width: `${Math.min(100, topPct)}%` }} />
            </div>
          </div>
        );
      }

      case 'focus-timer': {
        const mm = String(Math.floor(timerSec / 60)).padStart(2, '0');
        const ss = String(timerSec % 60).padStart(2, '0');
        return (
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-2xl font-bold text-rose-400">{mm}:{ss}</div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className={`cursor-pointer rounded-lg border p-1.5 transition ${pillSurface}`}
                title={timerRunning ? 'Pause' : 'Start'}
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => { setTimerRunning(false); setTimerSec(25 * 60); }}
                className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${pillSurface}`}
              >
                25m
              </button>
              <button
                type="button"
                onClick={() => { setTimerRunning(false); setTimerSec(5 * 60); }}
                className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-semibold transition ${pillSurface}`}
              >
                5m
              </button>
            </div>
          </div>
        );
      }

      case 'checklist': {
        const items = config.checklist || [];
        const addTask = () => {
          const text = newTaskText.trim();
          if (!text) return;
          onChangeConfig({
            ...config,
            checklist: [...items, { id: makeUniqueId('chk'), text, done: false }],
          });
          setNewTaskText('');
        };
        return (
          <div className="space-y-2">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addTask();
                }}
                placeholder={s.widgetChecklistPlaceholder}
                className={`flex-1 rounded-xl border px-2.5 py-1.5 text-xs outline-none ${
                  isLight
                    ? 'border-[#d6d0c4] bg-[#faf8f4] text-[#1c1917]'
                    : 'border-white/10 bg-white/[0.04] text-white placeholder-slate-500'
                }`}
              />
              <button
                type="button"
                onClick={addTask}
                className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs transition ${pillSurface}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-28 space-y-1 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-xs ${subTile}`}>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        checklist: items.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)),
                      })
                    }
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-start"
                  >
                    {item.done ? (
                      <CheckSquare className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-3.5 w-3.5 shrink-0 opacity-50" />
                    )}
                    <span className={`truncate ${item.done ? 'line-through opacity-50' : ''}`}>{item.text}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        checklist: items.filter((c) => c.id !== item.id),
                      })
                    }
                    className="cursor-pointer opacity-55 hover:text-rose-400 hover:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'quick-tools':
        return (
          <div className="flex flex-wrap gap-2">
            {viewKey === 'overview' && (
              <>
                <button type="button" onClick={() => onSelectTab('domains')} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${pillSurface}`}>
                  <Globe className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{s.quickDomains}</span>
                </button>
                <button type="button" onClick={() => onSelectTab('services')} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${pillSurface}`}>
                  <Layers className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{s.quickServices}</span>
                </button>
                <button type="button" onClick={() => onSelectTab('history')} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${pillSurface}`}>
                  <History className="h-3.5 w-3.5 text-indigo-400" />
                  <span>History</span>
                </button>
              </>
            )}
            <button type="button" onClick={onOpenBroadcast} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${pillSurface}`}>
              <Radio className="h-3.5 w-3.5 text-amber-400" />
              <span>{s.quickBroadcast}</span>
            </button>
            <button type="button" onClick={onOpenAddServer} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${pillSurface}`}>
              <Plus className="h-3.5 w-3.5 text-lime-400" />
              <span>{s.quickAddServer}</span>
            </button>
          </div>
        );
    }
  };

  const categories: { id: 'all' | AccessoryCategory; label: string }[] = [
    { id: 'all', label: s.catAll },
    { id: 'anime', label: s.catAnime },
    { id: 'girls', label: s.catGirls },
    { id: 'boys', label: s.catBoys },
    { id: 'pets', label: s.catPets },
    { id: 'iran', label: s.catIran },
    { id: 'japan', label: s.catJapan },
    { id: 'korea', label: s.catKorea },
    { id: 'china', label: s.catChina },
    { id: 'europe', label: s.catEurope },
    { id: 'world', label: s.catAmericasSea },
    { id: 'dev', label: s.catDevCyber },
    { id: 'holiday', label: s.catDeskHoliday },
  ];

  const filteredAccessories = useMemo(() => {
    const q = stickerQuery.trim().toLowerCase();
    return WORKSPACE_ACCESSORIES.filter((a) => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (!q) return true;
      return (
        a.nameEn.toLowerCase().includes(q) ||
        a.nameFa.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
      );
    });
  }, [catFilter, stickerQuery]);

  const coreCatalog = useMemo(
    () => WIDGET_CATALOG.filter((w) => w.group === 'core' && w.views.includes(viewKey)),
    [viewKey]
  );
  const extraCatalog = useMemo(
    () => WIDGET_CATALOG.filter((w) => w.group === 'extra' && w.views.includes(viewKey)),
    [viewKey]
  );

  return (
    <div
      className={editMode ? 'select-none' : undefined}
      onDragOver={(e) => {
        if (editMode) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        }
      }}
    >
      <WorkspaceToolbar
        shellId={shellId}
        lang={lang}
        editMode={editMode}
        widgetCount={config.widgets.length}
        stickerCount={activeStickers.length}
        stickerScope={stickerScope}
        onToggleStickerScope={() => onChangeConfig(toggleStickerScope(config, shellId))}
        onCopyStickersAll={() => {
          onChangeConfig(copyStickersToAllThemes(config, shellId));
          onPushToast?.('success', s.copiedStickersToast);
        }}
        onToggleEditMode={onToggleEditMode}
        onOpenAddModal={() => setAddModalOpen(true)}
        onResetView={() => {
          const def = createDefaultViewConfig(viewKey);
          if (stickerScope === 'theme') {
            onChangeConfig({
              ...config,
              widgets: def.widgets,
              stickersByTheme: {
                ...(config.stickersByTheme || {}),
                [shellId]: [],
              },
            });
          } else {
            onChangeConfig(def);
          }
        }}
      />

      {/* UNIFIED 12-COLUMN DRAGGABLE GRID (ALL DEFAULT BLOCKS + ALL NEW WIDGETS!) */}
      <div
        className="grid grid-cols-12 gap-3.5"
        onDragOver={(e) => {
          if (editMode) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
          }
        }}
      >
        {config.widgets.map((w, idx) => {
          const meta = getWidgetMeta(w.type);
          const isHero = w.type === 'core-host-hero';
          const isDropTarget = editMode && dragWidgetId && dragWidgetId !== w.id && dragOverId === w.id;
          return (
            <div
              key={w.id}
              draggable={editMode}
              onDragStart={(e) => {
                if (!editMode) return;
                setDragWidgetId(w.id);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', `widget:${w.id}`);
              }}
              onDragOver={(e) => {
                if (!editMode) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverId !== w.id) setDragOverId(w.id);
              }}
              onDragLeave={() => {
                if (dragOverId === w.id) setDragOverId(null);
              }}
              onDrop={(e) => {
                if (!editMode) return;
                e.preventDefault();
                e.stopPropagation();
                const raw = e.dataTransfer.getData('text/plain');
                const fromId = raw.startsWith('widget:') ? raw.slice(7) : dragWidgetId;
                if (fromId && fromId !== w.id) {
                  reorderWidgets(fromId, w.id);
                }
                setDragWidgetId(null);
                setDragOverId(null);
              }}
              onDragEnd={() => {
                setDragWidgetId(null);
                setDragOverId(null);
              }}
              className={`${SIZE_COL_CLASS[w.size]} ${isHero ? heroSurface : cardSurface} relative p-4 transition-all ${
                editMode ? 'cursor-grab ring-1 ring-cyan-400/40 active:cursor-grabbing' : ''
              } ${dragWidgetId === w.id ? 'opacity-50 scale-[0.98]' : ''} ${
                isDropTarget ? 'ring-2 ring-lime-400 scale-[1.01]' : ''
              }`}
            >
              {/* Card Header (always visible for widgets; in editMode shows move/resize/delete controls on EVERY default & new block) */}
              {(!isHero || editMode) && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {editMode && <GripVertical className="h-3.5 w-3.5 shrink-0 text-cyan-400" />}
                    <span>{meta.title}</span>
                  </div>

                  {editMode && (
                    <div
                      className="flex items-center gap-1"
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => nudgeWidget(w.id, -1)}
                        className="cursor-pointer rounded-md bg-white/10 p-1 opacity-75 transition hover:bg-white/20 hover:opacity-100 disabled:opacity-25"
                        title="Move earlier"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === config.widgets.length - 1}
                        onClick={() => nudgeWidget(w.id, 1)}
                        className="cursor-pointer rounded-md bg-white/10 p-1 opacity-75 transition hover:bg-white/20 hover:opacity-100 disabled:opacity-25"
                        title="Move later"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      {(['s', 'm', 'l', 'full'] as WidgetSize[]).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => resizeWidget(w.id, sz)}
                          className={`cursor-pointer rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${
                            w.size === sz
                              ? 'bg-cyan-400 text-slate-950'
                              : isLight
                                ? 'bg-black/5 text-[#57534e] hover:bg-black/10'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          {sz === 's' ? s.sizeSmall : sz === 'm' ? s.sizeMedium : sz === 'l' ? s.sizeLarge : s.sizeFull}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => removeWidget(w.id)}
                        title={s.removeAction}
                        className="ms-0.5 cursor-pointer rounded-full bg-rose-500/20 p-1 text-rose-400 transition hover:bg-rose-500 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {renderWidgetBody(w)}
            </div>
          );
        })}
      </div>

      {/* ADD WIDGETS, DEFAULT BLOCKS & 158 TRANSPARENT STICKERS MODAL */}
      {addModalOpen && (
        <ModalPortal lang={lang}>
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm select-none"
            onClick={() => setAddModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${
                isLight
                  ? 'border-[#d6d0c4] bg-[#fbf9f5] text-[#1c1917]'
                  : 'border-white/15 bg-[#0e1320] text-slate-100'
              }`}
            >
              {/* Header */}
              <div className={`flex items-center justify-between border-b px-5 py-4 ${isLight ? 'border-[#e5dfd4]' : 'border-white/10'}`}>
                <div className="flex items-center gap-2.5">
                  <Sparkles className={`h-5 w-5 ${isLight ? 'text-teal-700' : 'text-cyan-400'}`} />
                  <h3 className="text-base font-bold">{s.addStuffBtn}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className={`cursor-pointer rounded-full p-1.5 transition ${isLight ? 'hover:bg-black/10' : 'hover:bg-white/10'}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 3 Tabs: Useful Widgets / Default Blocks / 158 Stickers */}
              <div className={`flex flex-wrap items-center gap-2 border-b px-5 py-3 ${isLight ? 'border-[#e5dfd4] bg-[#f5f1e8]' : 'border-white/10 bg-white/[0.02]'}`}>
                <button
                  type="button"
                  onClick={() => setAddTab('widgets')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    addTab === 'widgets'
                      ? isLight ? 'bg-teal-700 text-white' : 'bg-cyan-400 text-slate-950'
                      : isLight ? 'text-[#57534e] hover:bg-black/5' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.tabWidgets} ({extraCatalog.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAddTab('core')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    addTab === 'core'
                      ? isLight ? 'bg-teal-700 text-white' : 'bg-lime-400 text-slate-950'
                      : isLight ? 'text-[#57534e] hover:bg-black/5' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.tabCoreBlocks} ({coreCatalog.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAddTab('accessories')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    addTab === 'accessories'
                      ? isLight ? 'bg-teal-700 text-white' : 'bg-fuchsia-400 text-slate-950'
                      : isLight ? 'text-[#57534e] hover:bg-black/5' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.tabAccessories} ({WORKSPACE_ACCESSORIES.length})
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5">
                {addTab !== 'accessories' ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(addTab === 'core' ? coreCatalog : extraCatalog).map((item) => {
                      const meta = getWidgetMeta(item.type);
                      const added = config.widgets.some((w) => w.type === item.type);
                      return (
                        <div
                          key={item.type}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                            isLight ? 'border-[#e2dcd0] bg-white' : 'border-white/10 bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`mt-0.5 rounded-xl p-2 ${subTile}`}>{item.icon}</div>
                            <div>
                              <div className="text-sm font-semibold">{meta.title}</div>
                              <p className={`mt-1 text-xs leading-relaxed ${isLight ? 'text-[#78716c]' : 'text-slate-400'}`}>
                                {meta.desc}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              if (added) {
                                const found = config.widgets.find((w) => w.type === item.type);
                                if (found) removeWidget(found.id);
                              } else {
                                addWidget(item.type, item.defaultSize);
                              }
                            }}
                            className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                              added
                                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-rose-500/20 hover:text-rose-400'
                                : isLight
                                  ? 'bg-teal-700 text-white hover:bg-teal-800'
                                  : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                            }`}
                          >
                            {added ? s.addedBadge : `+ ${s.addAction}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Search bar + hint */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="relative min-w-[220px] flex-1">
                        <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={stickerQuery}
                          onChange={(e) => setStickerQuery(e.target.value)}
                          placeholder={s.searchStickersPlaceholder}
                          className={`w-full rounded-full border py-1.5 ps-9 pe-3 text-xs outline-none ${
                            isLight
                              ? 'border-[#ded8cc] bg-white text-[#1c1917] placeholder-[#a8a29e]'
                              : 'border-white/10 bg-white/[0.04] text-white placeholder-slate-500'
                          }`}
                        />
                      </div>
                      <span className={`text-[11px] ${isLight ? 'text-[#78716c]' : 'text-slate-400'}`}>
                        {s.accessoryScaleHint}
                      </span>
                    </div>

                    {/* 12 Country & Theme Categories */}
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCatFilter(c.id)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                            catFilter === c.id
                              ? isLight
                                ? 'border-teal-700 bg-teal-700 text-white'
                                : 'border-fuchsia-400 bg-fuchsia-400/20 text-fuchsia-200'
                              : isLight
                                ? 'border-[#ded8cc] bg-white text-[#57534e] hover:bg-black/5'
                                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>

                    {/* Stickers Grid */}
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
                      {filteredAccessories.map((acc) => {
                        const countPlaced = activeStickers.filter((st) => st.stickerId === acc.id).length;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => addSticker(acc.id)}
                            className={`group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition hover:scale-[1.04] ${
                              isLight
                                ? 'border-[#e4ded2] bg-white hover:border-teal-600/50 hover:shadow-md'
                                : 'border-white/10 bg-white/[0.03] hover:border-fuchsia-400/50 hover:bg-white/[0.07]'
                            }`}
                          >
                            {countPlaced > 0 && (
                              <span className="absolute top-1.5 end-1.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                ×{countPlaced}
                              </span>
                            )}
                            <div className="h-12 w-12 drop-shadow-[0_4px_8px_rgba(0,0,0,0.28)] transition group-hover:scale-110">
                              {acc.render()}
                            </div>
                            <span className="line-clamp-1 text-[10px] font-medium">
                              {lang === 'fa' ? acc.nameFa : acc.nameEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default WorkspaceCustomizer;
