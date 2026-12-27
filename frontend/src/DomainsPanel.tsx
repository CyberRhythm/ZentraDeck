import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Globe,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  CreateCaddyProxy,
  CreateNginxProxy,
  DeleteCaddySite,
  DeleteNginxSite,
  GetDomainsOverview,
  InstallCaddy,
  InstallNginxCertbot,
  IssueOrRenewSSL,
  SetDomainAutoRenew,
  ToggleNginxSite,
} from '../wailsjs/go/main/App';
import { main } from '../wailsjs/go/models';
import { LanguageCode } from './i18n';
import { getDomainsStrings } from './domainsI18n';
import { getCaddyStrings } from './caddyI18n';
import ModalPortal from './ModalPortal';

interface DomainsPanelProps {
  serverId: string;
  lang: LanguageCode;
  containers: main.DockerContainer[];
  prefillPort?: number | null;
  prefillName?: string | null;
  onConsumePrefill?: () => void;
  pushToast: (type: 'success' | 'error', msg: string) => void;
}

export function extractFirstHostPort(portsText: string): number | null {
  if (!portsText) return null;
  const m = portsText.match(/(?:0\.0\.0\.0|127\.0\.0\.1|\[::\]|::):(\d+)->/);
  if (m && m[1]) {
    const p = parseInt(m[1], 10);
    if (p > 0 && p <= 65535) return p;
  }
  return null;
}

const DomainsPanel: React.FC<DomainsPanelProps> = ({
  serverId,
  lang,
  containers,
  prefillPort,
  prefillName,
  onConsumePrefill,
  pushToast,
}) => {
  const ds = getDomainsStrings(lang);
  const cs = getCaddyStrings(lang);

  const [overview, setOverview] = useState<main.DomainsOverviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installingCaddy, setInstallingCaddy] = useState(false);
  const [busyDomain, setBusyDomain] = useState<string | null>(null);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Create Proxy modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formEngine, setFormEngine] = useState<'nginx' | 'caddy'>('nginx');
  const [formDomain, setFormDomain] = useState('');
  const [formPort, setFormPort] = useState('3000');
  const [formWs, setFormWs] = useState(true);
  const [formForceHttps, setFormForceHttps] = useState(true);
  const [savingProxy, setSavingProxy] = useState(false);

  // SSL modal (Nginx / Certbot)
  const [sslTarget, setSslTarget] = useState<main.DomainSiteInfo | null>(null);
  const [sslEmail, setSslEmail] = useState('');
  const [sslForce, setSslForce] = useState(false);
  const [issuingSsl, setIssuingSsl] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<main.DomainSiteInfo | null>(null);

  const loadOverview = async () => {
    if (!serverId) return;
    setLoading(true);
    try {
      const res = await GetDomainsOverview(serverId);
      setOverview(res);
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setOverview(null);
    void loadOverview();
  }, [serverId]);

  const hasAnyProxy = Boolean(overview?.nginxInstalled || overview?.caddyInstalled);

  const openCreateModal = () => {
    if (overview?.caddyInstalled && !overview?.nginxInstalled) {
      setFormEngine('caddy');
    } else {
      setFormEngine('nginx');
    }
    setCreateOpen(true);
  };

  useEffect(() => {
    if (prefillPort && prefillPort > 0) {
      setFormPort(String(prefillPort));
      if (prefillName && !formDomain) {
        const clean = prefillName.toLowerCase().replace(/[^a-z0-9-]/g, '');
        if (clean) setFormDomain(`${clean}.example.com`);
      }
      if (overview?.caddyInstalled && !overview?.nginxInstalled) {
        setFormEngine('caddy');
      } else {
        setFormEngine('nginx');
      }
      setCreateOpen(true);
      onConsumePrefill?.();
    }
  }, [prefillPort, prefillName]);

  const containerPortOptions = useMemo(() => {
    return containers
      .map((c) => ({ name: c.name, port: extractFirstHostPort(c.ports) }))
      .filter((x): x is { name: string; port: number } => x.port !== null);
  }, [containers]);

  const domains = overview?.domains || [];
  const sslActiveCount = domains.filter((d) => d.hasSsl && d.sslDaysLeft > 0).length;
  const expiringCount = domains.filter((d) => d.proxyType !== 'caddy' && d.hasSsl && d.sslDaysLeft <= 30).length;
  const autoRenewCount = domains.filter((d) => d.autoRenew).length;

  const copyCommand = (id: string, cmd: string) => {
    void navigator.clipboard.writeText(cmd);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  const handleCreateProxy = async (e: React.FormEvent) => {
    e.preventDefault();
    const portNum = parseInt(formPort, 10);
    if (!formDomain.trim() || isNaN(portNum)) return;
    setSavingProxy(true);
    try {
      const domainClean = formDomain.trim();
      const res =
        formEngine === 'caddy'
          ? await CreateCaddyProxy(serverId, domainClean, portNum)
          : await CreateNginxProxy(serverId, domainClean, portNum, formWs, formForceHttps);
      if (res.success) {
        const tpl = formEngine === 'caddy' ? cs.toastCaddySaved : ds.toastProxySaved;
        pushToast('success', tpl.replace('{domain}', domainClean));
        setCreateOpen(false);
        setFormDomain('');
        await loadOverview();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setSavingProxy(false);
    }
  };

  const handleToggleSite = async (d: main.DomainSiteInfo) => {
    setBusyDomain(d.domain);
    try {
      const res = await ToggleNginxSite(serverId, d.configName || d.domain, !d.enabled);
      if (res.success) {
        pushToast('success', (!d.enabled ? ds.toastSiteEnabled : ds.toastSiteDisabled).replace('{domain}', d.domain));
        await loadOverview();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setBusyDomain(null);
    }
  };

  const handleToggleAutoRenew = async (d: main.DomainSiteInfo) => {
    setBusyDomain(d.domain);
    try {
      const res = await SetDomainAutoRenew(serverId, d.domain, !d.autoRenew);
      if (res.success) {
        pushToast('success', (!d.autoRenew ? ds.toastAutoRenewOn : ds.toastAutoRenewOff).replace('{domain}', d.domain));
        await loadOverview();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setBusyDomain(null);
    }
  };

  const handleRunCertbot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sslTarget) return;
    setIssuingSsl(true);
    try {
      const res = await IssueOrRenewSSL(serverId, sslTarget.domain, sslEmail.trim(), sslForce);
      if (res.success) {
        pushToast('success', ds.toastSslReady.replace('{domain}', sslTarget.domain));
        setSslTarget(null);
        await loadOverview();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setIssuingSsl(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyDomain(deleteTarget.domain);
    try {
      const isCaddy = deleteTarget.proxyType === 'caddy';
      const res = isCaddy
        ? await DeleteCaddySite(serverId, deleteTarget.domain)
        : await DeleteNginxSite(serverId, deleteTarget.configName || deleteTarget.domain);
      if (res.success) {
        const tpl = isCaddy ? cs.toastCaddyDeleted : ds.toastSiteDeleted;
        pushToast('success', tpl.replace('{domain}', deleteTarget.domain));
        setDeleteTarget(null);
        await loadOverview();
      } else {
        pushToast('error', res.message);
      }
    } catch (err) {
      pushToast('error', String(err));
    } finally {
      setBusyDomain(null);
    }
  };

  const renderSslBadge = (d: main.DomainSiteInfo) => {
    if (d.proxyType === 'caddy') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
          <ShieldCheck className="h-3 w-3" />
          {cs.autoHttpsBadge}
        </span>
      );
    }
    if (!d.hasSsl || d.sslStatus === 'none') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
          <Unlock className="h-3 w-3" />
          {ds.noSsl}
        </span>
      );
    }
    if (d.sslStatus === 'expired' || d.sslDaysLeft <= 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
          <ShieldAlert className="h-3 w-3" />
          {ds.expired}
        </span>
      );
    }
    if (d.sslStatus === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
          <ShieldAlert className="h-3 w-3" />
          {d.sslDaysLeft} {ds.daysLeft}
        </span>
      );
    }
    if (d.sslStatus === 'expiring') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
          <Lock className="h-3 w-3" />
          {d.sslDaysLeft} {ds.daysLeft}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
        <ShieldCheck className="h-3 w-3" />
        {d.sslDaysLeft} {ds.daysLeft}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Globe className="h-4 w-4 text-cyan-400" />
              {cs.panelTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-400">{cs.panelSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {hasAnyProxy && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow transition hover:brightness-110"
              >
                <Plus className="h-3.5 w-3.5" />
                {ds.addDomain}
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              {ds.refresh}
            </button>
          </div>
        </div>

        {/* Service Status Strip */}
        {overview && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium ${
                overview.nginxRunning
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  : overview.nginxInstalled
                  ? 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  overview.nginxRunning ? 'bg-emerald-400' : overview.nginxInstalled ? 'bg-rose-400' : 'bg-slate-500'
                }`}
              />
              {ds.nginxStatus}: {overview.nginxInstalled ? (overview.nginxRunning ? ds.running : ds.stopped) : ds.notInstalled}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium ${
                overview.caddyRunning
                  ? 'border-teal-400/35 bg-teal-500/15 text-teal-200'
                  : overview.caddyInstalled
                  ? 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  overview.caddyRunning ? 'bg-teal-400' : overview.caddyInstalled ? 'bg-rose-400' : 'bg-slate-500'
                }`}
              />
              {cs.caddyStatus}: {overview.caddyInstalled ? (overview.caddyRunning ? ds.running : ds.stopped) : ds.notInstalled}
            </span>

            {(overview.nginxInstalled || overview.certbotInstalled) && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium ${
                  overview.certbotInstalled
                    ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200'
                    : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                }`}
              >
                {ds.certbotStatus}: {overview.certbotInstalled ? ds.installed : ds.notInstalled}
              </span>
            )}
            {overview.certbotInstalled && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium ${
                  overview.certbotTimerActive
                    ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                }`}
              >
                {overview.certbotTimerActive ? ds.timerActive : ds.timerInactive}
              </span>
            )}
          </div>
        )}

        {/* KPI Cards */}
        {hasAnyProxy && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3">
              <div className="text-[11px] text-slate-400">{ds.totalDomains}</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">{domains.length}</div>
            </div>
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3">
              <div className="text-[11px] text-emerald-300/80">{ds.sslActive}</div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{sslActiveCount}</div>
            </div>
            <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3">
              <div className="text-[11px] text-amber-300/80">{ds.expiringSoon}</div>
              <div className="mt-1 font-mono text-lg font-bold text-amber-200">{expiringCount}</div>
            </div>
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/5 p-3">
              <div className="text-[11px] text-cyan-300/80">{ds.autoRenewOn}</div>
              <div className="mt-1 font-mono text-lg font-bold text-cyan-200">{autoRenewCount}</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      {loading && !overview ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-900/60 py-12 text-xs text-slate-400">
          <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
          <span>Loading...</span>
        </div>
      ) : overview && !hasAnyProxy ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/60 px-6 py-10 text-center">
          <Globe className="mx-auto mb-3 h-9 w-9 text-cyan-400/80" />
          <h4 className="text-sm font-bold text-white">{cs.installStackTitleAny}</h4>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
            {cs.installStackDescAny}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={installing || installingCaddy}
              onClick={async () => {
                setInstalling(true);
                try {
                  const res = await InstallNginxCertbot(serverId);
                  if (res.success) {
                    pushToast('success', ds.toastStackInstalled);
                    await loadOverview();
                  } else {
                    pushToast('error', res.message);
                  }
                } catch (err) {
                  pushToast('error', String(err));
                } finally {
                  setInstalling(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-50"
            >
              <Sparkles className={`h-3.5 w-3.5 ${installing ? 'animate-spin' : ''}`} />
              {installing ? ds.installingStack : ds.installStackBtn}
            </button>

            <button
              type="button"
              disabled={installing || installingCaddy}
              onClick={async () => {
                setInstallingCaddy(true);
                try {
                  const res = await InstallCaddy(serverId);
                  if (res.success) {
                    pushToast('success', cs.toastCaddyInstalled);
                    await loadOverview();
                  } else {
                    pushToast('error', res.message);
                  }
                } catch (err) {
                  pushToast('error', String(err));
                } finally {
                  setInstallingCaddy(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/20 px-5 py-2 text-xs font-semibold text-teal-100 shadow transition hover:bg-teal-500/30 disabled:opacity-50"
            >
              <Sparkles className={`h-3.5 w-3.5 ${installingCaddy ? 'animate-spin' : ''}`} />
              {installingCaddy ? cs.installingCaddy : cs.installCaddyBtn}
            </button>
          </div>
        </div>
      ) : domains.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/60 px-6 py-10 text-center text-xs text-slate-400">
          {ds.noDomains}
        </div>
      ) : (
        <div className="space-y-2.5">
          {domains.map((d) => {
            const isCaddy = d.proxyType === 'caddy';
            const isBusy = busyDomain === d.domain;
            const previewCmd = isCaddy
              ? 'caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy'
              : d.hasSsl
              ? `certbot renew --cert-name ${d.domain} --force-renewal`
              : `certbot --nginx -d ${d.domain} --redirect`;
            return (
              <div
                key={`${d.proxyType || 'nginx'}-${d.domain}-${d.configName}`}
                className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-xs backdrop-blur-xl"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          d.enabled ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                      <span dir="ltr" className="font-mono text-sm font-bold text-white">
                        {d.domain}
                      </span>
                      <span
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          isCaddy
                            ? 'border-teal-400/35 bg-teal-500/15 text-teal-200'
                            : 'border-cyan-400/25 bg-cyan-500/10 text-cyan-200'
                        }`}
                      >
                        {isCaddy ? cs.caddyBadge : cs.nginxBadge}
                      </span>
                      {renderSslBadge(d)}
                      {d.webSocket && (
                        <span className="rounded-md border border-indigo-400/25 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] text-indigo-200">
                          WS
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 ps-4 text-[11px] text-slate-400">
                      {d.proxyPass && (
                        <span>
                          {ds.proxyTarget}:{' '}
                          <strong dir="ltr" className="font-mono text-cyan-200">
                            {d.proxyPass}
                          </strong>
                        </span>
                      )}
                      {d.hasSsl && d.sslExpiresAt && (
                        <span>
                          {d.sslIssuer} · <span dir="ltr" className="font-mono text-slate-300">{d.sslExpiresAt}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Per-Domain Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {/* Auto-Renew 1-Click Switch (Nginx/Certbot only) */}
                    {!isCaddy && d.hasSsl && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleAutoRenew(d)}
                        title={`autorenew = ${!d.autoRenew ? 'True' : 'False'}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition disabled:opacity-50 ${
                          d.autoRenew
                            ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                            : 'border-white/15 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${
                            d.autoRenew ? 'bg-emerald-400' : 'bg-slate-500'
                          }`}
                        />
                        {ds.autoRenewLabel}: {d.autoRenew ? 'ON' : 'OFF'}
                      </button>
                    )}

                    {/* Issue / Renew SSL (Nginx/Certbot only) */}
                    {!isCaddy && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setSslTarget(d);
                          setSslForce(d.hasSsl);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
                      >
                        <Lock className="h-3 w-3" />
                        {d.hasSsl ? ds.renewSsl : ds.issueSsl}
                      </button>
                    )}

                    {/* Enable / Disable Site (Nginx only) */}
                    {!isCaddy && d.configPath && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleSite(d)}
                        className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/15 disabled:opacity-50"
                      >
                        {d.enabled ? ds.enabled : ds.disabled}
                      </button>
                    )}

                    {/* Delete Site */}
                    {d.configPath && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(d)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        {ds.deleteSite}
                      </button>
                    )}
                  </div>
                </div>

                {/* Transparent Linux Command Preview Strip */}
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-1.5">
                  <code dir="ltr" className="truncate font-mono text-[11px] text-amber-200/90">
                    $ {previewCmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyCommand(d.domain, previewCmd)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[10px] text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    {copiedCmd === d.domain ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        {ds.copied}
                      </>
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== CREATE REVERSE PROXY MODAL ==================== */}
      {createOpen && (
        <ModalPortal lang={lang} onBackdropClick={() => !savingProxy && setCreateOpen(false)}>
          <form
            onSubmit={handleCreateProxy}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <Globe className="h-4 w-4 text-cyan-400" />
                {formEngine === 'caddy' ? cs.createCaddyTitle : ds.createTitle}
              </h4>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              {/* Engine Selector: Nginx vs Caddy */}
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-slate-300">{cs.proxyEngineLabel}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!overview?.nginxInstalled}
                    onClick={() => setFormEngine('nginx')}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      formEngine === 'nginx'
                        ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div>{cs.engineNginx}</div>
                    {!overview?.nginxInstalled && (
                      <div className="mt-0.5 text-[10px] font-normal text-slate-500">{cs.notInstalledTag}</div>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={!overview?.caddyInstalled}
                    onClick={() => setFormEngine('caddy')}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      formEngine === 'caddy'
                        ? 'border-teal-400/60 bg-teal-500/15 text-teal-100'
                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div>{cs.engineCaddy}</div>
                    {!overview?.caddyInstalled && (
                      <div className="mt-0.5 text-[10px] font-normal text-slate-500">{cs.notInstalledTag}</div>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">{ds.domainLabel}</label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={formDomain}
                  onChange={(e) => setFormDomain(e.target.value)}
                  placeholder={ds.domainPlaceholder}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400/60"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">{ds.portLabel}</label>
                <input
                  type="number"
                  dir="ltr"
                  required
                  min={1}
                  max={65535}
                  value={formPort}
                  onChange={(e) => setFormPort(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400/60"
                />
              </div>

              {containerPortOptions.length > 0 && (
                <div>
                  <div className="mb-1 text-[11px] text-slate-400">{ds.pickContainer}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {containerPortOptions.map((opt) => (
                      <button
                        key={`${opt.name}-${opt.port}`}
                        type="button"
                        onClick={() => setFormPort(String(opt.port))}
                        className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                      >
                        {opt.name} (:{opt.port})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {formEngine === 'caddy' ? (
                <div className="rounded-xl border border-teal-400/25 bg-teal-500/10 px-3 py-2 text-[11px] leading-relaxed text-teal-100">
                  {cs.caddyAutoHttpsNote}
                </div>
              ) : (
                <>
                  <label className="flex cursor-pointer items-center gap-2 text-slate-200">
                    <input
                      type="checkbox"
                      checked={formWs}
                      onChange={(e) => setFormWs(e.target.checked)}
                      className="accent-cyan-500"
                    />
                    <span>{ds.websocketLabel}</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-slate-200">
                    <input
                      type="checkbox"
                      checked={formForceHttps}
                      onChange={(e) => setFormForceHttps(e.target.checked)}
                      className="accent-cyan-500"
                    />
                    <span>{ds.forceHttpsLabel}</span>
                  </label>
                </>
              )}

              <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
                <code dir="ltr" className="mt-1 block break-all font-mono text-[11px] text-amber-200">
                  {formEngine === 'caddy'
                    ? `caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy  # ${formDomain.trim() || 'domain.com'} -> 127.0.0.1:${formPort || '3000'}`
                    : `ln -sf /etc/nginx/sites-available/${formDomain.trim() || 'domain.com'} /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx`}
                </code>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="submit"
                disabled={savingProxy}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-50"
              >
                {savingProxy ? ds.saving : formEngine === 'caddy' ? cs.saveCaddyProxy : ds.saveProxy}
              </button>
            </div>
          </form>
        </ModalPortal>
      )}

      {/* ==================== ISSUE / RENEW SSL MODAL ==================== */}
      {sslTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => !issuingSsl && setSslTarget(null)}>
          <form
            onSubmit={handleRunCertbot}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <Lock className="h-4 w-4 text-cyan-400" />
                {ds.sslModalTitle}: {sslTarget.domain}
              </h4>
              <button
                type="button"
                onClick={() => setSslTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              {!sslForce && (
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-300">{ds.emailLabel}</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={sslEmail}
                    onChange={(e) => setSslEmail(e.target.value)}
                    placeholder={ds.emailPlaceholder}
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400/60"
                  />
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 text-slate-200">
                <input
                  type="checkbox"
                  checked={sslForce}
                  onChange={(e) => setSslForce(e.target.checked)}
                  className="accent-cyan-500"
                />
                <span>{ds.forceRenewLabel}</span>
              </label>

              <div className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
                <code dir="ltr" className="mt-1 block break-all font-mono text-[11px] text-amber-200">
                  {sslForce
                    ? `certbot renew --cert-name ${sslTarget.domain} --force-renewal --non-interactive`
                    : `certbot --nginx -d ${sslTarget.domain} --non-interactive --agree-tos ${
                        sslEmail.trim() ? `-m ${sslEmail.trim()}` : '--register-unsafely-without-email'
                      } --redirect`}
                </code>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSslTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="submit"
                disabled={issuingSsl}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-50"
              >
                {issuingSsl ? ds.issuing : ds.runCertbot}
              </button>
            </div>
          </form>
        </ModalPortal>
      )}

      {/* ==================== DELETE SITE MODAL ==================== */}
      {deleteTarget && (
        <ModalPortal lang={lang} onBackdropClick={() => busyDomain === null && setDeleteTarget(null)}>
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-2 text-sm font-bold text-white">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                {ds.deleteTitle}: {deleteTarget.domain}
              </h4>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{ds.deleteDesc}</p>
            <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">{ds.commandPreview}</div>
              <code dir="ltr" className="mt-1 block break-all font-mono text-[11px] text-amber-200">
                {deleteTarget.proxyType === 'caddy'
                  ? `caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy  # remove ${deleteTarget.domain}`
                  : `rm -f /etc/nginx/sites-enabled/${deleteTarget.configName} /etc/nginx/sites-available/${deleteTarget.configName} && nginx -t && systemctl reload nginx`}
              </code>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
              >
                {ds.cancel}
              </button>
              <button
                type="button"
                disabled={busyDomain !== null}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
              >
                {ds.confirm}
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default DomainsPanel;