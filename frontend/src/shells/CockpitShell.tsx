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
import SeasonalLogo from '../SeasonalLogo';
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
  seasonalVariant = 'normal',
  overviewCustomizer,
  onReorderServers,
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
      className="flex h-full w-full flex-col overflow-hidden bg-[#0a0b0d] text-zinc-100 select-none"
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
          <SeasonalLogo variant={seasonalVariant} size={22} />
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
                draggable={!srv.isDemo}
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', srv.id); }}
                onDragOver={(e) => { if (!srv.isDemo) e.preventDefault(); }}
                onDrop={(e) => { e.preventDefault(); const fromId = e.dataTransfer.getData('text/plain'); if (fromId && fromId !== srv.id) onReorderServers?.(fromId, srv.id); }}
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
          <div>{overviewCustomizer}</div>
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