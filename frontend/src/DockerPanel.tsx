import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Download,
  FileCode,
  Globe,
  HardDrive,
  LayoutGrid,
  Sparkles,
  Layers,
  Play,
  RefreshCw,
  RotateCw,
  Search,
  Square,
  Tag,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  GetDockerImages,
  GetDockerStats,
  InstallDockerEngine,
  PruneDockerImages,
  PullDockerImage,
  RemoveDockerContainer,
  RemoveDockerImage,
} from '../wailsjs/go/main/App';
import { main } from '../wailsjs/go/models';
import { LanguageCode, translations } from './i18n';
import { getPtyStrings } from './ptyI18n';
import type { PtyContainerTarget } from './PtyTerminal';
import {
  classifyContainerCategory,
  DockerCategoryId,
  getDockerStrings,
} from './dockerI18n';
import { getDockerComposeStrings } from './dockerComposeI18n';
import DockerAppStoreTab from './DockerAppStoreTab';
import DockerComposeTab from './DockerComposeTab';
import ModalPortal from './ModalPortal';
import { extractFirstHostPort } from './DomainsPanel';
import { getDomainsStrings } from './domainsI18n';

interface DockerPanelProps {
  serverId: string;
  dockerAvailable: boolean;
  containers: main.DockerContainer[];
  lang: LanguageCode;
  busyAction: string | null;
  helpTip?: React.ReactNode;
  onContainerAction: (containerId: string, action: 'start' | 'stop' | 'restart') => void;
  onOpenShell: (target: PtyContainerTarget) => void;
  onOpenLogs: (kind: 'docker', id: string, name: string) => void;
  onAttachDomain?: (port: number, containerName: string) => void;
  onRefreshMetrics: () => Promise<void>;
  pushToast: (type: 'success' | 'error', msg: string) => void;
}

const CATEGORY_ORDER: DockerCategoryId[] = [
  'all',
  'proxy',
  'database',
  'monitoring',
  'devtools',
  'selfhosted',
  'networking',
  'other',
];

const CATEGORY_BADGE_STYLE: Record<Exclude<DockerCategoryId, 'all'>, string> = {
  proxy: 'border-sky-400/25 bg-sky-500/10 text-sky-300',
  database: 'border-violet-400/25 bg-violet-500/10 text-violet-300',
  monitoring: 'border-amber-400/25 bg-amber-500/10 text-amber-300',
  devtools: 'border-cyan-400/25 bg-cyan-500/10 text-cyan-300',
  selfhosted: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
  networking: 'border-indigo-400/25 bg-indigo-500/10 text-indigo-300',
  other: 'border-white/15 bg-white/5 text-slate-300',
};

const DockerPanel: React.FC<DockerPanelProps> = ({
  serverId,
  dockerAvailable,
  containers,
  lang,
  busyAction,
  helpTip,
  onContainerAction,
  onOpenShell,
  onOpenLogs,
  onAttachDomain,
  onRefreshMetrics,
  pushToast,
}) => {
  const t = translations[lang] || translations.en;
  const ds = getDockerStrings(lang);
  const cs = getDockerComposeStrings(lang);

  const [subTab, setSubTab] = useState<'containers' | 'appstore' | 'stacks' | 'images'>('containers');
  const [installingDocker, setInstallingDocker] = useState(false);
  const [stacksRefreshToken, setStacksRefreshToken] = useState(0);
  useEffect(() => {
    if (!dockerAvailable || subTab !== 'containers' || !serverId) return;
    let cancelled = false;
    let inFlight = false;

    const pullStats = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const res = await GetDockerStats(serverId);
        if (cancelled || !res || !res.success || !Array.isArray(res.stats)) return;
        const next: Record<string, { cpuPercent: number; memUsage: string; memPercent: number }> = {};
        for (const s of res.stats) {
          const entry = {
            cpuPercent: Number(s.cpuPercent) || 0,
            memUsage: String(s.memUsage || ''),
            memPercent: Number(s.memPercent) || 0,
          };
          if (s.id) next[s.id] = entry;
          if (s.name) next[s.name] = entry;
        }
        setContainerStatsMap(next);
        if (res.timestamp) setStatsTimestamp(String(res.timestamp));
      } catch {
        // ignore transient stats error
      } finally {
        inFlight = false;
      }
    };

    pullStats();
    const timer = window.setInterval(pullStats, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [dockerAvailable, subTab, serverId, containers.length]);
  const [containerStatsMap, setContainerStatsMap] = useState<Record<string, { cpuPercent: number; memUsage: string; memPercent: number }>>({});
  const [statsTimestamp, setStatsTimestamp] = useState<string>('');

  // Container filtering & grouping
  const [containerSearch, setContainerSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DockerCategoryId>('all');
  const [groupedView, setGroupedView] = useState(true);

  // Images state
  const [imagesResult, setImagesResult] = useState<main.DockerImagesResult | null>(null);
  const [loadingImages, setLoadingImages] = useState(false);
  const [imageSearch, setImageSearch] = useState('');
  const [imageFilter, setImageFilter] = useState<'all' | 'inuse' | 'unused' | 'dangling'>('all');

  // Pull image state
  const [pullOpen, setPullOpen] = useState(false);
  const [pullRef, setPullRef] = useState('');
  const [pulling, setPulling] = useState(false);

  // Prune modal state
  const [pruneOpen, setPruneOpen] = useState(false);
  const [pruneAllUnused, setPruneAllUnused] = useState(false);
  const [pruning, setPruning] = useState(false);

  // Remove image modal state
  const [removeImgTarget, setRemoveImgTarget] = useState<main.DockerImage | null>(null);
  const [removeImgForce, setRemoveImgForce] = useState(false);
  const [removingImg, setRemovingImg] = useState(false);

  // Remove container modal state
  const [removeContainerTarget, setRemoveContainerTarget] = useState<main.DockerContainer | null>(null);
  const [removeContainerForce, setRemoveContainerForce] = useState(false);
  const [removeContainerVolumes, setRemoveContainerVolumes] = useState(false);
  const [removingContainer, setRemovingContainer] = useState(false);

  const loadImages = async () => {
    if (!serverId || !dockerAvailable) return;
    setLoadingImages(true);
    try {
      const res = await GetDockerImages(serverId);
      setImagesResult(res);
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setLoadingImages(false);
    }
  };

  useEffect(() => {
    setImagesResult(null);
    if (dockerAvailable && serverId) {
      void loadImages();
    }
  }, [serverId, dockerAvailable]);

  const containerStacks = imagesResult?.containerStacks || {};

  const enrichedContainers = useMemo(() => {
    return containers.map((c) => {
      const stack = containerStacks[c.id] || containerStacks[c.id.slice(0, 12)] || containerStacks[c.name] || '';
      const category = classifyContainerCategory(c.name, c.image);
      return { container: c, stack, category };
    });
  }, [containers, containerStacks]);

  const categoryCounts = useMemo(() => {
    const counts: Record<DockerCategoryId, number> = {
      all: enrichedContainers.length,
      proxy: 0,
      database: 0,
      monitoring: 0,
      devtools: 0,
      selfhosted: 0,
      networking: 0,
      other: 0,
    };
    for (const item of enrichedContainers) {
      counts[item.category] += 1;
    }
    return counts;
  }, [enrichedContainers]);

  const filteredContainers = useMemo(() => {
    const q = containerSearch.trim().toLowerCase();
    return enrichedContainers.filter(({ container, stack, category }) => {
      if (categoryFilter !== 'all' && category !== categoryFilter) return false;
      if (!q) return true;
      return (
        container.name.toLowerCase().includes(q) ||
        container.image.toLowerCase().includes(q) ||
        container.id.toLowerCase().includes(q) ||
        (container.ports || '').toLowerCase().includes(q) ||
        stack.toLowerCase().includes(q)
      );
    });
  }, [enrichedContainers, containerSearch, categoryFilter]);

  const groupedContainers = useMemo(() => {
    const map = new Map<string, { label: string; category: Exclude<DockerCategoryId, 'all'>; isStack: boolean; items: typeof filteredContainers }>();
    for (const item of filteredContainers) {
      const key = item.stack ? `stack:${item.stack}` : `cat:${item.category}`;
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, {
          label: item.stack ? `${ds.stackLabel}: ${item.stack}` : ds.categories[item.category],
          category: item.category,
          isStack: !!item.stack,
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [filteredContainers, ds]);

  const images = imagesResult?.images || [];

  const filteredImages = useMemo(() => {
    const q = imageSearch.trim().toLowerCase();
    return images.filter((img) => {
      if (imageFilter === 'inuse' && !img.inUse) return false;
      if (imageFilter === 'unused' && img.inUse) return false;
      if (imageFilter === 'dangling' && !img.dangling) return false;
      if (!q) return true;
      return (
        img.repository.toLowerCase().includes(q) ||
        img.tag.toLowerCase().includes(q) ||
        img.shortId.toLowerCase().includes(q) ||
        (img.containers || []).some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [images, imageSearch, imageFilter]);

  const handlePullImage = async (e: React.FormEvent) => {
    e.preventDefault();
    const ref = pullRef.trim();
    if (!ref) return;
    setPulling(true);
    try {
      const res = await PullDockerImage(serverId, ref);
      if (res.success) {
        pushToast('success', ds.toastPulled.replace('{ref}', ref));
        setPullRef('');
        setPullOpen(false);
        await loadImages();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setPulling(false);
    }
  };

  const handleConfirmPrune = async () => {
    setPruning(true);
    try {
      const res = await PruneDockerImages(serverId, pruneAllUnused);
      if (res.success) {
        pushToast('success', ds.toastPruned);
        setPruneOpen(false);
        await loadImages();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setPruning(false);
    }
  };

  const handleConfirmRemoveImage = async () => {
    if (!removeImgTarget) return;
    setRemovingImg(true);
    try {
      const targetId =
        removeImgTarget.dangling || !removeImgTarget.repository || removeImgTarget.repository === '<none>'
          ? removeImgTarget.id
          : removeImgTarget.tag && removeImgTarget.tag !== '<none>'
          ? `${removeImgTarget.repository}:${removeImgTarget.tag}`
          : removeImgTarget.id;
      const res = await RemoveDockerImage(serverId, targetId, removeImgForce);
      if (res.success) {
        pushToast('success', ds.toastImageRemoved);
        setRemoveImgTarget(null);
        setRemoveImgForce(false);
        await loadImages();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setRemovingImg(false);
    }
  };

  const handleConfirmRemoveContainer = async () => {
    if (!removeContainerTarget) return;
    setRemovingContainer(true);
    try {
      const res = await RemoveDockerContainer(
        serverId,
        removeContainerTarget.id,
        removeContainerForce,
        removeContainerVolumes
      );
      if (res.success) {
        pushToast('success', ds.toastContainerRemoved.replace('{name}', removeContainerTarget.name));
        setRemoveContainerTarget(null);
        setRemoveContainerForce(false);
        setRemoveContainerVolumes(false);
        await onRefreshMetrics();
        await loadImages();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setRemovingContainer(false);
    }
  };

  const renderContainerCard = (item: { container: main.DockerContainer; stack: string; category: Exclude<DockerCategoryId, 'all'> }) => {
    const { container: c, stack, category } = item;
    const isRunning = c.state === 'running';
    return (
      <div
        key={c.id}
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isRunning ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span className="font-mono text-sm font-bold text-white">{c.name}</span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                isRunning
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-slate-700/60 text-slate-300'
              }`}
            >
              {isRunning ? t.running : t.stopped}
            </span>
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${CATEGORY_BADGE_STYLE[category]}`}>
              {ds.categories[category]}
            </span>
            {stack && (
              <span className="rounded-md border border-fuchsia-400/25 bg-fuchsia-500/10 px-2 py-0.5 font-mono text-[10px] text-fuchsia-200">
                {stack}
              </span>
            )}
            <span className="font-mono text-[11px] text-slate-500">{c.id.slice(0, 12)}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 ps-4 text-[11px] text-slate-400">
            <span>
              {t.containerImage}:{' '}
              <strong className="font-mono text-cyan-200">{c.image}</strong>
            </span>
            <span>{c.status}</span>
            {c.ports && <span className="font-mono text-indigo-300">{c.ports}</span>}
          </div>
          {isRunning && (() => {
            const stat = containerStatsMap[c.id] || containerStatsMap[c.id.slice(0, 12)] || containerStatsMap[c.name];
            if (!stat) return null;
            const cpuW = Math.max(0, Math.min(100, stat.cpuPercent));
            const memW = Math.max(0, Math.min(100, stat.memPercent));
            return (
              <div className="mt-2 flex flex-wrap items-center gap-3 ps-4 text-[11px]">
                <div className="flex items-center gap-1.5 text-cyan-200">
                  <span className="text-slate-400">CPU</span>
                  <span className="font-mono font-semibold">{stat.cpuPercent.toFixed(1)}%</span>
                  <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-cyan-400" style={{ width: cpuW + '%' }} />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-200">
                  <span className="text-slate-400">RAM</span>
                  <span className="font-mono font-semibold">{stat.memPercent.toFixed(1)}%</span>
                  {stat.memUsage && <span className="font-mono text-[10px] text-slate-400">({stat.memUsage})</span>}
                  <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-emerald-400" style={{ width: memW + '%' }} />
                  </div>
                </div>
                {statsTimestamp && (
                  <span className="font-mono text-[10px] text-slate-500">{statsTimestamp}</span>
                )}
              </div>
            );
          })()}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {!isRunning && (
            <button
              disabled={busyAction !== null}
              onClick={() => onContainerAction(c.id, 'start')}
              className="flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Play className="h-3 w-3" />
              {t.start}
            </button>
          )}
          <button
            disabled={busyAction !== null}
            onClick={() => onContainerAction(c.id, 'restart')}
            className="flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
          >
            <RotateCw
              className={`h-3 w-3 ${
                busyAction === `dkr:${c.id}:restart` ? 'animate-spin' : ''
              }`}
            />
            {t.restart}
          </button>
          {isRunning && (
            <button
              disabled={busyAction !== null}
              onClick={() => onContainerAction(c.id, 'stop')}
              className="flex items-center gap-1 rounded-lg border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
            >
              <Square className="h-3 w-3" />
              {t.stop}
            </button>
          )}
          {isRunning && (
            <button
              onClick={() => onOpenShell({ id: c.id, name: c.name })}
              className="flex items-center gap-1 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 transition hover:bg-indigo-500/30"
            >
              <Terminal className="h-3 w-3" />
              {getPtyStrings(lang).shellBtn}
            </button>
          )}
          {onAttachDomain && (() => {
            const hostPort = extractFirstHostPort(c.ports);
            if (!hostPort) return null;
            return (
              <button
                onClick={() => onAttachDomain(hostPort, c.name)}
                className="flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/30"
              >
                <Globe className="h-3 w-3" />
                {getDomainsStrings(lang).attachDomainBtn}
              </button>
            );
          })()}
          <button
            onClick={() => onOpenLogs('docker', c.id, c.name)}
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <Terminal className="h-3 w-3" />
            {t.logs}
          </button>
          <button
            disabled={busyAction !== null}
            onClick={() => {
              setRemoveContainerTarget(c);
              setRemoveContainerForce(isRunning);
              setRemoveContainerVolumes(false);
            }}
            className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" />
            {ds.deleteContainer}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl">
      {/* Header + Sub-tabs */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-sky-400" />
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            {t.dockerContainers}
            {helpTip}
          </h3>
        </div>

        {dockerAvailable && (
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1">
            <button
              type="button"
              onClick={() => setSubTab('containers')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                subTab === 'containers'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>{ds.subtabContainers}</span>
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px]">
                {containers.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('appstore')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                subTab === 'appstore'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{cs.subtabAppStore}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('stacks')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                subTab === 'stacks'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              <span>{cs.subtabStacks}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('images');
                if (!imagesResult && !loadingImages) {
                  void loadImages();
                }
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                subTab === 'images'
                  ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{ds.subtabImages}</span>
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px]">
                {imagesResult ? imagesResult.totalCount : '–'}
              </span>
            </button>
          </div>
        )}
      </div>

      {!dockerAvailable ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/50 px-6 py-10 text-center">
          <Box className="mx-auto mb-3 h-9 w-9 text-cyan-400/80" />
          <h4 className="text-sm font-bold text-white">{cs.installDockerTitle}</h4>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            {cs.installDockerDesc}
          </p>
          <div
            dir="ltr"
            className="mx-auto mt-3 max-w-lg rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[11px] text-amber-200"
          >
            curl -fsSL https://get.docker.com | sh &amp;&amp; systemctl enable --now docker
          </div>
          <button
            type="button"
            disabled={installingDocker}
            onClick={async () => {
              setInstallingDocker(true);
              try {
                const res = await InstallDockerEngine(serverId);
                if (res.success) {
                  pushToast('success', cs.toastDockerInstalled);
                  await onRefreshMetrics();
                } else {
                  pushToast('error', res.message);
                }
              } catch (err) {
                pushToast('error', String(err));
              } finally {
                setInstallingDocker(false);
              }
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            <Sparkles className={`h-3.5 w-3.5 ${installingDocker ? 'animate-spin' : ''}`} />
            {installingDocker ? cs.installingDocker : cs.installDockerBtn}
          </button>
        </div>
      ) : subTab === 'appstore' ? (
        <DockerAppStoreTab
          serverId={serverId}
          lang={lang}
          onDeployed={async () => {
            setStacksRefreshToken((n) => n + 1);
            await onRefreshMetrics();
            await loadImages();
            setSubTab('stacks');
          }}
          pushToast={pushToast}
        />
      ) : subTab === 'stacks' ? (
        <DockerComposeTab
          serverId={serverId}
          lang={lang}
          refreshToken={stacksRefreshToken}
          onStacksChanged={async () => {
            await onRefreshMetrics();
            await loadImages();
          }}
          pushToast={pushToast}
        />
      ) : subTab === 'containers' ? (
        /* ==================== CONTAINERS SUB-TAB ==================== */
        containers.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-400">{t.noContainers}</p>
        ) : (
          <div className="space-y-3">
            {/* Search & Grouping Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={containerSearch}
                  onChange={(e) => setContainerSearch(e.target.value)}
                  placeholder={ds.searchContainers}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-1.5 pe-3 ps-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50"
                />
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/60 p-1">
                <button
                  type="button"
                  onClick={() => setGroupedView(true)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    groupedView ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ds.groupByCategory}
                </button>
                <button
                  type="button"
                  onClick={() => setGroupedView(false)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                    !groupedView ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ds.flatView}
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_ORDER.filter((cat) => cat === 'all' || categoryCounts[cat] > 0).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    categoryFilter === cat
                      ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span>{ds.categories[cat]}</span>
                  <span className="rounded bg-black/30 px-1.5 py-0.2 text-[10px]">
                    {categoryCounts[cat]}
                  </span>
                </button>
              ))}
            </div>

            {/* Container List */}
            {filteredContainers.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">{ds.noContainersMatch}</p>
            ) : groupedView ? (
              <div className="space-y-4">
                {groupedContainers.map((group) => (
                  <div key={group.label} className="space-y-2">
                    <div className="flex items-center gap-2 px-1">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          group.isStack
                            ? 'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-200'
                            : CATEGORY_BADGE_STYLE[group.category]
                        }`}
                      >
                        {group.label}
                      </span>
                      <span className="text-[11px] text-slate-500">{group.items.length}</span>
                      <div className="h-px flex-1 bg-white/10" />
                    </div>
                    <div className="space-y-2">{group.items.map(renderContainerCard)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">{filteredContainers.map(renderContainerCard)}</div>
            )}
          </div>
        )
      ) : (
        /* ==================== IMAGES SUB-TAB (Issue #18) ==================== */
        <div className="space-y-3">
          {/* Summary & Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: ds.filterAll, count: imagesResult?.totalCount ?? 0 },
                  { id: 'inuse', label: ds.inUse, count: imagesResult?.inUseCount ?? 0 },
                  { id: 'unused', label: ds.unused, count: imagesResult?.unusedCount ?? 0 },
                  { id: 'dangling', label: ds.dangling, count: imagesResult?.danglingCount ?? 0 },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setImageFilter(pill.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                    imageFilter === pill.id
                      ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span className="rounded bg-black/30 px-1.5 text-[10px]">{pill.count}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPullOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                {ds.pullImage}
              </button>
              <button
                type="button"
                disabled={(imagesResult?.unusedCount ?? 0) === 0 && (imagesResult?.danglingCount ?? 0) === 0}
                onClick={() => {
                  setPruneAllUnused((imagesResult?.danglingCount ?? 0) === 0);
                  setPruneOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {ds.pruneUnused}
              </button>
              <button
                type="button"
                disabled={loadingImages}
                onClick={() => void loadImages()}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingImages ? 'animate-spin' : ''}`} />
                {ds.refresh}
              </button>
            </div>
          </div>

          {/* Inline Pull Image Form */}
          {pullOpen && (
            <form
              onSubmit={handlePullImage}
              className="rounded-xl border border-cyan-400/25 bg-slate-950/70 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={pullRef}
                  onChange={(e) => setPullRef(e.target.value)}
                  placeholder={ds.pullPlaceholder}
                  className="min-w-[220px] flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
                />
                <button
                  type="submit"
                  disabled={pulling || !pullRef.trim()}
                  className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  <Download className={`h-3.5 w-3.5 ${pulling ? 'animate-bounce' : ''}`} />
                  {pulling ? ds.pulling : ds.pullImage}
                </button>
                <button
                  type="button"
                  onClick={() => setPullOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {pullRef.trim() && (
                <div dir="ltr" className="rounded-lg bg-black/40 px-2.5 py-1 font-mono text-[11px] text-cyan-300/90">
                  $ docker pull {pullRef.trim()}
                </div>
              )}
            </form>
          )}

          {/* Search Images */}
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={imageSearch}
              onChange={(e) => setImageSearch(e.target.value)}
              placeholder={ds.searchImages}
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-1.5 pe-3 ps-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50"
            />
          </div>

          {imagesResult && !imagesResult.success && imagesResult.error && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {imagesResult.error}
            </div>
          )}

          {loadingImages && !imagesResult ? (
            <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-400">
              <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
              <span>Loading...</span>
            </div>
          ) : filteredImages.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">{ds.noImages}</p>
          ) : (
            <div className="space-y-2">
              {filteredImages.map((img) => (
                <div
                  key={`${img.id}-${img.repository}-${img.tag}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Layers className={`h-3.5 w-3.5 shrink-0 ${img.dangling ? 'text-amber-400' : 'text-cyan-400'}`} />
                      <span dir="ltr" className="font-mono text-sm font-bold text-white">
                        {img.repository}
                      </span>
                      <span
                        dir="ltr"
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          img.dangling
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-cyan-500/15 text-cyan-200'
                        }`}
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {img.tag}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          img.inUse
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : img.dangling
                            ? 'bg-amber-500/15 text-amber-200'
                            : 'bg-slate-700/60 text-slate-300'
                        }`}
                      >
                        {img.inUse ? ds.inUse : img.dangling ? ds.dangling : ds.unused}
                      </span>
                      <span dir="ltr" className="font-mono text-[11px] text-slate-500">
                        {img.shortId}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 ps-5 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <HardDrive className="h-3 w-3 text-slate-500" />
                        {ds.size}: <strong className="font-mono text-slate-200">{img.size}</strong>
                      </span>
                      <span>
                        {ds.created}: <span className="text-slate-300">{img.createdSince}</span>
                      </span>
                      {img.inUse && img.containers && img.containers.length > 0 && (
                        <span className="inline-flex flex-wrap items-center gap-1">
                          {ds.usedBy}:
                          {img.containers.map((cn) => (
                            <span
                              key={cn}
                              className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200"
                            >
                              {cn}
                            </span>
                          ))}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setRemoveImgTarget(img);
                      setRemoveImgForce(img.inUse);
                    }}
                    className="flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {ds.removeImage}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== REMOVE CONTAINER MODAL ==================== */}
      {removeContainerTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => !removingContainer && setRemoveContainerTarget(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                <h4 className="text-sm font-bold text-white">{ds.deleteContainerTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setRemoveContainerTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {ds.deleteContainerDesc}
            </p>
            <div dir="ltr" className="mt-3 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-cyan-200">
              {removeContainerTarget.name} ({removeContainerTarget.id.slice(0, 12)})
            </div>

            <div className="mt-3 space-y-2 text-xs text-slate-200">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={removeContainerForce}
                  onChange={(e) => setRemoveContainerForce(e.target.checked)}
                  className="rounded border-white/20 bg-slate-950 accent-rose-500"
                />
                <span>{ds.forceRemove}</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={removeContainerVolumes}
                  onChange={(e) => setRemoveContainerVolumes(e.target.checked)}
                  className="rounded border-white/20 bg-slate-950 accent-rose-500"
                />
                <span>{ds.removeVolumes}</span>
              </label>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
              <code dir="ltr" className="mt-1 block font-mono text-[11px] text-amber-200">
                docker rm {removeContainerForce ? '-f ' : ''}{removeContainerVolumes ? '-v ' : ''}{removeContainerTarget.id.slice(0, 12)}
              </code>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRemoveContainerTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="button"
                disabled={removingContainer}
                onClick={() => void handleConfirmRemoveContainer()}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
              >
                {ds.confirmDelete}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ==================== REMOVE IMAGE MODAL ==================== */}
      {removeImgTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => !removingImg && setRemoveImgTarget(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                <h4 className="text-sm font-bold text-white">{ds.removeImageTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setRemoveImgTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div dir="ltr" className="mt-3 rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-xs text-cyan-200">
              {removeImgTarget.repository}:{removeImgTarget.tag} ({removeImgTarget.shortId})
            </div>

            {removeImgTarget.inUse && (
              <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                {ds.inUseWarn}
              </div>
            )}

            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={removeImgForce}
                onChange={(e) => setRemoveImgForce(e.target.checked)}
                className="rounded border-white/20 bg-slate-950 accent-rose-500"
              />
              <span>{ds.forceRemoveImage}</span>
            </label>

            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
              <code dir="ltr" className="mt-1 block font-mono text-[11px] text-amber-200">
                docker rmi {removeImgForce ? '-f ' : ''}{removeImgTarget.dangling ? removeImgTarget.shortId : `${removeImgTarget.repository}:${removeImgTarget.tag}`}
              </code>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRemoveImgTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="button"
                disabled={removingImg}
                onClick={() => void handleConfirmRemoveImage()}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
              >
                {ds.confirmDelete}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ==================== PRUNE IMAGES MODAL ==================== */}
      {pruneOpen && (
        <ModalPortal lang={lang} onBackdropClick={() => !pruning && setPruneOpen(false)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-300">
                <Trash2 className="h-4 w-4" />
                <h4 className="text-sm font-bold text-white">{ds.pruneTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setPruneOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2 text-xs text-slate-200">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                <input
                  type="radio"
                  name="pruneMode"
                  checked={!pruneAllUnused}
                  onChange={() => setPruneAllUnused(false)}
                  className="accent-cyan-500"
                />
                <span>{ds.pruneDanglingOnly}</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-3">
                <input
                  type="radio"
                  name="pruneMode"
                  checked={pruneAllUnused}
                  onChange={() => setPruneAllUnused(true)}
                  className="accent-amber-500"
                />
                <span>{ds.pruneAllUnused}</span>
              </label>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
              <code dir="ltr" className="mt-1 block font-mono text-[11px] text-amber-200">
                {pruneAllUnused ? 'docker image prune -a -f' : 'docker image prune -f'}
              </code>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPruneOpen(false)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="button"
                disabled={pruning}
                onClick={() => void handleConfirmPrune()}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
              >
                {pruning ? ds.pruning : ds.confirmPrune}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default DockerPanel;