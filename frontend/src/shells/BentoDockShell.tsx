import { getPQStrings } from '../pqI18n';
import QuantumIcon from '../QuantumIcon';
import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  ChevronDown,
  Cpu,
  Eye,
  EyeOff,
  FolderOpen,
  HardDrive,
  Heart,
  Layers,
  LayoutGrid,
  Network,
  Pencil,
  Plus,
  Radio,
  Server,
  Settings,
  Terminal,
  Trash2,
} from 'lucide-react';
import zentraLogo from '../assets/images/zentradeck-logo.png';
import type { AppShellProps } from './types';
import { getV05Strings } from '../v05I18n';
import ServerGroupHeader from '../ServerGroupHeader';
import { groupServersByName, useCollapsedServerGroups } from '../serverGroupUtils';
import { getIssue29Strings } from '../issue29I18n';

function formatRate(kbps: number): string {
  if (!kbps || kbps < 0) return '0 KB/s';
  if (kbps >= 1024) return `${(kbps / 1024).toFixed(1)} MB/s`;
  return `${kbps.toFixed(0)} KB/s`;
}

function maskHost(host: string, privacy?: boolean): string {
  return privacy ? '•••.•••.•••.•••' : host;
}

function RadialGauge({
  value,
  label,
  sublabel,
  color,
}: {
  value: number;
  label: string;
  sublabel: string;
  color: string;
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="9"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-xl font-bold text-white">{clamped.toFixed(0)}%</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            {label}
          </span>
        </div>
      </div>
      <span className="mt-1.5 font-mono text-[11px] text-zinc-400">{sublabel}</span>
    </div>
  );
}

function MiniSparkBars({ values, color }: { values: number[]; color: string }) {
  const slice = values.slice(-24);
  if (slice.length === 0) {
    return <div className="h-12 w-full rounded-xl bg-white/[0.03]" />;
  }
  const maxVal = Math.max(10, ...slice);
  return (
    <div className="flex h-12 items-end gap-1">
      {slice.map((v, i) => {
        const pct = Math.max(8, Math.min(100, (v / maxVal) * 100));
        return (
          <div
            key={i}
            className="flex-1 rounded-full transition-all duration-300"
            style={{
              height: `${pct}%`,
              backgroundColor: color,
              opacity: 0.35 + (i / slice.length) * 0.65,
            }}
          />
        );
      })}
    </div>
  );
}

export default function BentoDockShell({
  appVersion,
  isRtl,
  isPro,
  demoMode,
  settings,
  servers,
  selectedServer,
  metricsMap,
  currentMetrics,
  currentHistory,
  ptyStatusMap,
  viewPage,
  activeTab,
  navTabs,
  unreadAlerts,
  alertsPopover,
  alertsOpen,
  onToggleAlerts,
  onSelectServer,
  onSelectFleet,
  onSelectTab,
  onOpenAddServer,
  onOpenEditServer,
  onDeleteServer,
  onToggleDemoMode,
  onToggleViewMode,
  onTogglePrivacy,
  onOpenBroadcast,
  onOpenSettings,
  onOpenSupport,
  labels,
  children,
}: AppShellProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement | null>(null);
  const v5 = getV05Strings(settings.language);
  const i29 = getIssue29Strings(settings.language);
  const { isCollapsed: isGroupCollapsed, toggleGroup: toggleServerGroup } = useCollapsedServerGroups();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    if (switcherOpen) document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [switcherOpen]);

  const visibleTabs = navTabs.filter((t) => !t.proOnly || isPro);
  const showCustomOverview =
    viewPage === 'server' &&
    activeTab === 'overview' &&
    !!selectedServer &&
    !!currentMetrics?.online;

  const onlineTotal = servers.filter((s) => metricsMap[s.id]?.online).length;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0c0d11] text-zinc-100 select-none"
    >
      {/* Floating Top Bar */}
      <header className="relative z-40 flex shrink-0 items-center justify-between gap-3 px-5 pt-4 pb-2">
        {/* Left: Brand + Server Switcher Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onSelectFleet}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-white/10 bg-[#161820] px-3.5 transition hover:border-lime-400/40"
            title={labels.fleet}
          >
            <img src={zentraLogo} alt="ZentraDeck" className="h-6 w-6 rounded-full object-contain" />
            <span className="hidden text-sm font-bold tracking-tight text-white sm:inline">
              ZentraDeck
            </span>
          </button>

          {/* Quick Server Switcher Pill */}
          <div ref={switcherRef} className="relative">
            <button
              type="button"
              onClick={() => setSwitcherOpen((v) => !v)}
              className="flex h-11 max-w-[300px] cursor-pointer items-center gap-2.5 rounded-full border border-white/10 bg-[#161820] px-4 transition hover:border-white/25"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  viewPage === 'fleet'
                    ? 'bg-lime-400'
                    : currentMetrics?.online
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                      : 'bg-rose-400'
                }`}
              />
              <span className="truncate text-xs font-semibold text-white">
                {viewPage === 'fleet'
                  ? `${labels.fleet} (${onlineTotal}/${servers.length})`
                  : selectedServer?.name || labels.servers}
              </span>
              {viewPage === 'server' && selectedServer && (
                <span className="hidden truncate font-mono text-[11px] text-zinc-400 md:inline">
                  {maskHost(selectedServer.host, settings.privacyMode)}
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-zinc-400 transition ${
                  switcherOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {switcherOpen && (
              <div className="absolute start-0 top-13 z-50 w-80 overflow-hidden rounded-[24px] border border-white/12 bg-[#161820]/98 p-2.5 shadow-2xl backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between px-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    {labels.servers} ({onlineTotal}/{servers.length})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFleet();
                        setSwitcherOpen(false);
                      }}
                      className="cursor-pointer rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/10"
                    >
                      {labels.fleet}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAddServer();
                        setSwitcherOpen(false);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-lime-400 text-zinc-950 transition hover:bg-lime-300"
                      title={labels.addServer}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
                  {groupServersByName(servers, i29.ungrouped).map((bucket) => {
                    const collapsed = isGroupCollapsed(bucket.key);
                    const onlineInGroup = bucket.items.filter((s) => metricsMap[s.id]?.online).length;
                    return (
                      <div key={bucket.key} className="space-y-1">
                        <ServerGroupHeader
                          variant="bento"
                          label={bucket.label}
                    language={settings.language}
                          onlineCount={onlineInGroup}
                          totalCount={bucket.items.length}
                          collapsed={collapsed}
                          onToggle={() => toggleServerGroup(bucket.key)}
                          title={collapsed ? i29.expandGroup : i29.collapseGroup}
                        />
                        {!collapsed &&
                          bucket.items.map((srv) => {
                    const m = metricsMap[srv.id];
                    const active = viewPage === 'server' && selectedServer?.id === srv.id;
                    return (
                      <div
                        key={srv.id}
                        onClick={() => {
                          onSelectServer(srv.id);
                          setSwitcherOpen(false);
                        }}
                        className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition ${
                          active
                            ? 'bg-lime-400 text-zinc-950'
                            : 'bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                              m?.online
                                ? active
                                  ? 'bg-zinc-950'
                                  : 'bg-emerald-400'
                                : 'bg-rose-400'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold">{srv.name}</div>
                            <div
                              className={`truncate font-mono text-[10px] ${
                                active ? 'text-zinc-800' : 'text-zinc-400'
                              }`}
                            >
                              {maskHost(srv.host, settings.privacyMode)}
                              {m?.online ? ` · ${m.latencyMs}ms` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
                          {!demoMode && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  onOpenEditServer(srv, e);
                                  setSwitcherOpen(false);
                                }}
                                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full ${
                                  active
                                    ? 'bg-black/15 text-zinc-950'
                                    : 'bg-white/10 text-zinc-200 hover:bg-white/20'
                                }`}
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  onDeleteServer(srv, e);
                                  setSwitcherOpen(false);
                                }}
                                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full ${
                                  active
                                    ? 'bg-black/15 text-zinc-950'
                                    : 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/35'
                                }`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onToggleDemoMode();
                    setSwitcherOpen(false);
                  }}
                  className={`mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border py-1.5 text-[11px] font-semibold transition ${
                    demoMode
                      ? 'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                      : 'border-white/15 bg-white/5 text-zinc-200 hover:border-cyan-400/40 hover:text-cyan-200'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${demoMode ? 'bg-amber-400' : 'bg-cyan-400'}`} />
                  <span>{labels.demo}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Circular Icon Pills & Mode Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleDemoMode}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold transition ${
              demoMode
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                : 'border-white/10 bg-[#161820] text-zinc-300 hover:border-cyan-400/40 hover:text-cyan-200'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${demoMode ? 'bg-amber-400' : 'bg-cyan-400'}`} />
            <span>{labels.demo}</span>
          </button>
          <div className="hidden items-center rounded-full border border-white/10 bg-[#161820] p-1 sm:flex">
            <button
              type="button"
              onClick={() => onToggleViewMode('simple')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                !isPro ? 'bg-lime-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {labels.simpleMode}
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('pro')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
                isPro ? 'bg-lime-400 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {labels.proMode}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddServer}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-lime-400 px-3.5 text-xs font-bold text-zinc-950 transition hover:bg-lime-300"
            title={labels.addServer}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden md:inline">{labels.addServer}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBroadcast}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#161820] text-zinc-300 transition hover:border-white/25 hover:text-white"
            title={labels.broadcast}
          >
            <Radio className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePrivacy}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition ${
              settings.privacyMode
                ? 'border-lime-400/50 bg-lime-400/20 text-lime-300'
                : 'border-white/10 bg-[#161820] text-zinc-300 hover:border-white/25 hover:text-white'
            }`}
            title={labels.privacyMode}
          >
            {settings.privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={onToggleAlerts}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#161820] text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {unreadAlerts}
                </span>
              )}
            </button>
            {alertsOpen && alertsPopover}
          </div>

          <button
            type="button"
            onClick={() => onOpenSettings('appearance')}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#161820] text-zinc-300 transition hover:border-white/25 hover:text-white"
            title={labels.settings}
          >
            <Settings className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#161820] text-rose-400 transition hover:border-rose-400/40 sm:flex"
            title={labels.support}
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content Workspace (Extra bottom padding for floating dock) */}
      <main className="relative z-10 flex-1 overflow-y-auto px-5 pt-3 pb-28 select-text">
        {showCustomOverview && selectedServer && currentMetrics && (
          <div className="mx-auto max-w-7xl space-y-4">
            {/* Row 1: Asymmetric Bento Hero + Primary Gauges */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Hero Server Identity Card */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#231d47] via-[#1c1b33] to-[#141622] p-6 lg:col-span-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3 py-1 text-[11px] font-bold text-zinc-950">
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" />
                      {labels.online} · {currentMetrics.latencyMs} ms
                    </span>
                    {(() => {
                      const pqT = getPQStrings(settings.language);
                      const isPQ = !!(currentMetrics as any).isPostQuantum;
                      const kex = (currentMetrics as any).sshKeyExchange || (isPQ ? 'mlkem768x25519-sha256' : 'curve25519-sha256');
                      const sVer = (currentMetrics as any).sshServerVersion || '';
                      return (
                        <span
                          title={isPQ ? pqT.sshPqTooltipActive(kex, sVer) : pqT.sshPqTooltipClassic(kex, sVer)}
                          className={isPQ ? 'ms-2 inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-2.5 py-1 text-[11px] font-bold text-violet-200' : 'ms-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200'}
                        >
                          <QuantumIcon className="h-3.5 w-3.5" active={isPQ} />
                          {isPQ ? pqT.badgePqActive : pqT.badgeClassic}
                        </span>
                      );
                    })()}
                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                      {selectedServer.name}
                    </h1>
                    <p className="mt-1 font-mono text-xs text-indigo-200/80">
                      {settings.privacyMode
                        ? 'user@•••.•••.•••.•••'
                        : `${selectedServer.username}@${selectedServer.host}:${selectedServer.port}`}
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200/70">
                      {v5.healthScore}
                    </span>
                    <span className="font-mono text-3xl font-black text-lime-300">
                      {currentMetrics.healthScore}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl bg-black/25 px-3.5 py-2.5">
                    <div className="text-[10px] text-indigo-200/60">OS</div>
                    <div className="mt-0.5 truncate font-semibold text-white">
                      {currentMetrics.os || 'Linux'}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 px-3.5 py-2.5">
                    <div className="text-[10px] text-indigo-200/60">UPTIME</div>
                    <div className="mt-0.5 truncate font-mono font-semibold text-white">
                      {currentMetrics.uptime || '—'}
                    </div>
                  </div>
                </div>

                {/* Quick Action Pills */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('terminal')}
                      className="flex cursor-pointer items-center gap-2 rounded-full bg-lime-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-lime-300"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      <span>{v5.openTerminal}</span>
                    </button>
                  )}
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('files')}
                      className="flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>SFTP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('processes')}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>{v5.processes}</span>
                  </button>
                </div>
              </div>

              {/* Circular Radial Gauges Bento Tile */}
              <div className="flex flex-col justify-between rounded-[28px] border border-white/[0.07] bg-[#161820] p-6 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {v5.liveGauges}
                  </span>
                  <span className="rounded-full bg-white/5 px-3 py-1 font-mono text-[11px] text-zinc-300">
                    Load: {currentMetrics.load1.toFixed(2)} / {currentMetrics.load5.toFixed(2)} / {currentMetrics.load15.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 py-2">
                  <RadialGauge
                    value={currentMetrics.cpuPercent}
                    label="CPU"
                    sublabel={`${currentMetrics.cpuCores || 1} vCPU`}
                    color="#bef264"
                  />
                  <RadialGauge
                    value={currentMetrics.ramPercent}
                    label="RAM"
                    sublabel={`${currentMetrics.ramUsedGB.toFixed(1)} / ${currentMetrics.ramTotalGB.toFixed(1)} GB`}
                    color="#38bdf8"
                  />
                  <RadialGauge
                    value={currentMetrics.diskPercent}
                    label="DISK"
                    sublabel={`${currentMetrics.diskUsedGB.toFixed(0)} / ${currentMetrics.diskTotalGB.toFixed(0)} GB`}
                    color="#c084fc"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Telemetry Sparklines + Network + Docker/Services Tiles */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
              {/* CPU Trend Tile */}
              <div className="rounded-[26px] border border-white/[0.07] bg-[#161820] p-5 lg:col-span-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-400/15 text-lime-300">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-white">CPU Trend</span>
                  </div>
                  <span className="font-mono text-lg font-extrabold text-lime-300">
                    {currentMetrics.cpuPercent.toFixed(1)}%
                  </span>
                </div>
                <MiniSparkBars
                  values={currentHistory.map((h) => h.cpu)}
                  color="#bef264"
                />
              </div>

              {/* Network I/O Tile */}
              <div className="rounded-[26px] border border-white/[0.07] bg-[#14202b] p-5 lg:col-span-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
                      <Network className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold text-white">
                      {v5.networkIO}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-sky-300">
                    {currentMetrics.openPorts?.length || 0} ports
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-[10px] font-semibold uppercase text-sky-200/70">RX ↓</div>
                    <div className="mt-1 font-mono text-base font-bold text-white">
                      {formatRate(currentMetrics.netRxKBps)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-[10px] font-semibold uppercase text-emerald-200/70">TX ↑</div>
                    <div className="mt-1 font-mono text-base font-bold text-white">
                      {formatRate(currentMetrics.netTxKBps)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Subsystems Tile */}
              <div className="grid grid-cols-2 gap-3 lg:col-span-4">
                <button
                  type="button"
                  onClick={() => onSelectTab('docker')}
                  className="flex cursor-pointer flex-col justify-between rounded-[26px] border border-white/[0.07] bg-[#1b1628] p-4 text-start transition hover:border-purple-400/40"
                >
                  <div className="flex items-center justify-between">
                    <Layers className="h-4 w-4 text-purple-300" />
                    <span className="font-mono text-xs text-purple-200/70">Docker</span>
                  </div>
                  <div className="mt-3">
                    <div className="font-mono text-2xl font-black text-white">
                      {currentMetrics.containers?.length || 0}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {v5.containers}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTab('services')}
                  className="flex cursor-pointer flex-col justify-between rounded-[26px] border border-white/[0.07] bg-[#18221d] p-4 text-start transition hover:border-emerald-400/40"
                >
                  <div className="flex items-center justify-between">
                    <Server className="h-4 w-4 text-emerald-300" />
                    <span className="font-mono text-xs text-emerald-200/70">Systemd</span>
                  </div>
                  <div className="mt-3">
                    <div className="font-mono text-2xl font-black text-white">
                      {currentMetrics.services?.length || 0}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {currentMetrics.failedServices > 0
                        ? `${currentMetrics.failedServices} failed`
                        : v5.allHealthy}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Row 3: Top Processes & Disk Partitions Bento */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-[26px] border border-white/[0.07] bg-[#161820] p-5 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    {v5.topProcesses}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTab('processes')}
                    className="cursor-pointer rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold text-lime-300 hover:bg-white/10"
                  >
                    {v5.viewAll}
                  </button>
                </div>
                <div className="space-y-2">
                  {(currentMetrics.processes || []).slice(0, 5).map((proc) => (
                    <div
                      key={proc.pid}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                          {proc.pid}
                        </span>
                        <span className="truncate font-semibold text-white">{proc.command}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-4 font-mono text-[11px]">
                        <span className="text-lime-300">CPU {proc.cpu.toFixed(1)}%</span>
                        <span className="text-sky-300">RAM {proc.mem.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[26px] border border-white/[0.07] bg-[#161820] p-5 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-purple-300" />
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      {v5.storageVolumes}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {currentMetrics.kernel?.split('-')[0] || appVersion}
                  </span>
                </div>
                <div className="space-y-3">
                  {(currentMetrics.disks || []).slice(0, 4).map((d) => (
                    <div key={d.mount} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-zinc-200">{d.mount}</span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {d.usedGB.toFixed(1)} / {d.totalGB.toFixed(1)} GB ({d.percent.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-400"
                          style={{ width: `${Math.min(100, d.percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        <div className={showCustomOverview ? "hidden" : "zd-surface-scope mx-auto max-w-7xl"}>{children}</div>
      </main>

      {/* Floating Bottom Pill Navigation Dock */}
      <nav className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-[#161820]/95 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
          <button
            type="button"
            onClick={onSelectFleet}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition ${
              viewPage === 'fleet'
                ? 'bg-lime-400 text-zinc-950'
                : 'text-zinc-400 hover:bg-white/8 hover:text-white'
            }`}
            title={labels.fleet}
          >
            <LayoutGrid className="h-4 w-4" />
            {viewPage === 'fleet' && <span>{labels.fleet}</span>}
          </button>

          <div className="mx-0.5 h-5 w-px bg-white/10" />

          {visibleTabs.map((tab) => {
            const active = viewPage === 'server' && activeTab === tab.id;
            const hasLivePty =
              tab.id === 'terminal' &&
              selectedServer &&
              ptyStatusMap[selectedServer.id] === 'connected';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (viewPage !== 'server' && selectedServer) {
                    onSelectServer(selectedServer.id);
                  }
                  onSelectTab(tab.id);
                }}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-lime-400 text-zinc-950'
                    : 'text-zinc-400 hover:bg-white/8 hover:text-white'
                }`}
                title={tab.label}
              >
                {tab.icon}
                {active && <span>{tab.label}</span>}
                {!active && typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
                    {tab.badge}
                  </span>
                )}
                {hasLivePty && !active && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}