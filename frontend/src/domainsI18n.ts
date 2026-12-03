export interface DomainsStrings {
  tabLabel: string;
  title: string;
  subtitle: string;
  addDomain: string;
  refresh: string;
  nginxStatus: string;
  certbotStatus: string;
  timerActive: string;
  timerInactive: string;
  installed: string;
  notInstalled: string;
  running: string;
  stopped: string;
  installStackTitle: string;
  installStackDesc: string;
  installStackBtn: string;
  installingStack: string;
  totalDomains: string;
  sslActive: string;
  expiringSoon: string;
  autoRenewOn: string;
  noDomains: string;
  daysLeft: string;
  expired: string;
  noSsl: string;
  autoRenewLabel: string;
  issueSsl: string;
  renewSsl: string;
  deleteSite: string;
  enabled: string;
  disabled: string;
  proxyTarget: string;
  // Create Modal
  createTitle: string;
  domainLabel: string;
  domainPlaceholder: string;
  portLabel: string;
  pickContainer: string;
  websocketLabel: string;
  forceHttpsLabel: string;
  commandPreview: string;
  saveProxy: string;
  saving: string;
  // SSL Modal
  sslModalTitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  forceRenewLabel: string;
  runCertbot: string;
  issuing: string;
  // Delete Modal
  deleteTitle: string;
  deleteDesc: string;
  confirm: string;
  cancel: string;
  attachDomainBtn: string;
  copied: string;
  toastProxySaved: string;
  toastSiteEnabled: string;
  toastSiteDisabled: string;
  toastSiteDeleted: string;
  toastSslReady: string;
  toastAutoRenewOn: string;
  toastAutoRenewOff: string;
  toastStackInstalled: string;
}

const EN: DomainsStrings = {
  tabLabel: 'Domains & SSL',
  title: 'Domains, Nginx Proxy & SSL',
  subtitle: 'Manage reverse proxies with safe nginx -t validation, track SSL expiration countdowns, and toggle per-domain auto-renewal.',
  addDomain: 'Add Domain Proxy',
  refresh: 'Refresh',
  nginxStatus: 'Nginx',
  certbotStatus: 'Certbot',
  timerActive: 'Auto-Renew Timer ON',
  timerInactive: 'Auto-Renew Timer OFF',
  installed: 'Installed',
  notInstalled: 'Not installed',
  running: 'Running',
  stopped: 'Stopped',
  installStackTitle: 'Nginx / Certbot is not installed on this server',
  installStackDesc: 'Install Nginx and Certbot automatically so you can route domains to your apps and issue free Let’s Encrypt SSL certificates.',
  installStackBtn: '1-Click Install Nginx + Certbot',
  installingStack: 'Installing Nginx & Certbot...',
  totalDomains: 'Domains',
  sslActive: 'SSL Active',
  expiringSoon: 'Expiring (<30d)',
  autoRenewOn: 'Auto-Renew ON',
  noDomains: 'No Nginx domains configured yet. Click "Add Domain Proxy" to connect a domain to any local port or Docker container.',
  daysLeft: 'days left',
  expired: 'Expired',
  noSsl: 'HTTP Only',
  autoRenewLabel: 'Auto-Renew',
  issueSsl: 'Issue SSL',
  renewSsl: 'Renew SSL',
  deleteSite: 'Delete',
  enabled: 'Enabled',
  disabled: 'Disabled',
  proxyTarget: 'Target',
  createTitle: 'Add Nginx Reverse Proxy',
  domainLabel: 'Domain Name',
  domainPlaceholder: 'app.example.com',
  portLabel: 'Local Upstream Port',
  pickContainer: 'Quick-fill from Docker container',
  websocketLabel: 'Enable WebSocket support (Upgrade / Connection)',
  forceHttpsLabel: 'Force HTTPS redirect once SSL is issued',
  commandPreview: 'Command Preview',
  saveProxy: 'Test (nginx -t) & Apply',
  saving: 'Applying...',
  sslModalTitle: 'Issue / Renew Let’s Encrypt SSL',
  emailLabel: 'Email for expiry notices (optional)',
  emailPlaceholder: 'admin@example.com',
  forceRenewLabel: 'Force renewal (--force-renewal)',
  runCertbot: 'Run Certbot',
  issuing: 'Running Certbot...',
  deleteTitle: 'Delete Domain Config',
  deleteDesc: 'Removes this Nginx site configuration and reloads Nginx after running nginx -t.',
  confirm: 'Confirm',
  cancel: 'Cancel',
  attachDomainBtn: 'Domain',
  copied: 'Copied',
  toastProxySaved: 'Proxy saved for "{domain}".',
  toastSiteEnabled: 'Domain "{domain}" enabled.',
  toastSiteDisabled: 'Domain "{domain}" disabled.',
  toastSiteDeleted: 'Domain "{domain}" deleted.',
  toastSslReady: 'SSL certificate ready for "{domain}".',
  toastAutoRenewOn: 'Auto-renew enabled for "{domain}".',
  toastAutoRenewOff: 'Auto-renew disabled for "{domain}".',
  toastStackInstalled: 'Nginx & Certbot installed.',
};

const FA: DomainsStrings = {
  tabLabel: 'دامنه‌ها و SSL',
  title: 'مدیریت دامنه‌ها، Nginx و گواهی SSL',
  subtitle: 'ساخت Reverse Proxy امن با تست خودکار nginx -t، مشاهده روزهای باقی‌مانده SSL و کنترل یک‌کلیکی تمدید خودکار هر دامنه.',
  addDomain: 'افزودن دامنه جدید',
  refresh: 'بروزرسانی',
  nginxStatus: 'Nginx',
  certbotStatus: 'Certbot',
  timerActive: 'تایمر تمدید خودکار روشن',
  timerInactive: 'تایمر تمدید خودکار خاموش',
  installed: 'نصب‌شده',
  notInstalled: 'نصب نیست',
  running: 'فعال',
  stopped: 'متوقف',
  installStackTitle: 'سرویس Nginx یا Certbot روی این سرور نصب نیست',
  installStackDesc: 'می‌توانید Nginx و Certbot را با یک کلیک نصب کنید تا دامنه‌ها را به پورت سرویس‌ها و کانتینرها متصل کرده و گواهی SSL رایگان بگیرید.',
  installStackBtn: 'نصب یک‌کلیکی Nginx + Certbot',
  installingStack: 'در حال نصب Nginx و Certbot...',
  totalDomains: 'کل دامنه‌ها',
  sslActive: 'SSL فعال',
  expiringSoon: 'نزدیک انقضا (<۳۰ روز)',
  autoRenewOn: 'تمدید خودکار روشن',
  noDomains: 'هنوز هیچ دامنه‌ای در Nginx ثبت نشده است. برای اتصال دامنه به پورت سرویس یا کانتینر داکر روی «افزودن دامنه جدید» کلیک کنید.',
  daysLeft: 'روز باقی‌مانده',
  expired: 'منقضی‌شده',
  noSsl: 'بدون SSL (HTTP)',
  autoRenewLabel: 'تمدید خودکار',
  issueSsl: 'دریافت SSL',
  renewSsl: 'تمدید فوری',
  deleteSite: 'حذف',
  enabled: 'فعال',
  disabled: 'غیرفعال',
  proxyTarget: 'مقصد',
  createTitle: 'ساخت Reverse Proxy جدید در Nginx',
  domainLabel: 'نام دامنه',
  domainPlaceholder: 'app.example.com',
  portLabel: 'پورت سرویس روی سرور',
  pickContainer: 'انتخاب سریع از کانتینرهای داکر',
  websocketLabel: 'فعال‌سازی پشتیبانی WebSocket (Upgrade / Connection)',
  forceHttpsLabel: 'انتقال اجباری به HTTPS پس از صدور SSL',
  commandPreview: 'دستور اجراشونده روی سرور',
  saveProxy: 'تست (nginx -t) و اعمال',
  saving: 'در حال اعمال...',
  sslModalTitle: 'دریافت / تمدید گواهی SSL رایگان',
  emailLabel: 'ایمیل اطلاع‌رسانی انقضا (اختیاری)',
  emailPlaceholder: 'admin@example.com',
  forceRenewLabel: 'تمدید اجباری (--force-renewal)',
  runCertbot: 'اجرای Certbot',
  issuing: 'در حال اجرای Certbot...',
  deleteTitle: 'حذف کانفیگ دامنه',
  deleteDesc: 'فایل کانفیگ این دامنه از Nginx حذف شده و پس از تست nginx -t سرویس ری‌لود می‌شود.',
  confirm: 'تأیید',
  cancel: 'انصراف',
  attachDomainBtn: 'اتصال دامنه',
  copied: 'کپی شد',
  toastProxySaved: 'پراکسی دامنه «{domain}» ثبت و اعمال شد.',
  toastSiteEnabled: 'دامنه «{domain}» فعال شد.',
  toastSiteDisabled: 'دامنه «{domain}» غیرفعال شد.',
  toastSiteDeleted: 'کانفیگ دامنه «{domain}» حذف شد.',
  toastSslReady: 'گواهی SSL برای «{domain}» آماده شد.',
  toastAutoRenewOn: 'تمدید خودکار «{domain}» روشن شد.',
  toastAutoRenewOff: 'تمدید خودکار «{domain}» خاموش شد.',
  toastStackInstalled: 'Nginx و Certbot نصب شدند.',
};

const ZH: DomainsStrings = {
  ...EN,
  tabLabel: '域名与 SSL',
  title: '域名、Nginx 反向代理与 SSL',
  addDomain: '添加域名代理',
  refresh: '刷新',
  totalDomains: '域名总数',
  sslActive: 'SSL 有效',
  expiringSoon: '即将过期 (<30天)',
  autoRenewOn: '自动续期开启',
  daysLeft: '天剩余',
  expired: '已过期',
  noSsl: '仅 HTTP',
  autoRenewLabel: '自动续期',
  issueSsl: '申请 SSL',
  renewSsl: '立即续期',
  deleteSite: '删除',
  attachDomainBtn: '绑定域名',
  cancel: '取消',
  confirm: '确认',
  toastProxySaved: '已保存域名「{domain}」的代理配置。',
  toastSiteEnabled: '已启用域名「{domain}」。',
  toastSiteDisabled: '已停用域名「{domain}」。',
  toastSiteDeleted: '已删除域名「{domain}」。',
  toastSslReady: '域名「{domain}」的 SSL 证书已就绪。',
  toastAutoRenewOn: '已开启「{domain}」自动续期。',
  toastAutoRenewOff: '已关闭「{domain}」自动续期。',
  toastStackInstalled: 'Nginx 与 Certbot 安装完成。',
};

const PT: DomainsStrings = { ...EN, tabLabel: 'Domínios & SSL', addDomain: 'Adicionar Domínio', refresh: 'Atualizar', daysLeft: 'dias restantes', issueSsl: 'Emitir SSL', renewSsl: 'Renovar SSL', attachDomainBtn: 'Domínio', cancel: 'Cancelar', confirm: 'Confirmar', toastProxySaved: 'Proxy salvo para "{domain}".', toastSiteEnabled: 'Domínio "{domain}" ativado.', toastSiteDisabled: 'Domínio "{domain}" desativado.', toastSiteDeleted: 'Domínio "{domain}" removido.', toastSslReady: 'SSL pronto para "{domain}".', toastAutoRenewOn: 'Renovação automática ativada para "{domain}".', toastAutoRenewOff: 'Renovação automática desativada para "{domain}".', toastStackInstalled: 'Nginx e Certbot instalados.' };
const ES: DomainsStrings = { ...EN, tabLabel: 'Dominios y SSL', addDomain: 'Agregar Dominio', refresh: 'Actualizar', daysLeft: 'días restantes', issueSsl: 'Emitir SSL', renewSsl: 'Renovar SSL', attachDomainBtn: 'Dominio', cancel: 'Cancelar', confirm: 'Confirmar', toastProxySaved: 'Proxy guardado para "{domain}".', toastSiteEnabled: 'Dominio "{domain}" activado.', toastSiteDisabled: 'Dominio "{domain}" desactivado.', toastSiteDeleted: 'Dominio "{domain}" eliminado.', toastSslReady: 'SSL listo para "{domain}".', toastAutoRenewOn: 'Renovación automática activada para "{domain}".', toastAutoRenewOff: 'Renovación automática desactivada para "{domain}".', toastStackInstalled: 'Nginx y Certbot instalados.' };
const DE: DomainsStrings = { ...EN, tabLabel: 'Domains & SSL', addDomain: 'Domain hinzufügen', refresh: 'Aktualisieren', daysLeft: 'Tage übrig', issueSsl: 'SSL ausstellen', renewSsl: 'SSL erneuern', attachDomainBtn: 'Domain', cancel: 'Abbrechen', confirm: 'Bestätigen', toastProxySaved: 'Proxy für "{domain}" gespeichert.', toastSiteEnabled: 'Domain "{domain}" aktiviert.', toastSiteDisabled: 'Domain "{domain}" deaktiviert.', toastSiteDeleted: 'Domain "{domain}" gelöscht.', toastSslReady: 'SSL-Zertifikat für "{domain}" bereit.', toastAutoRenewOn: 'Auto-Verlängerung für "{domain}" aktiviert.', toastAutoRenewOff: 'Auto-Verlängerung für "{domain}" deaktiviert.', toastStackInstalled: 'Nginx & Certbot installiert.' };
const FR: DomainsStrings = { ...EN, tabLabel: 'Domaines & SSL', addDomain: 'Ajouter un domaine', refresh: 'Actualiser', daysLeft: 'jours restants', issueSsl: 'Émettre SSL', renewSsl: 'Renouveler SSL', attachDomainBtn: 'Domaine', cancel: 'Annuler', confirm: 'Confirmer', toastProxySaved: 'Proxy enregistré pour « {domain} ».', toastSiteEnabled: 'Domaine « {domain} » activé.', toastSiteDisabled: 'Domaine « {domain} » désactivé.', toastSiteDeleted: 'Domaine « {domain} » supprimé.', toastSslReady: 'Certificat SSL prêt pour « {domain} ».', toastAutoRenewOn: 'Renouvellement auto activé pour « {domain} ».', toastAutoRenewOff: 'Renouvellement auto désactivé pour « {domain} ».', toastStackInstalled: 'Nginx et Certbot installés.' };
const JA: DomainsStrings = { ...EN, tabLabel: 'ドメイン & SSL', addDomain: 'ドメイン追加', refresh: '更新', daysLeft: '日残り', issueSsl: 'SSL発行', renewSsl: 'SSL更新', attachDomainBtn: 'ドメイン', cancel: 'キャンセル', confirm: '確認', toastProxySaved: '「{domain}」のプロキシを保存しました。', toastSiteEnabled: '「{domain}」を有効にしました。', toastSiteDisabled: '「{domain}」を無効にしました。', toastSiteDeleted: '「{domain}」を削除しました。', toastSslReady: '「{domain}」のSSL証明書が準備完了しました。', toastAutoRenewOn: '「{domain}」の自動更新をオンにしました。', toastAutoRenewOff: '「{domain}」の自動更新をオフにしました。', toastStackInstalled: 'NginxとCertbotをインストールしました。' };
const RU: DomainsStrings = { ...EN, tabLabel: 'Домены и SSL', addDomain: 'Добавить домен', refresh: 'Обновить', daysLeft: 'дн. осталось', issueSsl: 'Выпустить SSL', renewSsl: 'Продлить SSL', attachDomainBtn: 'Домен', cancel: 'Отмена', confirm: 'Подтвердить', toastProxySaved: 'Прокси для «{domain}» сохранён.', toastSiteEnabled: 'Домен «{domain}» включён.', toastSiteDisabled: 'Домен «{domain}» отключён.', toastSiteDeleted: 'Домен «{domain}» удалён.', toastSslReady: 'SSL-сертификат для «{domain}» готов.', toastAutoRenewOn: 'Автопродление для «{domain}» включено.', toastAutoRenewOff: 'Автопродление для «{domain}» отключено.', toastStackInstalled: 'Nginx и Certbot установлены.' };
const KO: DomainsStrings = { ...EN, tabLabel: '도메인 & SSL', addDomain: '도메인 추가', refresh: '새로고침', daysLeft: '일 남음', issueSsl: 'SSL 발급', renewSsl: 'SSL 갱신', attachDomainBtn: '도메인', cancel: '취소', confirm: '확인', toastProxySaved: '"{domain}" 프록시가 저장되었습니다.', toastSiteEnabled: '"{domain}" 도메인이 활성화되었습니다.', toastSiteDisabled: '"{domain}" 도메인이 비활성화되었습니다.', toastSiteDeleted: '"{domain}" 도메인이 삭제되었습니다.', toastSslReady: '"{domain}" SSL 인증서가 준비되었습니다.', toastAutoRenewOn: '"{domain}" 자동 갱신이 켜졌습니다.', toastAutoRenewOff: '"{domain}" 자동 갱신이 꺼졌습니다.', toastStackInstalled: 'Nginx와 Certbot이 설치되었습니다.' };
const ID: DomainsStrings = { ...EN, tabLabel: 'Domain & SSL', addDomain: 'Tambah Domain', refresh: 'Muat Ulang', daysLeft: 'hari tersisa', issueSsl: 'Terbitkan SSL', renewSsl: 'Perbarui SSL', attachDomainBtn: 'Domain', cancel: 'Batal', confirm: 'Konfirmasi', toastProxySaved: 'Proxy untuk "{domain}" disimpan.', toastSiteEnabled: 'Domain "{domain}" diaktifkan.', toastSiteDisabled: 'Domain "{domain}" dinonaktifkan.', toastSiteDeleted: 'Domain "{domain}" dihapus.', toastSslReady: 'Sertifikat SSL siap untuk "{domain}".', toastAutoRenewOn: 'Perpanjangan otomatis aktif untuk "{domain}".', toastAutoRenewOff: 'Perpanjangan otomatis nonaktif untuk "{domain}".', toastStackInstalled: 'Nginx & Certbot terpasang.' };

const DOMAINS_I18N: Record<string, DomainsStrings> = {
  en: EN,
  fa: FA,
  zh: ZH,
  pt: PT,
  es: ES,
  de: DE,
  fr: FR,
  ja: JA,
  ru: RU,
  ko: KO,
  id: ID,
};

export function getDomainsStrings(lang: string): DomainsStrings {
  return DOMAINS_I18N[lang] || EN;
}