export type WorkspaceViewKey = 'fleet' | 'overview';
export type WidgetSize = 's' | 'm' | 'l' | 'full';
export type ThemeShellKey = 'bento' | 'cockpit' | 'atelier' | 'original';
export type StickerScope = 'theme' | 'shared';

export const ALL_THEME_SHELLS: ThemeShellKey[] = ['bento', 'cockpit', 'atelier', 'original'];

export type CoreWidgetType =
  | 'core-host-hero'
  | 'core-gauges'
  | 'core-cpu-trend'
  | 'core-network-io'
  | 'core-docker-systemd'
  | 'core-top-processes'
  | 'core-storage'
  | 'core-fleet-kpis'
  | 'core-fleet-servers';

export type ExtraWidgetType =
  | 'quick-actions'
  | 'sticky-note'
  | 'clock-uptime'
  | 'world-clocks'
  | 'docker-pulse'
  | 'security-shield'
  | 'fleet-radar'
  | 'ping-meter'
  | 'ram-swap'
  | 'load-avg'
  | 'systemd-pulse'
  | 'host-specs'
  | 'disk-alert'
  | 'focus-timer'
  | 'checklist'
  | 'quick-tools';

export type CustomWidgetType = CoreWidgetType | ExtraWidgetType;

export interface PlacedWidget {
  id: string;
  type: CustomWidgetType;
  size: WidgetSize;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ViewWorkspaceConfig {
  widgets: PlacedWidget[];
  stickers: PlacedSticker[];
  stickersByTheme: Partial<Record<ThemeShellKey, PlacedSticker[]>>;
  stickerScope: StickerScope;
  noteText: string;
  checklist: ChecklistItem[];
}

export interface WorkspaceLayoutConfig {
  version: number;
  fleet: ViewWorkspaceConfig;
  overview: ViewWorkspaceConfig;
}

export const ALL_WIDGET_TYPES: CustomWidgetType[] = [
  'core-host-hero',
  'core-gauges',
  'core-cpu-trend',
  'core-network-io',
  'core-docker-systemd',
  'core-top-processes',
  'core-storage',
  'core-fleet-kpis',
  'core-fleet-servers',
  'quick-actions',
  'sticky-note',
  'clock-uptime',
  'world-clocks',
  'docker-pulse',
  'security-shield',
  'fleet-radar',
  'ping-meter',
  'ram-swap',
  'load-avg',
  'systemd-pulse',
  'host-specs',
  'disk-alert',
  'focus-timer',
  'checklist',
  'quick-tools',
];

export function createDefaultFleetWidgets(): PlacedWidget[] {
  return [
    { id: 'def-fleet-kpis', type: 'core-fleet-kpis', size: 'full' },
    { id: 'def-fleet-servers', type: 'core-fleet-servers', size: 'full' },
  ];
}

export function createDefaultOverviewWidgets(): PlacedWidget[] {
  return [
    { id: 'def-host-hero', type: 'core-host-hero', size: 'l' },
    { id: 'def-gauges', type: 'core-gauges', size: 'l' },
    { id: 'def-cpu-trend', type: 'core-cpu-trend', size: 'm' },
    { id: 'def-network-io', type: 'core-network-io', size: 'm' },
    { id: 'def-docker-systemd', type: 'core-docker-systemd', size: 'm' },
    { id: 'def-top-processes', type: 'core-top-processes', size: 'l' },
    { id: 'def-storage', type: 'core-storage', size: 'l' },
  ];
}

export function createDefaultViewConfig(key: WorkspaceViewKey): ViewWorkspaceConfig {
  return {
    widgets: key === 'fleet' ? createDefaultFleetWidgets() : createDefaultOverviewWidgets(),
    stickers: [],
    stickersByTheme: {},
    stickerScope: 'theme',
    noteText: '',
    checklist: [],
  };
}

export function createDefaultWorkspaceLayout(): WorkspaceLayoutConfig {
  return {
    version: 2,
    fleet: createDefaultViewConfig('fleet'),
    overview: createDefaultViewConfig('overview'),
  };
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function sanitizeStickers(raw: any): PlacedSticker[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s: any) => s && typeof s.id === 'string' && typeof s.stickerId === 'string')
    .slice(0, 48)
    .map((s: any) => ({
      id: String(s.id).slice(0, 48),
      stickerId: String(s.stickerId).slice(0, 48),
      x: clamp(Number(s.x), 1, 95),
      y: clamp(Number(s.y), 2, 92),
      scale: clamp(Number(s.scale) || 1, 0.45, 2.5),
      rotate: clamp(Number(s.rotate) || 0, -45, 45),
    }));
}

function sanitizeView(raw: any, key: WorkspaceViewKey, isLegacyV1: boolean): ViewWorkspaceConfig {
  const validTypes = new Set<string>(ALL_WIDGET_TYPES);
  const validSizes = new Set<WidgetSize>(['s', 'm', 'l', 'full']);

  let widgets: PlacedWidget[] = Array.isArray(raw?.widgets)
    ? raw.widgets
        .filter((w: any) => w && typeof w.id === 'string' && validTypes.has(w.type))
        .slice(0, 28)
        .map((w: any) => ({
          id: String(w.id).slice(0, 48),
          type: w.type as CustomWidgetType,
          size: validSizes.has(w.size) ? (w.size as WidgetSize) : 'm',
        }))
    : [];

  if (isLegacyV1 || !raw || !Array.isArray(raw.widgets)) {
    const defaults = key === 'fleet' ? createDefaultFleetWidgets() : createDefaultOverviewWidgets();
    const existingTypes = new Set(widgets.map((w) => w.type));
    const missingDefaults = defaults.filter((d) => !existingTypes.has(d.type));
    widgets = [...missingDefaults, ...widgets];
  }

  const sharedStickers = sanitizeStickers(raw?.stickers);
  const stickersByTheme: Partial<Record<ThemeShellKey, PlacedSticker[]>> = {};

  if (raw?.stickersByTheme && typeof raw.stickersByTheme === 'object') {
    for (const sh of ALL_THEME_SHELLS) {
      if (Array.isArray(raw.stickersByTheme[sh])) {
        stickersByTheme[sh] = sanitizeStickers(raw.stickersByTheme[sh]);
      }
    }
  } else if (sharedStickers.length > 0) {
    // Preserve stickers placed prior to per-theme support on the default Bento shell
    stickersByTheme.bento = sharedStickers.map((st) => ({ ...st }));
  }

  const stickerScope: StickerScope = raw?.stickerScope === 'shared' ? 'shared' : 'theme';

  const checklist: ChecklistItem[] = Array.isArray(raw?.checklist)
    ? raw.checklist
        .filter((c: any) => c && typeof c.id === 'string' && typeof c.text === 'string')
        .slice(0, 30)
        .map((c: any) => ({
          id: String(c.id).slice(0, 48),
          text: String(c.text).slice(0, 140),
          done: Boolean(c.done),
        }))
    : [];

  const noteText = typeof raw?.noteText === 'string' ? raw.noteText.slice(0, 2000) : '';
  return {
    widgets,
    stickers: sharedStickers,
    stickersByTheme,
    stickerScope,
    noteText,
    checklist,
  };
}

export function getViewStickers(cfg: ViewWorkspaceConfig, shellId: ThemeShellKey): PlacedSticker[] {
  if ((cfg.stickerScope || 'theme') === 'shared') {
    return cfg.stickers || [];
  }
  return cfg.stickersByTheme?.[shellId] || [];
}

export function setViewStickers(
  cfg: ViewWorkspaceConfig,
  shellId: ThemeShellKey,
  nextStickers: PlacedSticker[]
): ViewWorkspaceConfig {
  if ((cfg.stickerScope || 'theme') === 'shared') {
    return { ...cfg, stickers: nextStickers };
  }
  return {
    ...cfg,
    stickersByTheme: {
      ...(cfg.stickersByTheme || {}),
      [shellId]: nextStickers,
    },
  };
}

export function toggleStickerScope(
  cfg: ViewWorkspaceConfig,
  shellId: ThemeShellKey
): ViewWorkspaceConfig {
  const currentScope: StickerScope = cfg.stickerScope || 'theme';
  if (currentScope === 'theme') {
    const themeItems = cfg.stickersByTheme?.[shellId] || [];
    const nextShared = (cfg.stickers && cfg.stickers.length > 0)
      ? cfg.stickers
      : themeItems.map((st) => ({ ...st }));
    return {
      ...cfg,
      stickerScope: 'shared',
      stickers: nextShared,
    };
  }
  const existingTheme = cfg.stickersByTheme?.[shellId] || [];
  const nextTheme = existingTheme.length > 0
    ? existingTheme
    : (cfg.stickers || []).map((st) => ({ ...st }));
  return {
    ...cfg,
    stickerScope: 'theme',
    stickersByTheme: {
      ...(cfg.stickersByTheme || {}),
      [shellId]: nextTheme,
    },
  };
}

export function copyStickersToAllThemes(
  cfg: ViewWorkspaceConfig,
  sourceShellId: ThemeShellKey
): ViewWorkspaceConfig {
  const source = getViewStickers(cfg, sourceShellId);
  const nextMap: Partial<Record<ThemeShellKey, PlacedSticker[]>> = {
    ...(cfg.stickersByTheme || {}),
  };
  for (const sh of ALL_THEME_SHELLS) {
    nextMap[sh] = source.map((st) => ({ ...st }));
  }
  return {
    ...cfg,
    stickers: source.map((st) => ({ ...st })),
    stickersByTheme: nextMap,
  };
}

export function parseWorkspaceLayout(rawJson?: string): WorkspaceLayoutConfig {
  if (!rawJson || !rawJson.trim()) {
    return createDefaultWorkspaceLayout();
  }
  try {
    const parsed = JSON.parse(rawJson);
    const isLegacyV1 = Number(parsed?.version || 1) < 2;
    return {
      version: 2,
      fleet: sanitizeView(parsed?.fleet, 'fleet', isLegacyV1),
      overview: sanitizeView(parsed?.overview, 'overview', isLegacyV1),
    };
  } catch {
    return createDefaultWorkspaceLayout();
  }
}

export function serializeWorkspaceLayout(cfg: WorkspaceLayoutConfig): string {
  return JSON.stringify({
    version: 2,
    fleet: sanitizeView(cfg.fleet, 'fleet', false),
    overview: sanitizeView(cfg.overview, 'overview', false),
  });
}

export function makeUniqueId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
