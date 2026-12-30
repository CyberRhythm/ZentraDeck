import type { ITheme } from '@xterm/xterm';

export type TerminalCursorStyle = 'bar' | 'block' | 'underline';

export interface TerminalThemePreset {
  id: string;
  name: string;
  isLight?: boolean;
  theme: ITheme;
}

export interface TerminalFontOption {
  id: string;
  label: string;
  family: string;
}

export const NERD_FONT_FALLBACK = '"Symbols Nerd Font Mono"';
const CUSTOM_FONT_PREFIX = 'custom:';
const SAFE_CUSTOM_FONT_RE = /^[a-zA-Z0-9][a-zA-Z0-9 _.-]{0,63}$/;

export const TERMINAL_FONTS: TerminalFontOption[] = [
  { id: 'auto', label: 'Match UI Theme', family: '' },
  { id: 'jetbrains-mono', label: 'JetBrains Mono', family: `"JetBrains Mono", ${NERD_FONT_FALLBACK}, Consolas, monospace` },
  { id: 'geist-mono', label: 'Geist Mono', family: `"Geist Mono", ${NERD_FONT_FALLBACK}, Consolas, monospace` },
  { id: 'ibm-plex-mono', label: 'IBM Plex Mono', family: `"IBM Plex Mono", ${NERD_FONT_FALLBACK}, Consolas, monospace` },
  { id: 'fira-code', label: 'Fira Code', family: `"Fira Code", ${NERD_FONT_FALLBACK}, Consolas, monospace` },
  { id: 'system', label: 'System Mono', family: `ui-monospace, SFMono-Regular, Menlo, ${NERD_FONT_FALLBACK}, Consolas, monospace` },
  { id: 'custom', label: 'Custom / System (Nerd Font)', family: '' },
];

export function sanitizeCustomFontDraft(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/[^a-zA-Z0-9 _.-]/g, '')
    .replace(/^\s+/, '')
    .replace(/\s+/g, ' ')
    .slice(0, 64);
}

export function sanitizeCustomFontName(raw?: string): string {
  if (!raw) return '';
  const cleaned = sanitizeCustomFontDraft(raw).trim();
  return SAFE_CUSTOM_FONT_RE.test(cleaned) ? cleaned : '';
}

export function isCustomTerminalFont(fontId?: string): boolean {
  if (!fontId) return false;
  const trimmed = fontId.trim();
  return trimmed === 'custom' || trimmed.startsWith(CUSTOM_FONT_PREFIX);
}

export function extractCustomFontName(fontId?: string): string {
  if (!fontId) return '';
  const trimmed = fontId.trim();
  if (!trimmed.startsWith(CUSTOM_FONT_PREFIX)) return '';
  const name = trimmed.slice(CUSTOM_FONT_PREFIX.length).trim();
  return SAFE_CUSTOM_FONT_RE.test(name) ? name : '';
}

export function makeCustomTerminalFontId(name?: string): string {
  const clean = sanitizeCustomFontName(name);
  return clean ? `${CUSTOM_FONT_PREFIX}${clean}` : CUSTOM_FONT_PREFIX;
}

function appendNerdFontFallback(family: string): string {
  if (family.includes('Symbols Nerd Font Mono')) return family;
  const parts = family.split(',').map((p) => p.trim()).filter(Boolean);
  const monoIdx = parts.findIndex((p) => /^(Consolas|monospace)$/i.test(p));
  if (monoIdx >= 0) {
    parts.splice(monoIdx, 0, NERD_FONT_FALLBACK);
    return parts.join(', ');
  }
  return `${family}, ${NERD_FONT_FALLBACK}, Consolas, monospace`;
}

export const TERMINAL_THEMES: TerminalThemePreset[] = [
  {
    id: 'zentra-dark',
    name: 'Original',
    theme: {
      background: '#070b14',
      foreground: '#e2e8f0',
      cursor: '#22d3ee',
      cursorAccent: '#070b14',
      selectionBackground: 'rgba(34, 211, 238, 0.28)',
      black: '#0f172a',
      red: '#fb7185',
      green: '#34d399',
      yellow: '#fbbf24',
      blue: '#60a5fa',
      magenta: '#c084fc',
      cyan: '#22d3ee',
      white: '#e2e8f0',
      brightBlack: '#475569',
      brightRed: '#fda4af',
      brightGreen: '#6ee7b7',
      brightYellow: '#fcd34d',
      brightBlue: '#93c5fd',
      brightMagenta: '#d8b4fe',
      brightCyan: '#67e8f9',
      brightWhite: '#f8fafc',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    theme: {
      background: '#1a1b26',
      foreground: '#c0caf5',
      cursor: '#7aa2f7',
      cursorAccent: '#1a1b26',
      selectionBackground: 'rgba(122, 162, 247, 0.28)',
      black: '#15161e',
      red: '#f7768e',
      green: '#9ece6a',
      yellow: '#e0af68',
      blue: '#7aa2f7',
      magenta: '#bb9af7',
      cyan: '#7dcfff',
      white: '#a9b1d6',
      brightBlack: '#414868',
      brightRed: '#f7768e',
      brightGreen: '#9ece6a',
      brightYellow: '#e0af68',
      brightBlue: '#7aa2f7',
      brightMagenta: '#bb9af7',
      brightCyan: '#7dcfff',
      brightWhite: '#c0caf5',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    theme: {
      background: '#1e1f29',
      foreground: '#f8f8f2',
      cursor: '#ff79c6',
      cursorAccent: '#1e1f29',
      selectionBackground: 'rgba(189, 147, 249, 0.28)',
      black: '#21222c',
      red: '#ff5555',
      green: '#50fa7b',
      yellow: '#f1fa8c',
      blue: '#bd93f9',
      magenta: '#ff79c6',
      cyan: '#8be9fd',
      white: '#f8f8f2',
      brightBlack: '#6272a4',
      brightRed: '#ff6e6e',
      brightGreen: '#69ff94',
      brightYellow: '#ffffa5',
      brightBlue: '#d6acff',
      brightMagenta: '#ff92df',
      brightCyan: '#a4ffff',
      brightWhite: '#ffffff',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    theme: {
      background: '#1e1e2e',
      foreground: '#cdd6f4',
      cursor: '#f5e0dc',
      cursorAccent: '#1e1e2e',
      selectionBackground: 'rgba(137, 180, 250, 0.25)',
      black: '#45475a',
      red: '#f38ba8',
      green: '#a6e3a1',
      yellow: '#f9e2af',
      blue: '#89b4fa',
      magenta: '#f5c2e7',
      cyan: '#94e2d5',
      white: '#bac2de',
      brightBlack: '#585b70',
      brightRed: '#f38ba8',
      brightGreen: '#a6e3a1',
      brightYellow: '#f9e2af',
      brightBlue: '#89b4fa',
      brightMagenta: '#f5c2e7',
      brightCyan: '#94e2d5',
      brightWhite: '#a6adc8',
    },
  },
  {
    id: 'one-dark',
    name: 'One Dark Pro',
    theme: {
      background: '#1e2127',
      foreground: '#abb2bf',
      cursor: '#528bff',
      cursorAccent: '#1e2127',
      selectionBackground: 'rgba(97, 175, 239, 0.26)',
      black: '#282c34',
      red: '#e06c75',
      green: '#98c379',
      yellow: '#e5c07b',
      blue: '#61afef',
      magenta: '#c678dd',
      cyan: '#56b6c2',
      white: '#abb2bf',
      brightBlack: '#5c6370',
      brightRed: '#e06c75',
      brightGreen: '#98c379',
      brightYellow: '#e5c07b',
      brightBlue: '#61afef',
      brightMagenta: '#c678dd',
      brightCyan: '#56b6c2',
      brightWhite: '#ffffff',
    },
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    theme: {
      background: '#1d2021',
      foreground: '#ebdbb2',
      cursor: '#fe8019',
      cursorAccent: '#1d2021',
      selectionBackground: 'rgba(250, 189, 47, 0.25)',
      black: '#282828',
      red: '#cc241d',
      green: '#98971a',
      yellow: '#d79921',
      blue: '#458588',
      magenta: '#b16286',
      cyan: '#689d6a',
      white: '#a89984',
      brightBlack: '#928374',
      brightRed: '#fb4934',
      brightGreen: '#b8bb26',
      brightYellow: '#fabd2f',
      brightBlue: '#83a598',
      brightMagenta: '#d3869b',
      brightCyan: '#8ec07c',
      brightWhite: '#ebdbb2',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    theme: {
      background: '#242933',
      foreground: '#d8dee9',
      cursor: '#88c0d0',
      cursorAccent: '#242933',
      selectionBackground: 'rgba(136, 192, 208, 0.26)',
      black: '#3b4252',
      red: '#bf616a',
      green: '#a3be8c',
      yellow: '#ebcb8b',
      blue: '#81a1c1',
      magenta: '#b48ead',
      cyan: '#88c0d0',
      white: '#e5e9f0',
      brightBlack: '#4c566a',
      brightRed: '#bf616a',
      brightGreen: '#a3be8c',
      brightYellow: '#ebcb8b',
      brightBlue: '#81a1c1',
      brightMagenta: '#b48ead',
      brightCyan: '#8fbcbb',
      brightWhite: '#eceff4',
    },
  },
  {
    id: 'monokai',
    name: 'Monokai Pro',
    theme: {
      background: '#1e1c1f',
      foreground: '#fcfcfa',
      cursor: '#ffd866',
      cursorAccent: '#1e1c1f',
      selectionBackground: 'rgba(255, 216, 102, 0.25)',
      black: '#2d2a2e',
      red: '#ff6188',
      green: '#a9dc76',
      yellow: '#ffd866',
      blue: '#fc9867',
      magenta: '#ab9df2',
      cyan: '#78dce8',
      white: '#fcfcfa',
      brightBlack: '#727072',
      brightRed: '#ff6188',
      brightGreen: '#a9dc76',
      brightYellow: '#ffd866',
      brightBlue: '#fc9867',
      brightMagenta: '#ab9df2',
      brightCyan: '#78dce8',
      brightWhite: '#ffffff',
    },
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    theme: {
      background: '#002b36',
      foreground: '#839496',
      cursor: '#2aa198',
      cursorAccent: '#002b36',
      selectionBackground: 'rgba(42, 161, 152, 0.28)',
      black: '#073642',
      red: '#dc322f',
      green: '#859900',
      yellow: '#b58900',
      blue: '#268bd2',
      magenta: '#d33682',
      cyan: '#2aa198',
      white: '#eee8d5',
      brightBlack: '#586e75',
      brightRed: '#cb4b16',
      brightGreen: '#586e75',
      brightYellow: '#657b83',
      brightBlue: '#839496',
      brightMagenta: '#6c71c4',
      brightCyan: '#93a1a1',
      brightWhite: '#fdf6e3',
    },
  },
  {
    id: 'paper-light',
    name: 'Paper Light',
    isLight: true,
    theme: {
      background: '#fafafa',
      foreground: '#1f2937',
      cursor: '#2563eb',
      cursorAccent: '#fafafa',
      selectionBackground: 'rgba(37, 99, 235, 0.20)',
      black: '#1f2937',
      red: '#dc2626',
      green: '#059669',
      yellow: '#d97706',
      blue: '#2563eb',
      magenta: '#7c3aed',
      cyan: '#0891b2',
      white: '#e5e7eb',
      brightBlack: '#6b7280',
      brightRed: '#ef4444',
      brightGreen: '#10b981',
      brightYellow: '#f59e0b',
      brightBlue: '#3b82f6',
      brightMagenta: '#8b5cf6',
      brightCyan: '#06b6d4',
      brightWhite: '#ffffff',
    },
  },
];

export function getTerminalThemePreset(id?: string): TerminalThemePreset {
  return TERMINAL_THEMES.find((t) => t.id === id) ?? TERMINAL_THEMES[0];
}

export function resolveTerminalFontFamily(fontId?: string, uiMonoFallback?: string): string {
  const baseFallback = appendNerdFontFallback(uiMonoFallback || '"JetBrains Mono", Consolas, monospace');
  if (!fontId || fontId === 'auto') {
    return baseFallback;
  }
  if (isCustomTerminalFont(fontId)) {
    const customName = extractCustomFontName(fontId);
    if (customName) {
      return `"${customName}", ${NERD_FONT_FALLBACK}, "JetBrains Mono", Consolas, monospace`;
    }
    return baseFallback;
  }
  const found = TERMINAL_FONTS.find((f) => f.id === fontId);
  return found?.family || baseFallback;
}