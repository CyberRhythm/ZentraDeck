import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  Check,
  Eye,
  EyeOff,
  FileKey2,
  Server,
  Bug,
  Cpu,
  FolderArchive,
  FolderOpen,
  Globe,
  HardDrive,
  Heart,
  Info,
  Lock,
  Palette,
  Power,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Star,
  Trash2,
  User,
  X,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import {
  QuitApp,
  GetReportExportInfo,
  SelectBackupDir,
  SelectReportDir,
  SendTestNotification,
  SFTPClearBackups,
  SFTPGetBackupStats,
  ExportServersSelectedPQ,
  ImportServersFromFilePQ,
  GenerateVaultPQKeyPair,
  PickVaultPublicKeyFile,
  PickVaultPrivateKeyFile,
  InspectVaultFile,
  PickVaultExportPath,
  PickVaultImportFile,
  CheckForUpdates,
} from '../wailsjs/go/main/App';
import { getPQStrings } from './pqI18n';
import QuantumIcon from './QuantumIcon';
import { main } from '../wailsjs/go/models';
import { BrowserOpenURL } from '../wailsjs/runtime/runtime';
import { LANGUAGES } from './i18n';
import { formatLocalBytes, getSettingsStrings } from './settingsI18n';
import AppearanceSettingsTab from './AppearanceSettingsTab';
import { getV09Strings } from './v09I18n';
import type { SeasonalIconVariant } from './SeasonalLogo';
import { getV05Strings } from './v05I18n';

function formatVaultErrorMessage(raw: unknown, lang: string): string {
  const low = String(raw || '').toLowerCase();
  if (low.includes('pq_key_required')) {
    return getPQStrings(lang).errMissingRecoveryKey;
  }
  const msg = String(raw || '').replace(/^Error:\s*/i, '').trim();
  const lower = msg.toLowerCase();
  if (lower.includes('wrong password') || lower.includes('corrupted') || lower.includes('decrypt')) {
    const map: Record<string, string> = {
      fa: 'رمز عبور اشتباه است یا فایل بکاپ خراب است.',
      en: 'Wrong password or corrupted backup file.',
      zh: '密码错误或备份文件已损坏。',
      pt: 'Senha incorreta ou arquivo de backup corrompido.',
      es: 'Contraseña incorrecta o archivo de respaldo dañado.',
      de: 'Falsches Passwort oder beschädigte Backup-Datei.',
      fr: 'Mot de passe incorrect ou fichier de sauvegarde corrompu.',
      ja: 'パスワードが間違っているか、バックアップファイルが破損しています。',
      ru: 'Неверный пароль или повреждённый файл резервной копии.',
      ko: '비밀번호가 잘못되었거나 백업 파일이 손상되었습니다.',
      id: 'Kata sandi salah atau file cadangan rusak.',
    };
    return map[lang] || map.en;
  }
  return msg || 'Operation failed';
}
export type SettingsTab = 'general' | 'appearance' | 'sftp' | 'alerts' | 'backup' | 'about';

interface SettingsModalProps {
  open: boolean;
  initialTab: SettingsTab;
  settings: main.AppSettings;
  servers: main.ServerConfig[];
  appVersion: string;
  simpleLabel: string;
  proLabel: string;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<main.AppSettings>) => void;
  onServersImported: () => void;
  onOpenSupport: () => void;
  seasonalVariant?: SeasonalIconVariant;
  seasonalDaysRemaining?: number;
  onPreviewSnow?: () => void;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const POLL_OPTIONS = [1, 2, 3, 5, 10, 30];
const MAX_BACKUP_OPTIONS = [3, 5, 10, 20];

const isMacOSPlatform = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent);

export default function SettingsModal({
  open,
  initialTab,
  settings,
  servers,
  appVersion,
  simpleLabel,
  proLabel,
  onClose,
  onUpdateSettings,
  onServersImported,
  onOpenSupport,
  seasonalVariant = 'normal',
  seasonalDaysRemaining = 0,
  onPreviewSnow,
  onToast,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const v9 = getV09Strings((settings.language || 'en') as any);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<main.UpdateCheckResult | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [backupFeedbackScope, setBackupFeedbackScope] = useState<'export' | 'import'>('import');
  const [backupStats, setBackupStats] = useState<{
    totalCount: number;
    totalBytes: number;
    backupDir: string;
    isCustomDir: boolean;
  }>({
    totalCount: 0,
    totalBytes: 0,
    backupDir: '',
    isCustomDir: false,
  });
  const [clearing, setClearing] = useState(false);
  const [reportInfo, setReportInfo] = useState<{ exportDir: string; isCustomDir: boolean; format: string }>({ exportDir: '', isCustomDir: false, format: 'md' });
  const [customLimitInput, setCustomLimitInput] = useState(String(settings.sftpMaxBackups || 5));

  const ts = getSettingsStrings(settings.language || 'en');
  const isRtl = settings.language === 'fa';
  const v5 = getV05Strings(settings.language || 'en');

  const refreshStats = useCallback(() => {
    GetReportExportInfo().then((ri) => { if (ri) setReportInfo({ exportDir: ri.exportDir || '', isCustomDir: !!ri.isCustomDir, format: ri.format || 'md' }); }).catch(() => {});
    SFTPGetBackupStats()
      .then((st) => {
        if (st) {
          setBackupStats({
            totalCount: st.totalCount || 0,
            totalBytes: st.totalBytes || 0,
            backupDir: st.backupDir || '',
            isCustomDir: !!st.isCustomDir,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (open) {
      setCustomLimitInput(String(settings.sftpMaxBackups >= 1 ? settings.sftpMaxBackups : 5));
      refreshStats();
    }
  }, [open, settings.sftpBackupDir, settings.sftpMaxBackups, settings.reportExportDir, settings.reportExportFormat, refreshStats]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleChooseBackupDir = async () => {
    try {
      const picked = await SelectBackupDir();
      if (picked && picked.trim()) {
        onUpdateSettings({ sftpBackupDir: picked.trim() });
        setTimeout(refreshStats, 150);
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handleChooseReportDir = async () => {
    try {
      const picked = await SelectReportDir();
      if (picked && picked.trim()) {
        onUpdateSettings({ reportExportDir: picked.trim() });
        setTimeout(refreshStats, 150);
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handleResetReportDir = () => {
    onUpdateSettings({ reportExportDir: '' });
    setTimeout(refreshStats, 150);
  };

  const handleResetBackupDir = () => {
    onUpdateSettings({ sftpBackupDir: '' });
    setTimeout(refreshStats, 150);
  };

  const handleCustomLimitCommit = (raw: string) => {
    setCustomLimitInput(raw);
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n) && n >= 1 && n <= 1000) {
      onUpdateSettings({ sftpMaxBackups: n });
    }
  };

  const handleClearAllBackups = async () => {
    if (clearing || backupStats.totalCount === 0) return;
    setClearing(true);
    try {
      const res = await SFTPClearBackups('');
      if (res?.success) {
        refreshStats();
        onToast('success', ts.sftpClearDone);
      } else {
        onToast('error', res?.message || 'Failed');
      }
    } catch (err) {
      onToast('error', String(err));
    } finally {
      setClearing(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      const res = await SendTestNotification();
      if (res?.success) {
        onToast('success', ts.testNotificationSent);
      } else {
        onToast('error', res?.message || 'Failed');
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  // --- Exclusive .zdvault encrypted export / import ---
  const realServers = (servers || []).filter((s) => !s.isDemo);
  const [selectedExportIds, setSelectedExportIds] = useState<string[]>([]);
  const [exportDestPath, setExportDestPath] = useState('');
  const [exportPw, setExportPw] = useState('');
  const [exportPwConfirm, setExportPwConfirm] = useState('');
  const [showExportPw, setShowExportPw] = useState(false);

  const [importFilePath, setImportFilePath] = useState('');
  const [importPw, setImportPw] = useState('');
  const [showImportPw, setShowImportPw] = useState(false);
  const pqT = getPQStrings(settings.language);
  const [backupBusy, setBackupBusy] = useState<'export' | 'import' | null>(null);
  const [use3FactorPQ, setUse3FactorPQ] = useState(false);
  const [exportPubKeyPath, setExportPubKeyPath] = useState('');
  const [generatedKeyInfo, setGeneratedKeyInfo] = useState<{ fp: string; pub: string; priv: string } | null>(null);
  const [importPrivKeyPath, setImportPrivKeyPath] = useState('');
  const [importVaultInfo, setImportVaultInfo] = useState<{
    valid: boolean;
    formatVersion: number;
    postQuantumMode: string;
    requiresPQKey: boolean;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedExportIds(realServers.map((s) => s.id));
    }
  }, [open, servers.length]);

  const pwChecks = {
    len: exportPw.length >= 10,
    upper: /[A-Z]/.test(exportPw),
    lower: /[a-z]/.test(exportPw),
    digit: /[0-9]/.test(exportPw),
    symbol: /[^A-Za-z0-9\s]/.test(exportPw),
  };
  const pwScore = Object.values(pwChecks).filter(Boolean).length;
  const pwIsStrong = pwScore === 5;
  const pwMatches = exportPw.length > 0 && exportPw === exportPwConfirm;

  const toggleServerExport = (id: string) => {
    setSelectedExportIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePickExportPath = async () => {
    try {
      const picked = await PickVaultExportPath();
      if (picked && picked.trim()) {
        setExportDestPath(picked.trim());
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handleGeneratePQKeyPair = async () => {
    try {
      const res = await GenerateVaultPQKeyPair();
      if (res && !res.cancelled && res.publicKeyPath) {
        setExportPubKeyPath(res.publicKeyPath);
        setUse3FactorPQ(true);
        setGeneratedKeyInfo({
          fp: res.fingerprint,
          pub: res.publicKeyPath,
          priv: res.privateKeyPath,
        });
        const msg = pqT.genKeypairSuccess(res.fingerprint);
        setBackupFeedbackScope('export');
        setBackupFeedback({ type: 'success', text: msg });
        onToast('success', msg);
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handlePickPubKey = async () => {
    try {
      const picked = await PickVaultPublicKeyFile();
      if (picked && picked.trim()) {
        setExportPubKeyPath(picked.trim());
        setUse3FactorPQ(true);
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handlePickPrivKey = async () => {
    try {
      const picked = await PickVaultPrivateKeyFile();
      if (picked && picked.trim()) {
        setImportPrivKeyPath(picked.trim());
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handlePickImportFile = async () => {
    try {
      const picked = await PickVaultImportFile();
      if (picked && picked.trim()) {
        const cleanPath = picked.trim();
        setImportFilePath(cleanPath);
        setImportPrivKeyPath('');
        try {
          const info = await InspectVaultFile(cleanPath);
          setImportVaultInfo(info || null);
        } catch {
          setImportVaultInfo(null);
        }
      }
    } catch (err) {
      onToast('error', String(err));
    }
  };

  const handleExportInventory = useCallback(async () => {
    if (selectedExportIds.length === 0) {
      onToast('error', v5.errSelectServer);
      return;
    }
    if (!pwIsStrong) {
      onToast('error', v5.errWeakPassword);
      return;
    }
    if (exportPw !== exportPwConfirm) {
      onToast('error', ts.passwordMismatch);
      return;
    }
    if (use3FactorPQ && !exportPubKeyPath.trim()) {
      onToast('error', pqT.noPubKeySelected);
      return;
    }
    setBackupFeedback(null);
    setBackupFeedbackScope('export');
    setBackupBusy('export');
    try {
      const savedPath = await ExportServersSelectedPQ(
        selectedExportIds,
        exportPw,
        exportDestPath,
        use3FactorPQ ? exportPubKeyPath : ''
      );
      if (savedPath) {
        const msg = ts.exportDone.replace('{path}', savedPath);
        setBackupFeedback({ type: 'success', text: msg });
        onToast('success', msg);
        setExportPw('');
        setExportPwConfirm('');
        setExportDestPath('');
      }
    } catch (err) {
      const msg = formatVaultErrorMessage(err, settings.language);
      setBackupFeedback({ type: 'error', text: msg });
      onToast('error', msg);
    } finally {
      setBackupBusy(null);
    }
  }, [selectedExportIds, pwIsStrong, exportPw, exportPwConfirm, exportDestPath, use3FactorPQ, exportPubKeyPath, pqT, v5, onToast, ts, settings.language]);

  const handleImportInventory = useCallback(async () => {
    if (!importFilePath.trim()) {
      setBackupFeedbackScope('import');
      setBackupFeedback({ type: 'error', text: v5.errPickVaultFile });
      onToast('error', v5.errPickVaultFile);
      return;
    }
    if (importVaultInfo?.requiresPQKey && !importPrivKeyPath.trim()) {
      setBackupFeedbackScope('import');
      setBackupFeedback({ type: 'error', text: pqT.errMissingRecoveryKey });
      onToast('error', pqT.errMissingRecoveryKey);
      return;
    }
    if (!importPw.trim()) {
      setBackupFeedbackScope('import');
      setBackupFeedback({ type: 'error', text: v5.errEnterPassword });
      onToast('error', v5.errEnterPassword);
      return;
    }
    setBackupFeedback(null);
    setBackupFeedbackScope('import');
    setBackupBusy('import');
    try {
      const summary = await ImportServersFromFilePQ(
        importFilePath,
        importPw,
        importVaultInfo?.requiresPQKey ? importPrivKeyPath : ''
      );
      if (summary && !summary.cancelled) {
        let msg = ts.importDone
          .replace('{a}', String(summary.added))
          .replace('{u}', String(summary.updated));
        if (summary.recommendUpgrade) {
          msg = msg + ' · ' + pqT.upgradeToV3Notice;
        }
        setBackupFeedback({ type: 'success', text: msg });
        onToast('success', msg);
        setImportPw('');
        setImportFilePath('');
        setImportPrivKeyPath('');
        setImportVaultInfo(null);
        onServersImported();
      }
    } catch (err) {
      const msg = formatVaultErrorMessage(err, settings.language);
      setBackupFeedback({ type: 'error', text: msg });
      onToast('error', msg);
    } finally {
      setBackupBusy(null);
    }
  }, [importFilePath, importPw, importPrivKeyPath, importVaultInfo, pqT, v5, onToast, ts, onServersImported, settings.language]);
  const tabs: { id: SettingsTab; label: string; icon: ReactNode }[] = [
    { id: 'general', label: ts.tabGeneral, icon: <Sliders className="h-4 w-4" /> },
    { id: 'appearance', label: v5.tabAppearance, icon: <Palette className="h-4 w-4" /> },
    { id: 'sftp', label: ts.tabSftp, icon: <FolderArchive className="h-4 w-4" /> },
    { id: 'backup', label: ts.tabBackup, icon: <QuantumIcon className="h-4 w-4" active={true} /> },
    { id: 'alerts', label: ts.tabAlerts, icon: <Bell className="h-4 w-4" /> },
    { id: 'about', label: ts.tabAbout, icon: <Info className="h-4 w-4" /> },
  ];

  const maxBackups = settings.sftpMaxBackups >= 1 ? settings.sftpMaxBackups : 5;
  const keepAll = !!settings.sftpKeepAllBackups;

  return createPortal(
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="zd-surface-scope fixed inset-0 z-[100000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">{ts.settingsTitle}</h2>
              <p className="text-[11px] text-slate-400">{ts.settingsSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            title={ts.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex min-h-[410px] flex-1 flex-col overflow-hidden sm:flex-row">
          <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/10 bg-slate-950/40 p-2.5 sm:w-56 sm:flex-col sm:border-b-0 sm:border-e">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                  activeTab === item.id
                    ? 'border border-cyan-400/30 bg-cyan-500/15 text-cyan-200 shadow-sm'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex-1 space-y-3.5 overflow-y-auto p-5 text-xs">
            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <AppearanceSettingsTab
                settings={settings}
                onUpdateSettings={onUpdateSettings}
                seasonalVariant={seasonalVariant}
                seasonalDaysRemaining={seasonalDaysRemaining}
                onPreviewSnow={() => {
                  onClose();
                  onPreviewSnow?.();
                }}
                onReopenWelcome={() => {
                  onUpdateSettings({ onboardingDone: false });
                  onClose();
                }}
              />
            )}

            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <>
                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-400" />
                    <div>
                      <div className="font-semibold text-white">{ts.languageLabel}</div>
                      <div className="text-[11px] text-slate-400">{ts.languageDesc}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                    {LANGUAGES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => onUpdateSettings({ language: item.code })}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-start text-[11px] transition ${
                          settings.language === item.code
                            ? 'border-cyan-400/40 bg-cyan-500/20 font-semibold text-white'
                            : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{item.name}</span>
                        <span className="ms-1 text-[10px] uppercase text-slate-400">{item.code}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.defaultViewLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.defaultViewDesc}</div>
                  </div>
                  <div className="flex rounded-xl border border-white/10 bg-slate-950/80 p-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ viewMode: 'simple' })}
                      className={`rounded-lg px-3 py-1 font-medium transition ${
                        settings.viewMode !== 'pro'
                          ? 'bg-indigo-500 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {simpleLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ viewMode: 'pro' })}
                      className={`rounded-lg px-3 py-1 font-medium transition ${
                        settings.viewMode === 'pro'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {proLabel}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.pollIntervalLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.pollIntervalDesc}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POLL_OPTIONS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onUpdateSettings({ pollIntervalSec: sec })}
                        className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${
                          (settings.pollIntervalSec || 2) === sec
                            ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-200'
                            : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {sec} {ts.secondsShort}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.privacyModeLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.privacyModeDesc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!settings.privacyMode}
                    onChange={(e) => onUpdateSettings({ privacyMode: e.target.checked })}
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>
              </>
            )}

            {/* SFTP & BACKUPS TAB */}
            {activeTab === 'sftp' && (
              <>
                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-cyan-400/25 bg-cyan-500/[0.06] p-3.5">
                  <div className="space-y-1">
                    <div className="font-semibold text-white">{ts.sftpAutoBackupLabel}</div>
                    <div className="text-[11px] text-slate-300">{ts.sftpAutoBackupDesc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!settings.sftpAutoBackup}
                    onChange={(e) => onUpdateSettings({ sftpAutoBackup: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                  />
                </label>

                <div className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-[11px] text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{ts.sftpLocalOnlyNote}</span>
                </div>

                {/* Custom Root Backup Directory */}
                <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.sftpBackupDirLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.sftpBackupDirDesc}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      dir="ltr"
                      title={backupStats.backupDir}
                      className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] text-cyan-200"
                    >
                      {backupStats.backupDir || '...'}
                    </div>
                    <button
                      type="button"
                      onClick={handleChooseBackupDir}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      {ts.sftpChooseFolder}
                    </button>
                    {backupStats.isCustomDir && (
                      <button
                        type="button"
                        onClick={handleResetBackupDir}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {ts.sftpResetDefault}
                      </button>
                    )}
                  </div>
                </div>

                {/* Retention: Unlimited toggle + Presets + Custom input */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <label className="flex cursor-pointer items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-white">{ts.sftpKeepAllLabel}</div>
                      <div className="text-[11px] text-slate-400">{ts.sftpKeepAllDesc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={keepAll}
                      onChange={(e) => onUpdateSettings({ sftpKeepAllBackups: e.target.checked })}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                    />
                  </label>

                  <div className={`space-y-2 border-t border-white/10 pt-3 ${keepAll ? 'pointer-events-none opacity-40' : ''}`}>
                    <div>
                      <div className="font-semibold text-white">{ts.sftpMaxBackupsLabel}</div>
                      <div className="text-[11px] text-slate-400">{ts.sftpMaxBackupsDesc}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {MAX_BACKUP_OPTIONS.map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => {
                            setCustomLimitInput(String(count));
                            onUpdateSettings({ sftpMaxBackups: count });
                          }}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                            maxBackups === count
                              ? 'border-cyan-400/40 bg-cyan-500/20 text-cyan-200'
                              : 'border-white/10 bg-slate-950/50 text-slate-300 hover:border-white/20 hover:text-white'
                          }`}
                        >
                          {count} {ts.versionsUnit}
                        </button>
                      ))}
                      <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-1">
                        <span className="text-[11px] text-slate-400">{ts.sftpCustomCountLabel}</span>
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={customLimitInput}
                          onChange={(e) => handleCustomLimitCommit(e.target.value)}
                          onBlur={() => setCustomLimitInput(String(maxBackups))}
                          className="w-14 bg-transparent text-center font-mono text-xs font-semibold text-cyan-200 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Server Reports Export Folder & Format */}
                <div className="space-y-2.5 rounded-xl border border-indigo-400/20 bg-indigo-500/[0.05] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.reportExportDirLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.reportExportDirDesc}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      dir="ltr"
                      title={reportInfo.exportDir}
                      className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] text-indigo-200"
                    >
                      {reportInfo.exportDir || '...'}
                    </div>
                    <button
                      type="button"
                      onClick={handleChooseReportDir}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1.5 text-[11px] font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      {ts.sftpChooseFolder}
                    </button>
                    {reportInfo.isCustomDir && (
                      <button
                        type="button"
                        onClick={handleResetReportDir}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {ts.sftpResetDefault}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] text-slate-400">{ts.reportFormatLabel}</span>
                    {(['md', 'txt'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => onUpdateSettings({ reportExportFormat: fmt })}
                        className={`rounded-lg border px-3 py-1 font-mono text-[11px] font-semibold uppercase transition ${
                          (settings.reportExportFormat || 'md') === fmt
                            ? 'border-indigo-400/50 bg-indigo-500/25 text-white'
                            : 'border-white/10 bg-slate-950/50 text-slate-400 hover:text-white'
                        }`}
                      >
                        .{fmt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Storage & Clear */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div className="flex items-center gap-2.5">
                    <HardDrive className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="font-semibold text-white">{ts.sftpStorageLabel}</div>
                      <div className="text-[11px] text-slate-400">
                        {backupStats.totalCount} {ts.sftpStorageFiles} · {formatLocalBytes(backupStats.totalBytes)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={clearing || backupStats.totalCount === 0}
                    onClick={handleClearAllBackups}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {ts.sftpClearBackups}
                  </button>
                </div>
              </>
            )}

            {/* ALERTS & TRAY TAB */}
            {activeTab === 'alerts' && (
              <>
                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.desktopAlertsLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.desktopAlertsDesc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.desktopAlerts !== false}
                    onChange={(e) =>
                      onUpdateSettings({ desktopAlerts: e.target.checked, alertPrefsInit: true })
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                  />
                </label>

                {!isMacOSPlatform && (
                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                  <div>
                    <div className="font-semibold text-white">{ts.minimizeToTrayLabel}</div>
                    <div className="text-[11px] text-slate-400">{ts.minimizeToTrayDesc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.minimizeToTray !== false}
                    onChange={(e) =>
                      onUpdateSettings({ minimizeToTray: e.target.checked, alertPrefsInit: true })
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-400"
                  />
                </label>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleTestNotification}
                    className="flex-1 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-2 font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                  >
                    {ts.testNotification}
                  </button>
                  <button
                    type="button"
                    onClick={() => QuitApp()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 font-semibold text-rose-200 transition hover:bg-rose-500/25"
                  >
                    <Power className="h-3.5 w-3.5" />
                    {ts.quitApp}
                  </button>
                </div>

                <p className="rounded-xl border border-white/10 bg-slate-950/40 p-3 text-[11px] leading-relaxed text-slate-400">
                  {ts.perServerHint}
                </p>
              </>
            )}

            {/* BACKUP & TRANSFER TAB */}
            {activeTab === 'backup' && (
              <>
                {backupFeedback && backupFeedbackScope === 'export' && (
                  <div
                    className={`flex items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed ${
                      backupFeedback.type === 'success'
                        ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                        : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    <span className="min-w-0 flex-1 break-words">{backupFeedback.text}</span>
                    <button
                      type="button"
                      onClick={() => setBackupFeedback(null)}
                      className="shrink-0 rounded-md p-0.5 opacity-70 transition hover:bg-white/10 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* EXCLUSIVE ENCRYPTED EXPORT (.zdvault) */}
                <div className="space-y-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 font-semibold text-white">
                        <QuantumIcon className="h-4 w-4 shrink-0" active={true} />
                        <span>{ts.backupExportTitle}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {v5.vaultExportDesc}
                      </div>
                    </div>
                    <span dir="ltr" className="inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-gradient-to-r from-violet-500/20 to-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-200">
                      <QuantumIcon className="h-3 w-3" active={true} />
                      .zdvault · {pqT.vaultV3Badge}
                    </span>
                  </div>

                  {/* Step 1: Select Servers */}
                  <div className="space-y-2 rounded-xl border border-white/10 bg-slate-950/55 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                        <Server className="h-3.5 w-3.5 text-cyan-400" />
                        {isRtl
                          ? `انتخاب سرورها (${selectedExportIds.length} از ${realServers.length})`
                          : `Select servers (${selectedExportIds.length} / ${realServers.length})`}
                      </span>
                      {realServers.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedExportIds(realServers.map((s) => s.id))}
                            className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                          >
                            {v5.selectAll}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedExportIds([])}
                            className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                          >
                            {v5.clearSelection}
                          </button>
                        </div>
                      )}
                    </div>

                    {realServers.length === 0 ? (
                      <div className="py-2 text-center text-[11px] text-slate-400">
                        {v5.noRealServers}
                      </div>
                    ) : (
                      <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pt-0.5">
                        {realServers.map((srv) => {
                          const checked = selectedExportIds.includes(srv.id);
                          return (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => toggleServerExport(srv.id)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                                checked
                                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                                  : 'border-white/10 bg-slate-900/60 text-slate-400 hover:border-white/20 hover:text-white'
                              }`}
                            >
                              <span
                                className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                                  checked
                                    ? 'border-cyan-400 bg-cyan-500/30 text-cyan-200'
                                    : 'border-white/20'
                                }`}
                              >
                                {checked && <Check className="h-2.5 w-2.5" />}
                              </span>
                              <span className="max-w-[130px] truncate">{srv.name}</span>
                              <span dir="ltr" className="font-mono text-[9px] opacity-70">
                                {settings.privacyMode ? '•••.•••' : srv.host}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Step 2: Destination Location */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-slate-300">
                      {v5.exportDestLabel}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        dir="ltr"
                        title={exportDestPath}
                        className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2 font-mono text-[11px] text-slate-300"
                      >
                        {exportDestPath ||
                          v5.exportDestPlaceholder}
                      </div>
                      <button
                        type="button"
                        onClick={handlePickExportPath}
                        disabled={backupBusy !== null}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        {v5.browseBtn}
                      </button>
                    </div>
                  </div>

                  {/* Step 3: Strong Password + Live Strength & Note */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="relative">
                        <input
                          type={showExportPw ? 'text' : 'password'}
                          value={exportPw}
                          onChange={(e) => setExportPw(e.target.value)}
                          placeholder={ts.exportPasswordLabel}
                          disabled={backupBusy !== null}
                          className="w-full rounded-lg border border-white/10 bg-slate-950/80 py-2 ps-3 pe-9 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/50 disabled:opacity-50"
                        />
                        <button
                          type="button"
                          onClick={() => setShowExportPw((v) => !v)}
                          className="absolute end-2.5 top-2 cursor-pointer text-slate-400 hover:text-white"
                        >
                          {showExportPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <input
                        type={showExportPw ? 'text' : 'password'}
                        value={exportPwConfirm}
                        onChange={(e) => setExportPwConfirm(e.target.value)}
                        placeholder={ts.exportPasswordConfirmLabel}
                        disabled={backupBusy !== null}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleExportInventory();
                        }}
                        className="w-full rounded-lg border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/50 disabled:opacity-50"
                      />
                    </div>

                    {/* Strength Meter & Checklist */}
                    <div className="space-y-1.5 rounded-lg border border-white/10 bg-slate-950/50 p-2.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">
                          {v5.pwStrengthLabel}
                        </span>
                        <span
                          className={`font-semibold ${
                            pwIsStrong
                              ? 'text-emerald-400'
                              : pwScore >= 3
                                ? 'text-amber-300'
                                : 'text-rose-400'
                          }`}
                        >
                          {exportPw.length === 0 ? v5.pwNotSet : pwIsStrong ? v5.pwStrong : pwScore >= 3 ? v5.pwMedium : v5.pwWeak}
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1">
                        {[1, 2, 3, 4, 5].map((lvl) => (
                          <div
                            key={lvl}
                            className={`h-1 rounded-full transition ${
                              pwScore >= lvl
                                ? pwIsStrong
                                  ? 'bg-emerald-400'
                                  : pwScore >= 3
                                    ? 'bg-amber-400'
                                    : 'bg-rose-400'
                                : 'bg-white/10'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px]">
                        {[
                          { ok: pwChecks.len, label: v5.pwRuleLen },
                          { ok: pwChecks.upper, label: v5.pwRuleUpper },
                          { ok: pwChecks.lower, label: v5.pwRuleLower },
                          { ok: pwChecks.digit, label: v5.pwRuleDigit },
                          { ok: pwChecks.symbol, label: v5.pwRuleSymbol },
                        ].map((rule) => (
                          <span
                            key={rule.label}
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${
                              rule.ok
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-white/5 text-slate-400'
                            }`}
                          >
                            {rule.ok && <Check className="h-2.5 w-2.5" />}
                            {rule.label}
                          </span>
                        ))}
                      </div>
                      <p className="text-[10px] leading-relaxed text-slate-400">
                        {v5.pwSecurityHint}
                      </p>
                    </div>
                  </div>

                  {/* Step 4 (Optional): 3-Factor Post-Quantum ML-KEM-1024 Lock */}
                  <div className="space-y-2.5 rounded-xl border border-violet-400/30 bg-gradient-to-br from-violet-950/35 via-slate-950/65 to-cyan-950/25 p-3">
                    <label className="flex cursor-pointer items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-violet-100">
                          <QuantumIcon className="h-4 w-4 shrink-0" active={true} />
                          <span>{pqT.vault3FactorToggle}</span>
                          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-200">
                            {pqT.vault3FactorRecommend}
                          </span>
                        </div>
                        <p className="mt-1 text-[10px] leading-relaxed text-slate-300">{pqT.vault3FactorDesc}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={use3FactorPQ}
                        onChange={(e) => setUse3FactorPQ(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-violet-400"
                      />
                    </label>

                    {use3FactorPQ && (
                      <div className="space-y-2 border-t border-white/10 pt-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleGeneratePQKeyPair}
                            disabled={backupBusy !== null}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-violet-100 transition hover:bg-violet-500/30"
                          >
                            <QuantumIcon className="h-3.5 w-3.5" active={true} />
                            {pqT.genKeypairBtn}
                          </button>
                          <button
                            type="button"
                            onClick={handlePickPubKey}
                            disabled={backupBusy !== null}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                          >
                            <FolderOpen className="h-3.5 w-3.5" />
                            {pqT.pickPubKeyBtn}
                          </button>
                        </div>
                        <div
                          dir="ltr"
                          title={exportPubKeyPath}
                          className="truncate rounded-lg border border-white/10 bg-slate-950/80 px-3 py-1.5 font-mono text-[10px] text-violet-200"
                        >
                          {exportPubKeyPath || pqT.noPubKeySelected}
                        </div>
                        {generatedKeyInfo && (
                          <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[10px] text-emerald-200">
                            FP: {generatedKeyInfo.fp} · .zdkey → {generatedKeyInfo.priv}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportInventory}
                    disabled={backupBusy !== null || selectedExportIds.length === 0 || !pwIsStrong || !pwMatches || (use3FactorPQ && !exportPubKeyPath.trim())}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <QuantumIcon className="h-4 w-4" active={true} />
                    {backupBusy === 'export'
                      ? '…'
                      : isRtl
                        ? `خروجی رمزنگاری‌شده (${selectedExportIds.length} سرور)`
                        : `Export Encrypted Vault (${selectedExportIds.length})`}
                  </button>
                </div>

                {/* EXCLUSIVE ENCRYPTED IMPORT (.zdvault) */}
                <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <QuantumIcon className="h-4 w-4 shrink-0" active={true} />
                      <span>{ts.importTitle}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{ts.importDesc}</div>
                  </div>

                  {/* Step 1: Pick Vault File */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePickImportFile}
                      disabled={backupBusy !== null}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      {v5.selectVaultFileBtn}
                    </button>
                    <div
                      dir="ltr"
                      title={importFilePath}
                      className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2 font-mono text-[11px] text-slate-300"
                    >
                      {importFilePath ||
                        v5.noVaultFileSelected}
                    </div>
                  </div>

                  {importVaultInfo && importVaultInfo.valid && (
                    <div className={importVaultInfo.requiresPQKey
                      ? "space-y-2 rounded-xl border border-violet-400/35 bg-violet-950/35 p-3"
                      : "rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-300"}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-100">
                        <QuantumIcon className="h-3.5 w-3.5 shrink-0" active={importVaultInfo.formatVersion >= 3} />
                        <span>
                          {importVaultInfo.postQuantumMode === "pq-hybrid-mlkem1024"
                            ? pqT.detectedV3Hybrid
                            : importVaultInfo.postQuantumMode === "pq-cnsa2-password"
                              ? pqT.detectedV3Password
                              : importVaultInfo.formatVersion === 2
                                ? pqT.detectedLegacyV2
                                : pqT.detectedLegacyV1}
                        </span>
                      </div>
                      {importVaultInfo.requiresPQKey && (
                        <>
                          <p className="text-[10px] leading-relaxed text-violet-200/85">{pqT.recoveryKeyRequiredHint}</p>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handlePickPrivKey}
                              disabled={backupBusy !== null}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/20 px-3 py-1.5 text-[11px] font-semibold text-violet-100 transition hover:bg-violet-500/30"
                            >
                              <FolderOpen className="h-3.5 w-3.5" />
                              {pqT.pickPrivKeyBtn}
                            </button>
                            <div
                              dir="ltr"
                              title={importPrivKeyPath}
                              className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-slate-950/80 px-3 py-1.5 font-mono text-[10px] text-violet-200"
                            >
                              {importPrivKeyPath || pqT.noPrivKeySelected}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Step 2: Password + Import Action */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[200px] flex-1">
                      <input
                        type={showImportPw ? 'text' : 'password'}
                        value={importPw}
                        onChange={(e) => setImportPw(e.target.value)}
                        placeholder={ts.importPasswordLabel}
                        disabled={backupBusy !== null}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleImportInventory();
                        }}
                        className="w-full rounded-lg border border-white/10 bg-slate-950/80 py-2 ps-3 pe-9 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/50 disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowImportPw((v) => !v)}
                        className="absolute end-2.5 top-2 cursor-pointer text-slate-400 hover:text-white"
                      >
                        {showImportPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleImportInventory}
                      disabled={backupBusy !== null || !importFilePath.trim() || !importPw.trim() || (!!importVaultInfo?.requiresPQKey && !importPrivKeyPath.trim())}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <FileKey2 className="h-3.5 w-3.5" />
                      {backupBusy === 'import'
                        ? '…'
                        : v5.decryptImportBtn}
                    </button>
                  </div>
                </div>

                {backupFeedback && backupFeedbackScope === 'import' && (
                  <div
                    className={`flex items-start justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed ${
                      backupFeedback.type === 'success'
                        ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                        : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    <span className="min-w-0 flex-1 break-words">{backupFeedback.text}</span>
                    <button
                      type="button"
                      onClick={() => setBackupFeedback(null)}
                      className="shrink-0 rounded-md p-0.5 opacity-70 transition hover:bg-white/10 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Security note */}
                <div className="flex items-start gap-2 rounded-xl border border-violet-400/25 bg-gradient-to-r from-violet-500/10 via-slate-900/40 to-emerald-500/10 p-3 text-[11px] text-violet-100">
                  <QuantumIcon className="mt-0.5 h-4 w-4 shrink-0" active={true} />
                  <span>{pqT.vaultBannerV3}</span>
                </div>
              </>
            )}

            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <div className="space-y-3.5">
                <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)]" />
                      <span className="text-base font-extrabold tracking-tight text-white">ZentraDeck</span>
                    </div>
                    <span dir="ltr" className="rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                      {appVersion}
                    </span>
                  </div>

                  <p className="leading-relaxed text-slate-300">{ts.aboutSummary}</p>

                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/50 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <User className="h-3.5 w-3.5 text-cyan-400" />
                        {ts.aboutCreatorLabel}
                      </span>
                      <span className="font-semibold text-white">{ts.aboutCreatorValue}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/50 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                        {ts.aboutStackLabel}
                      </span>
                      <span className="font-medium text-cyan-200">{ts.aboutStackValue}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-950/50 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                        {ts.aboutPrivacyLabel}
                      </span>
                      <span className="font-medium text-emerald-300">{ts.aboutPrivacyValue}</span>
                    </div>
                  </div>
                </div>

                {/* GitHub Star Highlight Box */}
                <div className="space-y-2.5 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] p-3.5">
                  <p className="text-[11px] leading-relaxed text-amber-100/90">{ts.aboutStarNote}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => BrowserOpenURL('https://github.com/CyberRhythm/ZentraDeck')}
                      className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2.5 font-bold text-amber-100 transition hover:bg-amber-500/30 hover:text-white"
                    >
                      <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                      {ts.starOnGithub}
                    </button>
                    <button
                      type="button"
                      onClick={() => BrowserOpenURL('https://github.com/CyberRhythm/ZentraDeck/issues')}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                    >
                      <Bug className="h-4 w-4 text-slate-300" />
                      {ts.reportIssue}
                    </button>
                  </div>
                </div>

                {/* Optional Privacy-First Update Checker */}
                <div className="space-y-2.5 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.04] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <ShieldCheck className="h-4 w-4 text-cyan-400" />
                      <span>{v9.updateSectionTitle}</span>
                    </div>
                    <button
                      type="button"
                      disabled={checkingUpdate}
                      onClick={async () => {
                        setCheckingUpdate(true);
                        try {
                          const res = await CheckForUpdates();
                          setUpdateResult(res);
                        } catch {
                          setUpdateResult(
                            main.UpdateCheckResult.createFrom({
                              checked: true,
                              currentVersion: appVersion,
                              error: 'network_error',
                            })
                          );
                        } finally {
                          setCheckingUpdate(false);
                        }
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 hover:text-white disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
                      <span>{checkingUpdate ? v9.updateChecking : v9.updateCheckBtn}</span>
                    </button>
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-400">
                    {v9.updatePrivacyNote}
                  </p>

                  {updateResult && updateResult.checked && (
                    <div className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-[11px]">
                      {updateResult.error ? (
                        <span className="text-amber-300">{v9.updateCheckFailed}</span>
                      ) : updateResult.hasUpdate ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-300">
                            {v9.updateAvailable.replace('{v}', 'v' + updateResult.latestVersion)}
                          </span>
                          <button
                            type="button"
                            onClick={() => BrowserOpenURL(updateResult.releaseUrl || 'https://github.com/CyberRhythm/ZentraDeck/releases')}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/35"
                          >
                            <span>{v9.updateDownloadBtn}</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="font-medium text-emerald-300">
                          {v9.updateUpToDate.replace('{v}', appVersion)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSupport();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-2.5 font-semibold text-rose-200 transition hover:bg-rose-500/25 hover:text-white"
                >
                  <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
                  {ts.openSupport}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}