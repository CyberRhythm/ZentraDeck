import { getPQStrings } from '../pqI18n';
import QuantumIcon from '../QuantumIcon';
import { useMemo, useState } from 'react';
import {
  Activity,
  Bell,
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
  Search,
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

export default function AtelierShell({
  appVersion,
  isRtl,
  isPro,
  demoMode,
  settings,
  servers,
  selectedServer,
  metricsMap,
  currentMetrics,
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
  const [query, setQuery] = useState('');
  const v5 = getV05Strings(settings.language);
  const i29 = getIssue29Strings(settings.language);
  const { isCollapsed: isGroupCollapsed, toggleGroup: toggleServerGroup } = useCollapsedServerGroups();
  const visibleTabs = navTabs.filter((t) => !t.proOnly || isPro);

  const filteredServers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return servers;
    return servers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.host.toLowerCase().includes(q) ||
        (s.group || '').toLowerCase().includes(q)
    );
  }, [servers, query]);

const showCustomOverview =
    viewPage === 'server' &&
    activeTab === 'overview' &&
    !!selectedServer &&
    !!currentMetrics?.online;

  const renderServerRow = (srv: AppShellProps['servers'][number]) => {
    const m = metricsMap[srv.id];
    const active = viewPage === 'server' && selectedServer?.id === srv.id;
    const ptyLive = ptyStatusMap[srv.id] === 'connected';
    return (
      <div
        key={srv.id}
        onClick={() => onSelectServer(srv.id)}
        className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 transition ${
          active
            ? 'bg-[#1c1917] text-[#faf8f4] shadow-sm'
            : 'text-[#3c3834] hover:bg-[#d8d3c8]/75'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              m?.online
                ? active
                  ? 'bg-emerald-400'
                  : 'bg-[#0f766e]'
                : active
                  ? 'bg-rose-300'
                  : 'bg-rose-600'
            }`}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-xs font-semibold">{srv.name}</span>
              {ptyLive && (
                <span
                  className={`rounded px-1 text-[9px] font-bold ${
                    active ? 'bg-[#0f766e] text-white' : 'bg-[#0f766e]/15 text-[#0f766e]'
                  }`}
                >
                  SSH
                </span>
              )}
            </div>
            <div
              className={`truncate font-mono text-[10px] ${
                active ? 'text-[#c9c3b8]' : 'text-[#736c63]'
              }`}
            >
              {maskHost(srv.host, settings.privacyMode)}
              {m?.online ? ` · ${m.latencyMs}ms` : ''}
            </div>
          </div>
        </div>

        {!demoMode && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={(e) => onOpenEditServer(srv, e)}
              className={`cursor-pointer rounded-lg p-1 ${
                active
                  ? 'text-[#d6d1c7] hover:bg-white/15 hover:text-white'
                  : 'text-[#78716c] hover:bg-[#cbc5b8] hover:text-[#1c1917]'
              }`}
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={(e) => onDeleteServer(srv, e)}
              className={`cursor-pointer rounded-lg p-1 ${
                active
                  ? 'text-[#d6d1c7] hover:bg-rose-500/25 hover:text-rose-200'
                  : 'text-[#78716c] hover:bg-rose-100 hover:text-rose-700'
              }`}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex h-screen w-screen flex-col overflow-hidden bg-[#ece9e2] text-[#1c1917] select-none"
    >
      {/* Unified Warm Architectural Topbar */}
      <header className="relative z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#d6d1c6] bg-[#f5f3ee]/95 px-4 backdrop-blur-md">
        {/* Left: Brand */}
        <div className="flex shrink-0 items-center gap-2.5">
          <img src={zentraLogo} alt="ZentraDeck" className="h-7 w-7 rounded-lg object-contain" />
          <div className="hidden flex-col sm:flex">
            <span className="text-xs font-bold leading-tight text-[#1c1917]">ZentraDeck</span>
            <span className="font-mono text-[10px] text-[#78716c]">{appVersion}</span>
          </div>
        </div>

        {/* Center: Tactile Segmented Control */}
        <div className="flex min-w-0 max-w-2xl items-center overflow-x-auto rounded-xl border border-[#d6d1c6] bg-[#e6e2d9] p-1">
          {visibleTabs.map((tab) => {
            const active = viewPage === 'server' && activeTab === tab.id;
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
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#faf8f4] text-[#0f766e] shadow-xs ring-1 ring-[#d6d1c6]'
                    : 'text-[#57534e] hover:text-[#1c1917]'
                }`}
              >
                {tab.icon}
                <span className="hidden xl:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Studio Controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden items-center rounded-lg border border-[#d6d1c6] bg-[#e6e2d9] p-0.5 md:flex">
            <button
              type="button"
              onClick={() => onToggleViewMode('simple')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                !isPro ? 'bg-[#faf8f4] text-[#1c1917] shadow-xs' : 'text-[#57534e] hover:text-[#1c1917]'
              }`}
            >
              {labels.simpleMode}
            </button>
            <button
              type="button"
              onClick={() => onToggleViewMode('pro')}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                isPro ? 'bg-[#faf8f4] text-[#0f766e] shadow-xs' : 'text-[#57534e] hover:text-[#1c1917]'
              }`}
            >
              {labels.proMode}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBroadcast}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#faf8f4] text-[#44403c] transition hover:border-[#0f766e]/50 hover:text-[#0f766e]"
            title={labels.broadcast}
          >
            <Radio className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePrivacy}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition ${
              settings.privacyMode
                ? 'border-[#0f766e] bg-[#0f766e]/12 text-[#0f766e]'
                : 'border-[#d6d1c6] bg-[#faf8f4] text-[#44403c] hover:border-[#b8b2a5]'
            }`}
            title={labels.privacyMode}
          >
            {settings.privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={onToggleAlerts}
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#faf8f4] text-[#44403c] transition hover:border-[#b8b2a5] hover:text-[#1c1917]"
            >
              <Bell className="h-4 w-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                  {unreadAlerts}
                </span>
              )}
            </button>
            {alertsOpen && alertsPopover}
          </div>

          <button
            type="button"
            onClick={() => onOpenSettings('appearance')}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d6d1c6] bg-[#faf8f4] text-[#44403c] transition hover:border-[#0f766e]/50 hover:text-[#0f766e]"
            title={labels.settings}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Master-Detail Body */}
      <div className="flex min-h-0 flex-1">
        {/* Master Warm Linen Sidebar */}
        <aside className="flex w-64 shrink-0 flex-col border-e border-[#d6d1c6] bg-[#e3dfd6]">
          <div className="space-y-2.5 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[#78716c]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={v5.filterServers}
                className="w-full rounded-lg border border-[#cfc9bc] bg-[#f7f5f0] py-1.5 ps-8 pe-3 text-xs text-[#1c1917] placeholder:text-[#8c857b] outline-none focus:border-[#0f766e]"
              />
            </div>

            <button
              type="button"
              onClick={onSelectFleet}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                viewPage === 'fleet'
                  ? 'bg-[#0f766e] text-[#faf8f4] shadow-xs'
                  : 'border border-[#d6d1c6] bg-[#f5f3ee] text-[#292524] hover:bg-[#faf8f4]'
              }`}
            >
              <span className="flex items-center gap-2">
                <LayoutGrid className="h-3.5 w-3.5" />
                {labels.fleet}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                  viewPage === 'fleet' ? 'bg-white/20 text-white' : 'bg-[#e6e2d9] text-[#57534e]'
                }`}
              >
                {servers.length}
              </span>
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-3">
            {groupServersByName(filteredServers, i29.ungrouped).map((bucket) => {
              const collapsed = isGroupCollapsed(bucket.key);
              const onlineInGroup = bucket.items.filter((s) => metricsMap[s.id]?.online).length;
              const sorted = [...bucket.items].sort(
                (a, b) => Number(Boolean(metricsMap[b.id]?.online)) - Number(Boolean(metricsMap[a.id]?.online))
              );
              return (
                <div key={bucket.key} className="space-y-1">
                  <ServerGroupHeader
                    variant="atelier"
                    label={bucket.label}
                    language={settings.language}
                    onlineCount={onlineInGroup}
                    totalCount={bucket.items.length}
                    collapsed={collapsed}
                    onToggle={() => toggleServerGroup(bucket.key)}
                    title={collapsed ? i29.expandGroup : i29.collapseGroup}
                  />
                  {!collapsed && sorted.map(renderServerRow)}
                </div>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-[#d6d1c6] p-3">
            <button
              type="button"
              onClick={onToggleDemoMode}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
                demoMode
                  ? 'border-amber-700/35 bg-amber-600/15 text-[#92400e] hover:bg-amber-600/20'
                  : 'border-[#d6d1c6] bg-[#faf8f4] text-[#44403c] hover:border-[#0f766e]/50 hover:text-[#0f766e]'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${demoMode ? 'bg-amber-500' : 'bg-[#0f766e]'}`} />
              <span>{labels.demo}</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAddServer}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0f766e] py-2 text-xs font-semibold text-[#faf8f4] shadow-xs transition hover:bg-[#115e59]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{labels.addServer}</span>
              </button>
              <button
                type="button"
                onClick={onOpenSupport}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#cfc9bc] bg-[#f7f5f0] text-rose-700 transition hover:bg-rose-50"
                title={labels.support}
              >
                <Heart className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Warm Stone Detail Canvas */}
        <main className="relative flex-1 overflow-y-auto p-6 select-text">
          {showCustomOverview && selectedServer && currentMetrics && (
            <div className="mx-auto max-w-6xl space-y-6">
              {/* Server Identity Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d6d1c6] pb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight text-[#1c1917]">
                      {selectedServer.name}
                    </h1>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0f766e]/25 bg-[#0f766e]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0f766e]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0f766e]" />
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
                          className={isPQ ? 'inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700' : 'inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700'}
                        >
                          <QuantumIcon className="h-3.5 w-3.5" active={isPQ} />
                          {isPQ ? pqT.badgePqActive : pqT.badgeClassic}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#666058]">
                    {settings.privacyMode
                      ? 'user@•••.•••.•••.•••'
                      : `${selectedServer.username}@${selectedServer.host}:${selectedServer.port}`}{' '}
                    · {currentMetrics.os || 'Linux'} · {currentMetrics.uptime || '—'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('terminal')}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0f766e] px-3.5 py-2 text-xs font-semibold text-[#faf8f4] shadow-xs transition hover:bg-[#115e59]"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      <span>{v5.sshTerminal}</span>
                    </button>
                  )}
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('files')}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cfc9bc] bg-[#f9f7f3] px-3.5 py-2 text-xs font-semibold text-[#292524] shadow-xs transition hover:border-[#0f766e]/40 hover:text-[#0f766e]"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>SFTP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('processes')}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cfc9bc] bg-[#f9f7f3] px-3.5 py-2 text-xs font-semibold text-[#292524] shadow-xs transition hover:border-[#0f766e]/40 hover:text-[#0f766e]"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>{v5.processes}</span>
                  </button>
                </div>
              </div>

              {/* 4 Tactile Warm Ivory KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#666058]">
                    <span>CPU</span>
                    <Cpu className="h-4 w-4 text-[#0f766e]" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-[#1c1917]">
                    {currentMetrics.cpuPercent.toFixed(1)}%
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e6e2d9]">
                    <div
                      className="h-full rounded-full bg-[#0f766e]"
                      style={{ width: `${Math.min(100, currentMetrics.cpuPercent)}%` }}
                    />
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#78716c]">
                    {currentMetrics.cpuCores || 1} cores · load {currentMetrics.load1.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#666058]">
                    <span>{v5.memoryLabel}</span>
                    <Server className="h-4 w-4 text-[#b45309]" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-[#1c1917]">
                    {currentMetrics.ramPercent.toFixed(0)}%
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e6e2d9]">
                    <div
                      className="h-full rounded-full bg-[#b45309]"
                      style={{ width: `${Math.min(100, currentMetrics.ramPercent)}%` }}
                    />
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#78716c]">
                    {currentMetrics.ramUsedGB.toFixed(1)} / {currentMetrics.ramTotalGB.toFixed(1)} GB
                  </div>
                </div>

                <div className="rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#666058]">
                    <span>{v5.storageLabel}</span>
                    <HardDrive className="h-4 w-4 text-[#1c1917]" />
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-[#1c1917]">
                    {currentMetrics.diskPercent.toFixed(0)}%
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e6e2d9]">
                    <div
                      className="h-full rounded-full bg-[#292524]"
                      style={{ width: `${Math.min(100, currentMetrics.diskPercent)}%` }}
                    />
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#78716c]">
                    {currentMetrics.diskUsedGB.toFixed(0)} / {currentMetrics.diskTotalGB.toFixed(0)} GB
                  </div>
                </div>

                <div className="rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#666058]">
                    <span>{v5.networkLabel}</span>
                    <Network className="h-4 w-4 text-[#0f766e]" />
                  </div>
                  <div className="mt-2 font-mono text-lg font-bold text-[#1c1917]">
                    ↓ {formatRate(currentMetrics.netRxKBps)}
                  </div>
                  <div className="font-mono text-sm font-semibold text-[#666058]">
                    ↑ {formatRate(currentMetrics.netTxKBps)}
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-[#78716c]">
                    Health {currentMetrics.healthScore}/100
                  </div>
                </div>
              </div>

              {/* Clean Grouped Details */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] shadow-[0_2px_10px_rgba(28,25,23,0.04)] lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#e6e2d9] px-5 py-3.5">
                    <span className="text-xs font-bold text-[#1c1917]">
                      {v5.activeProcesses}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTab('processes')}
                      className="cursor-pointer text-xs font-semibold text-[#0f766e] hover:underline"
                    >
                      {v5.manageAll}
                    </button>
                  </div>
                  <div className="divide-y divide-[#ece8df]">
                    {(currentMetrics.processes || []).slice(0, 6).map((proc) => (
                      <div
                        key={proc.pid}
                        className="flex items-center justify-between px-5 py-3 text-xs hover:bg-[#f2efe8]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="rounded-md bg-[#e8e4db] px-2 py-0.5 font-mono text-[10px] text-[#57534e]">
                            {proc.pid}
                          </span>
                          <span className="truncate font-medium text-[#1c1917]">{proc.command}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-4 font-mono text-[11px]">
                          <span className="font-semibold text-[#0f766e]">
                            {proc.cpu.toFixed(1)}% CPU
                          </span>
                          <span className="text-[#666058]">{proc.mem.toFixed(1)}% RAM</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-5">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectTab('docker')}
                      className="cursor-pointer rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-4 text-start shadow-[0_2px_10px_rgba(28,25,23,0.04)] transition hover:border-[#0f766e]"
                    >
                      <Layers className="h-4 w-4 text-[#0f766e]" />
                      <div className="mt-2 font-mono text-xl font-bold text-[#1c1917]">
                        {currentMetrics.containers?.length || 0}
                      </div>
                      <div className="text-[11px] text-[#666058]">{v5.dockerContainersLabel}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTab('services')}
                      className="cursor-pointer rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-4 text-start shadow-[0_2px_10px_rgba(28,25,23,0.04)] transition hover:border-[#0f766e]"
                    >
                      <Server className="h-4 w-4 text-[#b45309]" />
                      <div className="mt-2 font-mono text-xl font-bold text-[#1c1917]">
                        {currentMetrics.services?.length || 0}
                      </div>
                      <div className="text-[11px] text-[#666058]">{v5.systemdUnitsLabel}</div>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-[#d8d3c8] bg-[#f9f7f3] p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
                    <div className="mb-3 text-xs font-bold text-[#1c1917]">
                      {v5.mountedVolumes}
                    </div>
                    <div className="space-y-3">
                      {(currentMetrics.disks || []).slice(0, 4).map((d) => (
                        <div key={d.mount} className="space-y-1">
                          <div className="flex justify-between font-mono text-[11px]">
                            <span className="font-semibold text-[#292524]">{d.mount}</span>
                            <span className="text-[#666058]">
                              {d.usedGB.toFixed(1)} / {d.totalGB.toFixed(1)} GB
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#e6e2d9]">
                            <div
                              className="h-full rounded-full bg-[#0f766e]"
                              style={{ width: `${Math.min(100, d.percent)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className={showCustomOverview ? 'hidden' : 'zd-surface-scope mx-auto max-w-6xl'}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}