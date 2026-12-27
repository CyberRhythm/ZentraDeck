import { getPQStrings } from '../pqI18n';
import QuantumIcon from '../QuantumIcon';
import {
  Activity,
  Bell,
  Eye,
  EyeOff,
  FolderOpen,
  Heart,
  LayoutGrid,
  Pencil,
  Plus,
  Radio,
  Settings,
  Terminal,
  Trash2,
} from 'lucide-react';
import zentraLogo from '../assets/images/zentradeck-logo.png';
import type { AppShellProps } from './types';
import { Fragment } from 'react';
import { getV05Strings } from '../v05I18n';
import ServerGroupHeader from '../ServerGroupHeader';
import { groupServersByName, useCollapsedServerGroups } from '../serverGroupUtils';
import { getIssue29Strings } from '../issue29I18n';

function formatRate(kbps: number): string {
  if (!kbps || kbps < 0) return '0.0 KB/s';
  if (kbps >= 1024) return `${(kbps / 1024).toFixed(2)} MB/s`;
  return `${kbps.toFixed(1)} KB/s`;
}

function MeterBar({ value, color }: { value: number; color: string }) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div className="h-2 w-full bg-[#1e222a]">
      <div
        className="h-full transition-all duration-300"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export default function CockpitShell({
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
  const v5 = getV05Strings(settings.language);
  const i29 = getIssue29Strings(settings.language);
  const { isCollapsed: isGroupCollapsed, toggleGroup: toggleServerGroup } = useCollapsedServerGroups();
  const visibleTabs = navTabs.filter((t) => !t.proOnly || isPro);
  const onlineTotal = servers.filter((s) => metricsMap[s.id]?.online).length;
  const activePtyCount = Object.values(ptyStatusMap).filter((s) => s === 'connected').length;

  const showCustomOverview =
    viewPage === 'server' &&
    activeTab === 'overview' &&
    !!selectedServer &&
    !!currentMetrics?.online;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex h-screen w-screen flex-col overflow-hidden bg-[#0a0b0d] text-zinc-100 select-none"
    >
      {/* Top IDE-Style Server Tab Strip */}
      <header className="relative z-40 flex h-11 shrink-0 items-stretch border-b border-[#232730] bg-[#101216]">
        {/* Brand Square */}
        <button
          type="button"
          onClick={onSelectFleet}
          className={`flex w-14 shrink-0 cursor-pointer items-center justify-center border-e border-[#232730] transition ${
            viewPage === 'fleet' ? 'bg-amber-500/15' : 'hover:bg-white/[0.04]'
          }`}
          title={`ZentraDeck ${appVersion} · ${labels.fleet}`}
        >
          <img src={zentraLogo} alt="ZentraDeck" className="h-6 w-6 object-contain" />
        </button>

        {/* Horizontal Server Tabs */}
        <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
          <button
            type="button"
            onClick={onSelectFleet}
            className={`flex shrink-0 cursor-pointer items-center gap-2 border-e border-[#232730] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition ${
              viewPage === 'fleet'
                ? 'border-t-2 border-t-amber-500 bg-[#0a0b0d] text-amber-400'
                : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{labels.fleet}</span>
            <span className="bg-[#1b1f27] px-1.5 py-0.5 text-[10px] text-zinc-300">
              {onlineTotal}/{servers.length}
            </span>
          </button>

          {groupServersByName(servers, i29.ungrouped).map((bucket) => {
            const collapsed = isGroupCollapsed(bucket.key);
            const onlineInGroup = bucket.items.filter((s) => metricsMap[s.id]?.online).length;
            return (
              <Fragment key={bucket.key}>
                <ServerGroupHeader
                  variant="cockpit"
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
            const isSelected = viewPage === 'server' && selectedServer?.id === srv.id;
            const ptyLive = ptyStatusMap[srv.id] === 'connected';
            return (
              <div
                key={srv.id}
                onClick={() => onSelectServer(srv.id)}
                className={`group flex shrink-0 cursor-pointer items-center gap-2 border-e border-[#232730] px-3.5 font-mono text-[11px] transition ${
                  isSelected
                    ? 'border-t-2 border-t-amber-500 bg-[#0a0b0d] text-white'
                    : 'bg-[#101216] text-zinc-400 hover:bg-[#15181e] hover:text-zinc-200'
                }`}
              >
                <span
                  className={`h-2 w-2 shrink-0 ${
                    m?.online ? 'bg-emerald-400' : 'bg-rose-500'
                  }`}
                />
                <span className="max-w-[130px] truncate font-semibold">{srv.name}</span>
                {ptyLive && (
                  <span className="bg-emerald-500/20 px-1 text-[9px] font-bold text-emerald-300">
                    SSH
                  </span>
                )}
                {!demoMode && (
                  <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => onOpenEditServer(srv, e)}
                      className="cursor-pointer p-0.5 text-zinc-400 hover:text-amber-400"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => onDeleteServer(srv, e)}
                      className="cursor-pointer p-0.5 text-zinc-400 hover:text-rose-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
              </Fragment>
            );
          })}

          <button
            type="button"
            onClick={onOpenAddServer}
            className="flex shrink-0 cursor-pointer items-center gap-1 border-e border-[#232730] px-3 font-mono text-[11px] font-semibold text-amber-400 transition hover:bg-amber-500/10"
            title={labels.addServer}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>NEW</span>
          </button>
        </div>

        {/* Right Command Buttons (Sharp 2px Engineering Style) */}
        <div className="flex shrink-0 items-center gap-1 border-s border-[#232730] px-2">
          <button
            type="button"
            onClick={() => onToggleViewMode(isPro ? 'simple' : 'pro')}
            className={`cursor-pointer border px-2 py-1 font-mono text-[10px] font-bold uppercase transition ${
              isPro
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-[#2b303b] bg-[#161920] text-zinc-400 hover:text-white'
            }`}
          >
            {isPro ? 'PRO' : 'LITE'}
          </button>

          <button
            type="button"
            onClick={onOpenBroadcast}
            className="flex h-7 w-7 cursor-pointer items-center justify-center border border-[#2b303b] bg-[#161920] text-zinc-300 transition hover:border-amber-500/50 hover:text-amber-300"
            title={labels.broadcast}
          >
            <Radio className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePrivacy}
            className={`flex h-7 w-7 cursor-pointer items-center justify-center border transition ${
              settings.privacyMode
                ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                : 'border-[#2b303b] bg-[#161920] text-zinc-300 hover:text-white'
            }`}
            title={labels.privacyMode}
          >
            {settings.privacyMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={onToggleAlerts}
              className="relative flex h-7 w-7 cursor-pointer items-center justify-center border border-[#2b303b] bg-[#161920] text-zinc-300 transition hover:text-white"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadAlerts > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center bg-rose-600 font-mono text-[9px] font-bold text-white">
                  {unreadAlerts}
                </span>
              )}
            </button>
            {alertsOpen && alertsPopover}
          </div>
        </div>
      </header>

      {/* Body: Slim Left Tool Rail + Main Engineering Deck */}
      <div className="flex min-h-0 flex-1">
        {/* Slim 56px Vertical Icon Rail */}
        <aside className="flex w-14 shrink-0 flex-col items-center justify-between border-e border-[#232730] bg-[#101216] py-2">
          <div className="flex w-full flex-col items-center gap-1">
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
                  title={tab.label}
                  className={`relative flex h-10 w-full cursor-pointer items-center justify-center transition ${
                    active
                      ? 'bg-amber-500/12 text-amber-400 before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:bg-amber-500'
                      : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  {tab.icon}
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span className="absolute right-1 top-1 bg-[#232730] px-1 font-mono text-[8px] font-bold text-zinc-300">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-col items-center gap-1 border-t border-[#232730] pt-2">
            <button
              type="button"
              onClick={() => onOpenSettings('appearance')}
              title={labels.settings}
              className="flex h-10 w-full cursor-pointer items-center justify-center text-zinc-500 transition hover:bg-white/[0.04] hover:text-amber-400"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSupport}
              title={labels.support}
              className="flex h-10 w-full cursor-pointer items-center justify-center text-zinc-500 transition hover:bg-white/[0.04] hover:text-rose-400"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </aside>

        {/* Main Scroll Workspace */}
        <main className="relative flex-1 overflow-y-auto bg-[#0a0b0d] p-4 select-text">
          {showCustomOverview && selectedServer && currentMetrics && (
            <div className="space-y-3">
              {/* Top Host Command Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#232730] bg-[#111318] px-4 py-3">
                <div className="flex flex-wrap items-center gap-4 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 bg-emerald-400" />
                    <span className="text-sm font-bold text-white">{selectedServer.name}</span>
                  </div>
                  <span className="text-xs text-zinc-400">
                    {settings.privacyMode
                      ? 'user@***.***.***.***'
                      : `${selectedServer.username}@${selectedServer.host}:${selectedServer.port}`}
                  </span>
                  <span className="border border-[#232730] bg-[#0a0b0d] px-2 py-0.5 text-[11px] text-amber-400">
                    RTT {currentMetrics.latencyMs}ms
                  </span>
                    {(() => {
                      const pqT = getPQStrings(settings.language);
                      const isPQ = !!(currentMetrics as any).isPostQuantum;
                      const kex = (currentMetrics as any).sshKeyExchange || (isPQ ? 'mlkem768x25519-sha256' : 'curve25519-sha256');
                      const sVer = (currentMetrics as any).sshServerVersion || '';
                      return (
                        <span
                          title={isPQ ? pqT.sshPqTooltipActive(kex, sVer) : pqT.sshPqTooltipClassic(kex, sVer)}
                          className={isPQ ? 'inline-flex items-center gap-1 border border-violet-400/40 bg-violet-950/50 px-2 py-0.5 text-[11px] text-violet-200' : 'inline-flex items-center gap-1 border border-amber-400/30 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300'}
                        >
                          <QuantumIcon className="h-3 w-3" active={isPQ} />
                          {isPQ ? pqT.badgePqActive : pqT.badgeClassic}
                        </span>
                      );
                    })()}
                  <span className="border border-[#232730] bg-[#0a0b0d] px-2 py-0.5 text-[11px] text-zinc-300">
                    UP {currentMetrics.uptime || '—'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('terminal')}
                      className="flex cursor-pointer items-center gap-1.5 border border-amber-500 bg-amber-500 px-3 py-1.5 font-mono text-[11px] font-bold text-zinc-950 transition hover:bg-amber-400"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      <span>PTY SHELL</span>
                    </button>
                  )}
                  {isPro && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('files')}
                      className="flex cursor-pointer items-center gap-1.5 border border-[#2e3440] bg-[#161920] px-3 py-1.5 font-mono text-[11px] font-bold text-zinc-200 transition hover:border-amber-500/60"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>SFTP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectTab('processes')}
                    className="flex cursor-pointer items-center gap-1.5 border border-[#2e3440] bg-[#161920] px-3 py-1.5 font-mono text-[11px] font-bold text-zinc-200 transition hover:border-amber-500/60"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>PROC</span>
                  </button>
                </div>
              </div>

              {/* Dense 4-Cell Telemetry Matrix (Hairline Grid) */}
              <div className="grid grid-cols-1 gap-px border border-[#232730] bg-[#232730] sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2 bg-[#111318] p-4 font-mono">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>CPU UTILIZATION</span>
                    <span>{currentMetrics.cpuCores || 1} CORES</span>
                  </div>
                  <div className="text-2xl font-bold text-amber-400">
                    {currentMetrics.cpuPercent.toFixed(1)}%
                  </div>
                  <MeterBar value={currentMetrics.cpuPercent} color="#f59e0b" />
                  <div className="text-[10px] text-zinc-500">
                    LOAD {currentMetrics.load1.toFixed(2)} / {currentMetrics.load5.toFixed(2)} / {currentMetrics.load15.toFixed(2)}
                  </div>
                </div>

                <div className="space-y-2 bg-[#111318] p-4 font-mono">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>{v5.memorySwapLabel}</span>
                    <span>{currentMetrics.ramPercent.toFixed(0)}%</span>
                  </div>
                  <div className="text-2xl font-bold text-sky-400">
                    {currentMetrics.ramUsedGB.toFixed(2)} GB
                  </div>
                  <MeterBar value={currentMetrics.ramPercent} color="#38bdf8" />
                  <div className="text-[10px] text-zinc-500">
                    TOTAL {currentMetrics.ramTotalGB.toFixed(1)} GB · SWAP {currentMetrics.swapUsedGB.toFixed(1)} GB
                  </div>
                </div>

                <div className="space-y-2 bg-[#111318] p-4 font-mono">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>ROOT STORAGE</span>
                    <span>{currentMetrics.diskPercent.toFixed(0)}%</span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-400">
                    {currentMetrics.diskUsedGB.toFixed(1)} GB
                  </div>
                  <MeterBar value={currentMetrics.diskPercent} color="#10b981" />
                  <div className="text-[10px] text-zinc-500">
                    CAP {currentMetrics.diskTotalGB.toFixed(1)} GB · {currentMetrics.disks?.length || 0} MOUNTS
                  </div>
                </div>

                <div className="space-y-2 bg-[#111318] p-4 font-mono">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>NET THROUGHPUT</span>
                    <span>SCORE {currentMetrics.healthScore}</span>
                  </div>
                  <div className="text-base font-bold text-white">
                    ↓ {formatRate(currentMetrics.netRxKBps)}
                  </div>
                  <div className="text-base font-bold text-zinc-300">
                    ↑ {formatRate(currentMetrics.netTxKBps)}
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    PORTS {currentMetrics.openPorts?.length || 0} · FW {currentMetrics.firewallStatus || 'N/A'}
                  </div>
                </div>
              </div>

              {/* Split Panels: Process Table + Disks & Subsystems */}
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                <div className="border border-[#232730] bg-[#111318] lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#232730] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    <span>{v5.activeProcessMatrix}</span>
                    <button
                      type="button"
                      onClick={() => onSelectTab('processes')}
                      className="cursor-pointer text-amber-400 hover:underline"
                    >
                      OPEN TASK MGR →
                    </button>
                  </div>
                  <table className="w-full text-start font-mono text-xs">
                    <thead>
                      <tr className="border-b border-[#232730] bg-[#0d0f13] text-[10px] text-zinc-500">
                        <th className="px-3 py-2 text-start">PID</th>
                        <th className="px-3 py-2 text-start">PROCESS</th>
                        <th className="px-3 py-2 text-end">CPU%</th>
                        <th className="px-3 py-2 text-end">MEM%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1d2129]">
                      {(currentMetrics.processes || []).slice(0, 8).map((p) => (
                        <tr key={p.pid} className="hover:bg-white/[0.02]">
                          <td className="px-3 py-1.5 text-zinc-500">{p.pid}</td>
                          <td className="max-w-[200px] truncate px-3 py-1.5 text-zinc-200">{p.command}</td>
                          <td className="px-3 py-1.5 text-end text-amber-400">{p.cpu.toFixed(1)}</td>
                          <td className="px-3 py-1.5 text-end text-sky-400">{p.mem.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-3 lg:col-span-5">
                  <div className="border border-[#232730] bg-[#111318]">
                    <div className="border-b border-[#232730] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      {v5.hostSpec}
                    </div>
                    <div className="divide-y divide-[#1d2129] font-mono text-xs">
                      <div className="flex justify-between px-3.5 py-2">
                        <span className="text-zinc-500">HOSTNAME</span>
                        <span className="text-zinc-200">{currentMetrics.hostname || selectedServer.name}</span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2">
                        <span className="text-zinc-500">OS</span>
                        <span className="truncate text-zinc-200">{currentMetrics.os || 'Linux'}</span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2">
                        <span className="text-zinc-500">KERNEL</span>
                        <span className="truncate text-zinc-200">{currentMetrics.kernel || '—'}</span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2">
                        <span className="text-zinc-500">DOCKER / SYSTEMD</span>
                        <span className="text-amber-400">
                          {currentMetrics.containers?.length || 0} CT · {currentMetrics.services?.length || 0} SVC
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 border border-[#232730] bg-[#111318]">
                    <div className="border-b border-[#232730] px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                      {v5.mountTable}
                    </div>
                    <div className="space-y-2.5 p-3.5 font-mono text-xs">
                      {(currentMetrics.disks || []).slice(0, 4).map((d) => (
                        <div key={d.mount} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-zinc-200">{d.mount}</span>
                            <span className="text-zinc-400">
                              {d.usedGB.toFixed(1)}/{d.totalGB.toFixed(1)}G ({d.percent.toFixed(0)}%)
                            </span>
                          </div>
                          <MeterBar value={d.percent} color="#f59e0b" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className={showCustomOverview ? "hidden" : "zd-surface-scope"}>{children}</div>
        </main>
      </div>

      {/* Bottom Live Telemetry Status Bar */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-[#232730] bg-[#101216] px-3 font-mono text-[10px] text-zinc-400">
        <div className="flex items-center gap-4">
          <span className="font-bold text-amber-400">COCKPIT</span>
          <span>
            NODES {onlineTotal}/{servers.length}
          </span>
          <span>PTY {activePtyCount}</span>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-0.5 font-semibold transition ${
              demoMode
                ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                : 'border border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40 hover:text-amber-300'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${demoMode ? 'bg-amber-400' : 'bg-cyan-400'}`} />
            <span>{labels.demo}</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          {currentMetrics?.online && (
            <>
              <span>CPU {currentMetrics.cpuPercent.toFixed(0)}%</span>
              <span>RAM {currentMetrics.ramPercent.toFixed(0)}%</span>
              <span>RTT {currentMetrics.latencyMs}ms</span>
            </>
          )}
          <span className="text-zinc-500">ZentraDeck {appVersion} · LOCAL ONLY</span>
        </div>
      </footer>
    </div>
  );
}