import type { ReactNode } from 'react';
import { main } from '../../wailsjs/go/models';

export type UiShellId = 'bento' | 'cockpit' | 'atelier' | 'original';

export type ServerTabId =
  | 'overview'
  | 'history'
  | 'security'
  | 'processes'
  | 'docker'
  | 'domains'
  | 'services'
  | 'network'
  | 'files'
  | 'terminal';

export interface ShellNavTab {
  id: ServerTabId;
  label: string;
  icon: ReactNode;
  badge?: number;
  proOnly?: boolean;
}

export interface UiShellMeta {
  id: UiShellId;
  name: string;
  layoutTag: string;
  descriptionEn: string;
  descriptionFa: string;
}

export const UI_SHELLS: UiShellMeta[] = [
  {
    id: 'bento',
    name: 'Bento Dock',
    layoutTag: 'Floating Dock · Bento Grid',
    descriptionEn: 'No fixed sidebar. Floating pill dock, quick server switcher, circular gauges, and bold modular tiles.',
    descriptionFa: 'بدون سایدبار ثابت؛ داک کپسولی شناور پایین صفحه، سوئیچر سریع سرور، گیج‌های دایره‌ای و کارت‌های ماژولار.',
  },
  {
    id: 'cockpit',
    name: 'Cockpit',
    layoutTag: 'IDE Tabs · Tool Rail · Telemetry Bar',
    descriptionEn: 'Top server tab strip, slim icon rail, bottom status bar, crisp 2px controls, and dense engineering readouts.',
    descriptionFa: 'نوار تب سرورها در بالا شبیه IDE، ریل آیکون باریک، نوار تله‌متری پایین و دکمه‌های تیز ابزار دقیق.',
  },
  {
    id: 'atelier',
    name: 'Atelier',
    layoutTag: 'Light Studio · Segmented Bar',
    descriptionEn: 'Clean native daylight workspace with centered segmented controls, grouped server list, and airy cards.',
    descriptionFa: 'فضای کاری روشن و نیتیو دسکتاپ با کنترل سگمنت‌شده وسط، لیست گروهی سرورها و کارت‌های منظم.',
  },
  {
    id: 'original',
    name: 'Original',
    layoutTag: 'Classic v0.4 Layout',
    descriptionEn: 'The classic dark glass sidebar and topbar workspace from ZentraDeck v0.4.',
    descriptionFa: 'ظاهر کلاسیک نسخه v0.4 با سایدبار و نوار بالای شیشه‌ای تیره بدون تغییر.',
  },
];

export function normalizeShellId(id?: string): UiShellId {
  if (id === 'bento' || id === 'cockpit' || id === 'atelier' || id === 'original') {
    return id;
  }
  return 'bento';
}

export interface ShellHistoryPoint {
  time: string;
  cpu: number;
  ram: number;
  rx: number;
  tx: number;
}

export interface AppShellProps {
  appVersion: string;
  isRtl: boolean;
  isPro: boolean;
  demoMode: boolean;
  settings: main.AppSettings;
  servers: main.ServerConfig[];
  selectedServer: main.ServerConfig | null;
  metricsMap: Record<string, main.ServerMetrics>;
  currentMetrics?: main.ServerMetrics;
  currentHistory: ShellHistoryPoint[];
  ptyStatusMap: Record<string, 'connecting' | 'connected' | 'disconnected'>;
  viewPage: 'server' | 'fleet';
  activeTab: ServerTabId;
  navTabs: ShellNavTab[];
  unreadAlerts: number;
  alertsPopover: ReactNode;
  alertsOpen: boolean;
  onToggleAlerts: () => void;
  onSelectServer: (id: string) => void;
  onSelectFleet: () => void;
  onSelectTab: (tab: ServerTabId) => void;
  onOpenAddServer: () => void;
  onOpenEditServer: (srv: main.ServerConfig, e: React.MouseEvent) => void;
  onDeleteServer: (srv: main.ServerConfig, e: React.MouseEvent) => void;
  onToggleDemoMode: () => void;
  onToggleViewMode: (mode: 'simple' | 'pro') => void;
  onTogglePrivacy: () => void;
  onOpenBroadcast: () => void;
  onOpenSettings: (tab?: 'general' | 'appearance' | 'sftp' | 'alerts' | 'backup' | 'about') => void;
  onOpenSupport: () => void;
  labels: {
    fleet: string;
    servers: string;
    addServer: string;
    demo: string;
    online: string;
    offline: string;
    connecting: string;
    simpleMode: string;
    proMode: string;
    privacyMode: string;
    broadcast: string;
    settings: string;
    support: string;
  };
  seasonalVariant?: 'normal' | 'santa' | 'snowy';
  overviewCustomizer?: ReactNode;
  onReorderServers?: (fromId: string, toId: string) => void;
  children: ReactNode;
}