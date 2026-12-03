import React, { useMemo, useState } from 'react';
import {
  Activity,
  Box,
  Database,
  Globe,
  HardDrive,
  Play,
  Search,
  Shield,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { DeployDockerStack } from '../wailsjs/go/main/App';
import { LanguageCode } from './i18n';
import { DockerCategoryId, getDockerStrings } from './dockerI18n';
import { getDockerComposeStrings } from './dockerComposeI18n';
import {
  DOCKER_APP_CATALOG,
  DockerAppTemplate,
  getAppSummary,
  getFieldLabel,
} from './dockerAppCatalog';
import YamlEditor from './YamlEditor';
import ModalPortal from './ModalPortal';

interface DockerAppStoreTabProps {
  serverId: string;
  lang: LanguageCode;
  onDeployed: () => Promise<void>;
  pushToast: (type: 'success' | 'error', msg: string) => void;
}

const STORE_CATEGORIES: Exclude<DockerCategoryId, 'other'>[] = [
  'all',
  'proxy',
  'database',
  'monitoring',
  'devtools',
  'selfhosted',
  'networking',
];

const CAT_ICON: Record<Exclude<DockerCategoryId, 'all' | 'other'>, React.ReactNode> = {
  proxy: <Globe className="h-3.5 w-3.5 text-sky-300" />,
  database: <Database className="h-3.5 w-3.5 text-violet-300" />,
  monitoring: <Activity className="h-3.5 w-3.5 text-amber-300" />,
  devtools: <Wrench className="h-3.5 w-3.5 text-cyan-300" />,
  selfhosted: <Box className="h-3.5 w-3.5 text-emerald-300" />,
  networking: <Shield className="h-3.5 w-3.5 text-indigo-300" />,
};

const DockerAppStoreTab: React.FC<DockerAppStoreTabProps> = ({
  serverId,
  lang,
  onDeployed,
  pushToast,
}) => {
  const ds = getDockerStrings(lang);
  const cs = getDockerComposeStrings(lang);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<Exclude<DockerCategoryId, 'other'>>('all');

  // Deploy modal state
  const [selectedApp, setSelectedApp] = useState<DockerAppTemplate | null>(null);
  const [stackName, setStackName] = useState('');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [customYamlMode, setCustomYamlMode] = useState(false);
  const [customYaml, setCustomYaml] = useState('');
  const [deploying, setDeploying] = useState(false);

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOCKER_APP_CATALOG.filter((app) => {
      if (catFilter !== 'all' && app.category !== catFilter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.image.toLowerCase().includes(q) ||
        getAppSummary(app, lang).toLowerCase().includes(q) ||
        app.summary.en.toLowerCase().includes(q)
      );
    });
  }, [search, catFilter, lang]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: DOCKER_APP_CATALOG.length };
    for (const app of DOCKER_APP_CATALOG) {
      counts[app.category] = (counts[app.category] || 0) + 1;
    }
    return counts;
  }, []);

  const openDeployModal = (app: DockerAppTemplate) => {
    const initialVals: Record<string, string> = {};
    for (const f of app.fields) {
      initialVals[f.key] = f.defaultValue;
    }
    setSelectedApp(app);
    setStackName(app.id);
    setFieldValues(initialVals);
    setCustomYamlMode(false);
    setCustomYaml(app.buildCompose(initialVals, app.id));
  };

  const effectiveYaml = useMemo(() => {
    if (!selectedApp) return '';
    if (customYamlMode) return customYaml;
    const safeName = stackName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-') || selectedApp.id;
    return selectedApp.buildCompose(fieldValues, safeName);
  }, [selectedApp, customYamlMode, customYaml, stackName, fieldValues]);

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    const cleanName = stackName.trim().toLowerCase();
    if (!cleanName) return;

    setDeploying(true);
    try {
      const res = await DeployDockerStack(serverId, cleanName, effectiveYaml);
      if (res.success) {
        pushToast('success', cs.toastDeployed.replace('{name}', cleanName));
        setSelectedApp(null);
        await onDeployed();
      } else {
        pushToast('error', res.error || cs.toastActionFailed);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setDeploying(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search + Category Filters */}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={cs.appStoreSearch}
          className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2 pe-3 ps-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/50"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {STORE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
              catFilter === cat
                ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
            }`}
          >
            <span>{ds.categories[cat]}</span>
            <span className="rounded bg-black/30 px-1.5 text-[10px]">{catCounts[cat] || 0}</span>
          </button>
        ))}
      </div>

      {/* App Grid */}
      {filteredApps.length === 0 ? (
        <p className="py-10 text-center text-xs text-slate-400">{cs.noAppsMatch}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/60 p-3.5 transition hover:border-cyan-400/35"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                      {CAT_ICON[app.category]}
                    </div>
                    <div className="min-w-0">
                      <h4 className="truncate text-xs font-bold text-white">{app.name}</h4>
                      <span dir="ltr" className="block truncate font-mono text-[10px] text-cyan-300/80">
                        {app.image}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                    {ds.categories[app.category]}
                  </span>
                </div>

                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-300">
                  {getAppSummary(app, lang)}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5">
                    <HardDrive className="h-3 w-3 shrink-0 text-slate-500" />
                    <span>{cs.recommendedRam}:</span>
                    <strong dir="ltr" className="font-mono text-slate-200">{app.ram}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-indigo-400/20 bg-indigo-500/10 px-1.5 py-0.5">
                    <span className="text-indigo-200/80">{cs.defaultPorts}:</span>
                    <strong dir="ltr" className="font-mono text-indigo-200">{app.portsSummary}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openDeployModal(app)}
                  className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1 text-[11px] font-semibold text-white shadow transition hover:brightness-110"
                >
                  <Sparkles className="h-3 w-3" />
                  {cs.installBtn}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Deploy Modal */}
      {selectedApp && (
        <ModalPortal lang={lang} onBackdropClick={() => !deploying && setSelectedApp(null)}>
          <form
            onSubmit={handleDeploy}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <div>
                <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  {cs.deployTitle}: {selectedApp.name}
                </h4>
                <p className="mt-0.5 text-[11px] text-slate-400">{cs.deployDirHint}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-3.5">
              {/* Stack Name + Config Fields */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">
                    {cs.stackNameLabel}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={stackName}
                    onChange={(e) => setStackName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-cyan-400/60"
                  />
                </div>
                {selectedApp.fields.map((field) => (
                  <div key={field.key}>
                    <label className="mb-1 block text-[11px] font-medium text-slate-300">
                      {getFieldLabel(field, lang)}
                    </label>
                    <input
                      type={field.type || 'text'}
                      dir="ltr"
                      value={fieldValues[field.key] ?? ''}
                      onChange={(e) => {
                        const next = { ...fieldValues, [field.key]: e.target.value };
                        setFieldValues(next);
                        if (!customYamlMode) {
                          setCustomYaml(selectedApp.buildCompose(next, stackName || selectedApp.id));
                        }
                      }}
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-cyan-400/60"
                    />
                  </div>
                ))}
              </div>

              {/* YAML Preview / Editor */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-300">{cs.yamlPreview}</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-cyan-300">
                    <input
                      type="checkbox"
                      checked={customYamlMode}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        if (checked) {
                          setCustomYaml(effectiveYaml);
                        }
                        setCustomYamlMode(checked);
                      }}
                      className="accent-cyan-500"
                    />
                    <span>{cs.editYamlBeforeDeploy}</span>
                  </label>
                </div>
                <YamlEditor
                  value={effectiveYaml}
                  readOnly={!customYamlMode}
                  onChange={(val) => setCustomYaml(val)}
                  heightClass="h-44"
                />
              </div>

              {/* Command Preview */}
              <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{cs.commandPreview}</div>
                <code dir="ltr" className="mt-1 block font-mono text-[11px] text-amber-200">
                  docker compose -p {stackName.trim().toLowerCase() || selectedApp.id} -f /opt/zentradeck-stacks/{stackName.trim().toLowerCase() || selectedApp.id}/docker-compose.yml up -d
                </code>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {cs.cancel}
              </button>
              <button
                type="submit"
                disabled={deploying || !stackName.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {deploying ? cs.deploying : cs.deployNow}
              </button>
            </div>
          </form>
        </ModalPortal>
      )}
    </div>
  );
};

export default DockerAppStoreTab;