import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  FileCode,
  Play,
  RefreshCw,
  RotateCw,
  Save,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  ControlDockerStack,
  DeleteDockerStack,
  ListDockerStacks,
  ReadDockerStackFile,
  SaveDockerStackFile,
} from '../wailsjs/go/main/App';
import { main } from '../wailsjs/go/models';
import { LanguageCode } from './i18n';
import { getDockerComposeStrings } from './dockerComposeI18n';
import YamlEditor from './YamlEditor';
import ModalPortal from './ModalPortal';

interface DockerComposeTabProps {
  serverId: string;
  lang: LanguageCode;
  refreshToken: number;
  onStacksChanged: () => Promise<void>;
  pushToast: (type: 'success' | 'error', msg: string) => void;
}

const DockerComposeTab: React.FC<DockerComposeTabProps> = ({
  serverId,
  lang,
  refreshToken,
  onStacksChanged,
  pushToast,
}) => {
  const cs = getDockerComposeStrings(lang);

  const [stacks, setStacks] = useState<main.DockerStackInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyStackKey, setBusyStackKey] = useState<string | null>(null);

  // YAML Editor modal
  const [editingStack, setEditingStack] = useState<main.DockerStackInfo | null>(null);
  const [yamlContent, setYamlContent] = useState('');
  const [loadingYaml, setLoadingYaml] = useState(false);
  const [savingYaml, setSavingYaml] = useState<'save' | 'apply' | null>(null);
  const [copiedYaml, setCopiedYaml] = useState(false);

  // Pull & Recreate confirm modal
  const [pullTarget, setPullTarget] = useState<main.DockerStackInfo | null>(null);

  // Delete Stack modal
  const [deleteTarget, setDeleteTarget] = useState<main.DockerStackInfo | null>(null);
  const [deleteVolumes, setDeleteVolumes] = useState(false);
  const [deleteDir, setDeleteDir] = useState(true);

  const loadStacks = async () => {
    if (!serverId) return;
    setLoading(true);
    try {
      const res = await ListDockerStacks(serverId);
      if (res.success) {
        setStacks(res.stacks || []);
      } else if (res.error) {
        pushToast('error', res.error);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStacks();
  }, [serverId, refreshToken]);

  const openEditor = async (st: main.DockerStackInfo) => {
    if (!st.configPath) {
      pushToast('error', 'No docker-compose.yml path detected for this stack');
      return;
    }
    setEditingStack(st);
    setYamlContent('');
    setLoadingYaml(true);
    try {
      const res = await ReadDockerStackFile(serverId, st.configPath);
      if (res.success) {
        setYamlContent(res.content);
      } else {
        pushToast('error', res.error || 'Failed to read compose file');
        setEditingStack(null);
      }
    } catch (err) {
      pushToast('error', String(err));
      setEditingStack(null);
    } finally {
      setLoadingYaml(false);
    }
  };

  const handleSaveYaml = async (applyUp: boolean) => {
    if (!editingStack?.configPath) return;
    setSavingYaml(applyUp ? 'apply' : 'save');
    try {
      const res = await SaveDockerStackFile(serverId, editingStack.configPath, yamlContent, applyUp);
      if (res.success) {
        pushToast('success', applyUp ? cs.toastSavedApplied.replace('{name}', editingStack.name) : cs.toastSaved);
        if (applyUp) {
          setEditingStack(null);
          await loadStacks();
          await onStacksChanged();
        }
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setSavingYaml(null);
    }
  };

  const handleStackAction = async (
    st: main.DockerStackInfo,
    action: 'up' | 'pull_recreate' | 'restart' | 'stop' | 'down'
  ) => {
    if (!st.configPath) return;
    setBusyStackKey(`${st.configPath}:${action}`);
    try {
      const res = await ControlDockerStack(serverId, st.configPath, action, false);
      if (res.success) {
        const tmpl =
          action === 'pull_recreate'
            ? cs.toastPullRecreate
            : action === 'up'
            ? cs.toastStarted
            : action === 'restart'
            ? cs.toastRestarted
            : cs.toastStopped;
        pushToast('success', tmpl.replace('{name}', st.name));
        await loadStacks();
        await onStacksChanged();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setBusyStackKey(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.configPath) return;
    setBusyStackKey(`${deleteTarget.configPath}:delete`);
    try {
      const res = await DeleteDockerStack(
        serverId,
        deleteTarget.configPath,
        deleteVolumes,
        deleteTarget.managedByZentra && deleteDir
      );
      if (res.success) {
        pushToast('success', cs.toastRemoved.replace('{name}', deleteTarget.name));
        setDeleteTarget(null);
        await loadStacks();
        await onStacksChanged();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setBusyStackKey(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <button
          type="button"
          disabled={loading}
          onClick={() => void loadStacks()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {cs.refresh}
        </button>
      </div>

      {loading && stacks.length === 0 ? (
        <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-400">
          <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
          <span>Loading...</span>
        </div>
      ) : stacks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/50 py-10 text-center text-xs text-slate-400">
          {cs.noStacks}
        </div>
      ) : (
        <div className="space-y-2.5">
          {stacks.map((st) => {
            const isRunning = st.status === 'running';
            const isPartial = st.status === 'partial';
            const isBusy = busyStackKey?.startsWith(st.configPath || '__none__');
            return (
              <div
                key={st.configPath || st.name}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        isRunning ? 'bg-emerald-400' : isPartial ? 'bg-amber-400' : 'bg-slate-500'
                      }`}
                    />
                    <span className="font-mono text-sm font-bold text-white">{st.name}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        isRunning
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : isPartial
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-slate-700/60 text-slate-300'
                      }`}
                    >
                      {isRunning ? cs.statusRunning : isPartial ? cs.statusPartial : cs.statusStopped}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                        st.managedByZentra
                          ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {st.managedByZentra ? cs.managedBadge : cs.externalBadge}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {st.runningCount}/{st.totalCount} {cs.containersCount}
                    </span>
                  </div>
                  {st.configPath && (
                    <div dir="ltr" className="mt-1 truncate ps-4 font-mono text-[11px] text-slate-400">
                      {st.configPath}
                    </div>
                  )}
                  {st.containers && st.containers.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1 ps-4">
                      {st.containers.map((cn) => (
                        <span
                          key={cn}
                          className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {cn}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!!isBusy || !st.configPath}
                    onClick={() => void openEditor(st)}
                    className="flex items-center gap-1 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:opacity-40"
                  >
                    <FileCode className="h-3 w-3" />
                    {cs.editCompose}
                  </button>
                  <button
                    type="button"
                    disabled={!!isBusy || !st.configPath}
                    onClick={() => setPullTarget(st)}
                    className="flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/30 disabled:opacity-40"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${
                        busyStackKey === `${st.configPath}:pull_recreate` ? 'animate-spin' : ''
                      }`}
                    />
                    {cs.pullRecreate}
                  </button>
                  {!isRunning && (
                    <button
                      type="button"
                      disabled={!!isBusy || !st.configPath}
                      onClick={() => void handleStackAction(st, 'up')}
                      className="flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-40"
                    >
                      <Play className="h-3 w-3" />
                      {cs.startUp}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!!isBusy || !st.configPath}
                    onClick={() => void handleStackAction(st, 'restart')}
                    className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/15 disabled:opacity-40"
                  >
                    <RotateCw className="h-3 w-3" />
                    {cs.restartStack}
                  </button>
                  {(isRunning || isPartial) && (
                    <button
                      type="button"
                      disabled={!!isBusy || !st.configPath}
                      onClick={() => void handleStackAction(st, 'stop')}
                      className="flex items-center gap-1 rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-40"
                    >
                      <Square className="h-3 w-3" />
                      {cs.stopStack}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!!isBusy || !st.configPath}
                    onClick={() => {
                      setDeleteTarget(st);
                      setDeleteVolumes(false);
                      setDeleteDir(st.managedByZentra);
                    }}
                    className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-40"
                  >
                    <Trash2 className="h-3 w-3" />
                    {cs.removeStack}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== YAML EDITOR MODAL ==================== */}
      {editingStack && (
        <ModalPortal lang={lang} onBackdropClick={() => savingYaml === null && setEditingStack(null)}>
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="min-w-0">
                <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                  <FileCode className="h-4 w-4 text-cyan-400" />
                  {cs.yamlEditorTitle} — {editingStack.name}
                </h4>
                <div dir="ltr" className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                  {editingStack.configPath}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(yamlContent);
                    setCopiedYaml(true);
                    setTimeout(() => setCopiedYaml(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                >
                  {copiedYaml ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedYaml ? cs.copied : cs.copyYaml}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingStack(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {loadingYaml ? (
                <div className="flex h-72 items-center justify-center gap-2 text-xs text-slate-400">
                  <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
                  <span>Loading YAML...</span>
                </div>
              ) : (
                <YamlEditor value={yamlContent} onChange={setYamlContent} heightClass="h-80" />
              )}

              <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{cs.commandPreview}</div>
                <code dir="ltr" className="mt-1 block font-mono text-[11px] text-amber-200">
                  docker compose -f {editingStack.configPath} config -q && docker compose -f {editingStack.configPath} up -d --remove-orphans
                </code>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingStack(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {cs.cancel}
              </button>
              <button
                type="button"
                disabled={savingYaml !== null || loadingYaml}
                onClick={() => void handleSaveYaml(false)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {savingYaml === 'save' ? cs.saving : cs.saveOnly}
              </button>
              <button
                type="button"
                disabled={savingYaml !== null || loadingYaml}
                onClick={() => void handleSaveYaml(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {savingYaml === 'apply' ? cs.applying : cs.saveAndApply}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ==================== PULL & RECREATE MODAL ==================== */}
      {pullTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => setPullTarget(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <RefreshCw className="h-4 w-4 text-cyan-400" />
                {cs.pullRecreateTitle}
              </h4>
              <button
                type="button"
                onClick={() => setPullTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{cs.pullRecreateDesc}</p>
            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{cs.commandPreview}</div>
              <code dir="ltr" className="mt-1 block break-all font-mono text-[11px] text-amber-200">
                docker compose -f {pullTarget.configPath} pull && docker compose -f {pullTarget.configPath} up -d --remove-orphans
              </code>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPullTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {cs.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pullTarget;
                  setPullTarget(null);
                  void handleStackAction(target, 'pull_recreate');
                }}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
              >
                {cs.pullRecreate}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* ==================== REMOVE STACK MODAL ==================== */}
      {deleteTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => busyStackKey === null && setDeleteTarget(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                {cs.removeStackTitle}: {deleteTarget.name}
              </h4>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{cs.removeStackDesc}</p>

            <div className="mt-3 space-y-2 text-xs text-slate-200">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={deleteVolumes}
                  onChange={(e) => setDeleteVolumes(e.target.checked)}
                  className="accent-rose-500"
                />
                <span>{cs.removeStackVolumes}</span>
              </label>
              {deleteTarget.managedByZentra && (
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={deleteDir}
                    onChange={(e) => setDeleteDir(e.target.checked)}
                    className="accent-rose-500"
                  />
                  <span>{cs.removeStackDir}</span>
                </label>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{cs.commandPreview}</div>
              <code dir="ltr" className="mt-1 block break-all font-mono text-[11px] text-amber-200">
                docker compose -f {deleteTarget.configPath} down{deleteVolumes ? ' -v' : ''} --remove-orphans
                {deleteTarget.managedByZentra && deleteDir ? ` && rm -rf ${deleteTarget.workDir}` : ''}
              </code>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {cs.cancel}
              </button>
              <button
                type="button"
                disabled={busyStackKey !== null}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
              >
                {cs.confirm}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default DockerComposeTab;