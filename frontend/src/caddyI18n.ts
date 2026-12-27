import { LanguageCode } from './i18n';

export interface CaddyStrings {
  panelTitle: string;
  panelSubtitle: string;
  createCaddyTitle: string;
  saveCaddyProxy: string;
  caddyStatus: string;
  proxyEngineLabel: string;
  engineNginx: string;
  engineCaddy: string;
  caddyAutoHttpsNote: string;
  caddyBadge: string;
  nginxBadge: string;
  autoHttpsBadge: string;
  installCaddyBtn: string;
  installingCaddy: string;
  installStackTitleAny: string;
  installStackDescAny: string;
  toastCaddyInstalled: string;
  toastCaddySaved: string;
  toastCaddyDeleted: string;
  notInstalledTag: string;
}

const EN: CaddyStrings = {
  panelTitle: 'Domains, Reverse Proxy & SSL',
  panelSubtitle: 'Manage Nginx & Caddy reverse proxies with safe config validation, track SSL expiration countdowns, and toggle auto-renewal.',
  createCaddyTitle: 'Add Caddy Reverse Proxy',
  saveCaddyProxy: 'Validate (caddy) & Apply',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Reverse Proxy Engine',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (Auto-HTTPS)',
  caddyAutoHttpsNote: 'Caddy automatically issues and renews HTTPS certificates and handles WebSockets natively — no Certbot needed.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: '1-Click Install Caddy',
  installingCaddy: 'Installing Caddy...',
  installStackTitleAny: 'No reverse proxy installed (Nginx or Caddy)',
  installStackDescAny: 'Install Nginx + Certbot or Caddy (automatic HTTPS) with one click to route domains to your local ports or Docker containers.',
  toastCaddyInstalled: 'Caddy installed and running!',
  toastCaddySaved: 'Caddy reverse proxy saved for {domain}',
  toastCaddyDeleted: 'Caddy site {domain} removed',
  notInstalledTag: 'not installed',
};

const FA: CaddyStrings = {
  panelTitle: 'دامنه‌ها، ریورس پروکسی و SSL',
  panelSubtitle: 'مدیریت ریورس پروکسی Nginx و Caddy با اعتبارسنجی امن، شمارش معکوس انقضای SSL و تمدید خودکار.',
  createCaddyTitle: 'افزودن ریورس پروکسی Caddy',
  saveCaddyProxy: 'اعتبارسنجی (caddy) و اعمال',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'موتور ریورس پروکسی',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (HTTPS خودکار)',
  caddyAutoHttpsNote: 'سرویس Caddy به‌صورت خودکار گواهی HTTPS صادر و تمدید می‌کند و از WebSocket پشتیبانی بومی دارد — بدون نیاز به Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'HTTPS خودکار',
  installCaddyBtn: 'نصب ۱-کلیکی Caddy',
  installingCaddy: 'در حال نصب Caddy...',
  installStackTitleAny: 'هیچ ریورس پروکسی (Nginx یا Caddy) نصب نیست',
  installStackDescAny: 'با یک کلیک Nginx + Certbot یا Caddy (با HTTPS خودکار) را نصب کنید تا دامنه‌ها را به پورت‌ها و کانتینرها متصل کنید.',
  toastCaddyInstalled: 'Caddy با موفقیت نصب و اجرا شد!',
  toastCaddySaved: 'پروکسی Caddy برای {domain} ذخیره شد',
  toastCaddyDeleted: 'سایت Caddy برای {domain} حذف شد',
  notInstalledTag: 'نصب نیست',
};

const ZH: CaddyStrings = {
  panelTitle: '域名、反向代理与 SSL',
  panelSubtitle: '安全管理 Nginx 与 Caddy 反向代理，自动校验配置、监控 SSL 过期倒计时并控制自动续期。',
  createCaddyTitle: '添加 Caddy 反向代理',
  saveCaddyProxy: '校验 (caddy) 并应用',
  caddyStatus: 'Caddy',
  proxyEngineLabel: '反向代理引擎',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy（自动 HTTPS）',
  caddyAutoHttpsNote: 'Caddy 会自动签发和续期 HTTPS 证书并原生支持 WebSocket，无需 Certbot。',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: '自动 HTTPS',
  installCaddyBtn: '一键安装 Caddy',
  installingCaddy: '正在安装 Caddy...',
  installStackTitleAny: '未安装反向代理（Nginx 或 Caddy）',
  installStackDescAny: '一键安装 Nginx + Certbot 或 Caddy（自动 HTTPS），即可将域名路由到本地端口或 Docker 容器。',
  toastCaddyInstalled: 'Caddy 已安装并运行！',
  toastCaddySaved: '已为 {domain} 保存 Caddy 反向代理',
  toastCaddyDeleted: '已移除 Caddy 站点 {domain}',
  notInstalledTag: '未安装',
};

const PT: CaddyStrings = {
  panelTitle: 'Domínios, Proxy Reverso e SSL',
  panelSubtitle: 'Gerencie proxies reversos Nginx e Caddy com validação segura, contagem regressiva de SSL e renovação automática.',
  createCaddyTitle: 'Adicionar Proxy Reverso Caddy',
  saveCaddyProxy: 'Validar (caddy) e Aplicar',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Motor de Proxy Reverso',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (HTTPS Automático)',
  caddyAutoHttpsNote: 'O Caddy emite e renova certificados HTTPS automaticamente e suporta WebSockets nativamente — sem Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: 'Instalar Caddy (1 Clique)',
  installingCaddy: 'Instalando Caddy...',
  installStackTitleAny: 'Nenhum proxy reverso instalado (Nginx ou Caddy)',
  installStackDescAny: 'Instale Nginx + Certbot ou Caddy (HTTPS automático) com um clique para rotear domínios às suas portas ou containers.',
  toastCaddyInstalled: 'Caddy instalado e em execução!',
  toastCaddySaved: 'Proxy Caddy salvo para {domain}',
  toastCaddyDeleted: 'Site Caddy {domain} removido',
  notInstalledTag: 'não instalado',
};

const ES: CaddyStrings = {
  panelTitle: 'Dominios, Proxy Inverso y SSL',
  panelSubtitle: 'Gestiona proxies inversos Nginx y Caddy con validación segura, vencimiento de SSL y renovación automática.',
  createCaddyTitle: 'Agregar Proxy Inverso Caddy',
  saveCaddyProxy: 'Validar (caddy) y Aplicar',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Motor de Proxy Inverso',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (HTTPS Automático)',
  caddyAutoHttpsNote: 'Caddy emite y renueva certificados HTTPS automáticamente y soporta WebSockets de forma nativa, sin Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: 'Instalar Caddy en 1 clic',
  installingCaddy: 'Instalando Caddy...',
  installStackTitleAny: 'No hay proxy inverso instalado (Nginx o Caddy)',
  installStackDescAny: 'Instala Nginx + Certbot o Caddy (HTTPS automático) con un clic para enrutar dominios a tus puertos o contenedores.',
  toastCaddyInstalled: '¡Caddy instalado y en ejecución!',
  toastCaddySaved: 'Proxy Caddy guardado para {domain}',
  toastCaddyDeleted: 'Sitio Caddy {domain} eliminado',
  notInstalledTag: 'no instalado',
};

const DE: CaddyStrings = {
  panelTitle: 'Domains, Reverse Proxy & SSL',
  panelSubtitle: 'Verwalte Nginx- und Caddy-Reverse-Proxys mit sicherer Konfigurationsprüfung, SSL-Countdown und automatischer Verlängerung.',
  createCaddyTitle: 'Caddy-Reverse-Proxy hinzufügen',
  saveCaddyProxy: 'Prüfen (caddy) & Anwenden',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Reverse-Proxy-Engine',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (Auto-HTTPS)',
  caddyAutoHttpsNote: 'Caddy stellt HTTPS-Zertifikate automatisch aus, verlängert sie und unterstützt WebSockets nativ — ohne Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: 'Caddy mit 1 Klick installieren',
  installingCaddy: 'Caddy wird installiert...',
  installStackTitleAny: 'Kein Reverse Proxy installiert (Nginx oder Caddy)',
  installStackDescAny: 'Installiere Nginx + Certbot oder Caddy (Auto-HTTPS) mit einem Klick, um Domains auf lokale Ports oder Container zu leiten.',
  toastCaddyInstalled: 'Caddy installiert und gestartet!',
  toastCaddySaved: 'Caddy-Proxy für {domain} gespeichert',
  toastCaddyDeleted: 'Caddy-Site {domain} entfernt',
  notInstalledTag: 'nicht installiert',
};

const FR: CaddyStrings = {
  panelTitle: 'Domaines, Reverse Proxy et SSL',
  panelSubtitle: 'Gérez vos reverse proxies Nginx et Caddy avec validation sécurisée, suivi SSL et renouvellement automatique.',
  createCaddyTitle: 'Ajouter un Reverse Proxy Caddy',
  saveCaddyProxy: 'Valider (caddy) et Appliquer',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Moteur de Reverse Proxy',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (HTTPS Automatique)',
  caddyAutoHttpsNote: 'Caddy génère et renouvelle automatiquement les certificats HTTPS et gère WebSocket nativement — sans Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: 'Installer Caddy en 1 clic',
  installingCaddy: 'Installation de Caddy...',
  installStackTitleAny: 'Aucun reverse proxy installé (Nginx ou Caddy)',
  installStackDescAny: 'Installez Nginx + Certbot ou Caddy (HTTPS automatique) en un clic pour router vos domaines vers vos ports ou conteneurs.',
  toastCaddyInstalled: 'Caddy installé et actif !',
  toastCaddySaved: 'Proxy Caddy enregistré pour {domain}',
  toastCaddyDeleted: 'Site Caddy {domain} supprimé',
  notInstalledTag: 'non installé',
};

const JA: CaddyStrings = {
  panelTitle: 'ドメイン・リバースプロキシ・SSL',
  panelSubtitle: 'Nginx と Caddy のリバースプロキシを安全な設定検証付きで管理し、SSL 有効期限と自動更新を確認します。',
  createCaddyTitle: 'Caddy リバースプロキシを追加',
  saveCaddyProxy: '検証 (caddy) して適用',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'リバースプロキシエンジン',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy（自動 HTTPS）',
  caddyAutoHttpsNote: 'Caddy は HTTPS 証明書を自動発行・更新し、WebSocket にも標準対応します（Certbot 不要）。',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: '自動 HTTPS',
  installCaddyBtn: 'Caddy をワンクリック導入',
  installingCaddy: 'Caddy をインストール中...',
  installStackTitleAny: 'リバースプロキシ未インストール（Nginx / Caddy）',
  installStackDescAny: 'Nginx + Certbot または Caddy（自動 HTTPS）をワンクリックで導入し、ドメインをローカルポートやコンテナへ接続できます。',
  toastCaddyInstalled: 'Caddy をインストールして起動しました！',
  toastCaddySaved: '{domain} の Caddy プロキシを保存しました',
  toastCaddyDeleted: 'Caddy サイト {domain} を削除しました',
  notInstalledTag: '未導入',
};

const RU: CaddyStrings = {
  panelTitle: 'Домены, обратный прокси и SSL',
  panelSubtitle: 'Управляйте обратными прокси Nginx и Caddy с безопасной проверкой конфига, сроком действия SSL и автопродлением.',
  createCaddyTitle: 'Добавить обратный прокси Caddy',
  saveCaddyProxy: 'Проверить (caddy) и применить',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Движок обратного прокси',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (Авто-HTTPS)',
  caddyAutoHttpsNote: 'Caddy автоматически выпускает и продлевает HTTPS-сертификаты и поддерживает WebSocket из коробки — без Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Авто-HTTPS',
  installCaddyBtn: 'Установить Caddy в 1 клик',
  installingCaddy: 'Установка Caddy...',
  installStackTitleAny: 'Обратный прокси не установлен (Nginx или Caddy)',
  installStackDescAny: 'Установите Nginx + Certbot или Caddy (Авто-HTTPS) в один клик для маршрутизации доменов на локальные порты или контейнеры.',
  toastCaddyInstalled: 'Caddy установлен и запущен!',
  toastCaddySaved: 'Прокси Caddy сохранён для {domain}',
  toastCaddyDeleted: 'Сайт Caddy {domain} удалён',
  notInstalledTag: 'не установлен',
};

const KO: CaddyStrings = {
  panelTitle: '도메인, 리버스 프록시 및 SSL',
  panelSubtitle: '안전한 설정 검증으로 Nginx 및 Caddy 리버스 프록시를 관리하고 SSL 만료 및 자동 갱신을 추적합니다.',
  createCaddyTitle: 'Caddy 리버스 프록시 추가',
  saveCaddyProxy: '검증 (caddy) 및 적용',
  caddyStatus: 'Caddy',
  proxyEngineLabel: '리버스 프록시 엔진',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (자동 HTTPS)',
  caddyAutoHttpsNote: 'Caddy는 HTTPS 인증서를 자동 발급·갱신하며 WebSocket을 기본 지원합니다(Certbot 불필요).',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: '자동 HTTPS',
  installCaddyBtn: 'Caddy 원클릭 설치',
  installingCaddy: 'Caddy 설치 중...',
  installStackTitleAny: '리버스 프록시가 설치되지 않음 (Nginx 또는 Caddy)',
  installStackDescAny: 'Nginx + Certbot 또는 Caddy(자동 HTTPS)를 원클릭으로 설치해 도메인을 로컬 포트나 컨테이너에 연결하세요.',
  toastCaddyInstalled: 'Caddy가 설치되어 실행 중입니다!',
  toastCaddySaved: '{domain}의 Caddy 프록시가 저장되었습니다',
  toastCaddyDeleted: 'Caddy 사이트 {domain}이(가) 삭제되었습니다',
  notInstalledTag: '미설치',
};

const ID: CaddyStrings = {
  panelTitle: 'Domain, Reverse Proxy & SSL',
  panelSubtitle: 'Kelola reverse proxy Nginx & Caddy dengan validasi aman, pantau masa aktif SSL, dan atur pembaruan otomatis.',
  createCaddyTitle: 'Tambah Reverse Proxy Caddy',
  saveCaddyProxy: 'Validasi (caddy) & Terapkan',
  caddyStatus: 'Caddy',
  proxyEngineLabel: 'Mesin Reverse Proxy',
  engineNginx: 'Nginx + Certbot',
  engineCaddy: 'Caddy (Auto-HTTPS)',
  caddyAutoHttpsNote: 'Caddy menerbitkan dan memperbarui sertifikat HTTPS secara otomatis serta mendukung WebSocket secara bawaan — tanpa Certbot.',
  caddyBadge: 'Caddy',
  nginxBadge: 'Nginx',
  autoHttpsBadge: 'Auto-HTTPS',
  installCaddyBtn: 'Pasang Caddy 1-Klik',
  installingCaddy: 'Memasang Caddy...',
  installStackTitleAny: 'Belum ada reverse proxy terpasang (Nginx atau Caddy)',
  installStackDescAny: 'Pasang Nginx + Certbot atau Caddy (Auto-HTTPS) dengan satu klik untuk mengarahkan domain ke port lokal atau kontainer.',
  toastCaddyInstalled: 'Caddy terpasang dan berjalan!',
  toastCaddySaved: 'Proxy Caddy disimpan untuk {domain}',
  toastCaddyDeleted: 'Situs Caddy {domain} dihapus',
  notInstalledTag: 'belum terpasang',
};

const MAP: Record<LanguageCode, CaddyStrings> = {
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

export function getCaddyStrings(lang: LanguageCode): CaddyStrings {
  return MAP[lang] || EN;
}