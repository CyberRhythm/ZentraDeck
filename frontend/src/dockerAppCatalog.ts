import { DockerCategoryId } from './dockerI18n';

export interface AppFieldSpec {
  key: string;
  labelEn: string;
  labelFa: string;
  defaultValue: string;
  type?: 'text' | 'password' | 'number';
  placeholder?: string;
}

export interface DockerAppTemplate {
  id: string;
  name: string;
  category: Exclude<DockerCategoryId, 'all' | 'other'>;
  image: string;
  ram: string;
  portsSummary: string;
  summary: {
    en: string;
    fa: string;
    zh: string;
    pt: string;
    es: string;
    de: string;
    fr: string;
    ja: string;
    ru: string;
    ko: string;
    id: string;
  };
  fields: AppFieldSpec[];
  buildCompose: (values: Record<string, string>, stackName: string) => string;
}

const FIELD_LABEL_I18N: Record<string, Record<string, string>> = {
  'HTTP Port': { zh: 'HTTP 端口', pt: 'Porta HTTP', es: 'Puerto HTTP', de: 'HTTP-Port', fr: 'Port HTTP', ja: 'HTTPポート', ru: 'Порт HTTP', ko: 'HTTP 포트', id: 'Port HTTP' },
  'HTTPS Port': { zh: 'HTTPS 端口', pt: 'Porta HTTPS', es: 'Puerto HTTPS', de: 'HTTPS-Port', fr: 'Port HTTPS', ja: 'HTTPSポート', ru: 'Порт HTTPS', ko: 'HTTPS 포트', id: 'Port HTTPS' },
  'Admin UI Port': { zh: '管理面板端口', pt: 'Porta Painel Admin', es: 'Puerto Panel Admin', de: 'Admin-UI-Port', fr: 'Port interface admin', ja: '管理画面ポート', ru: 'Порт админ-панели', ko: '관리 UI 포트', id: 'Port Panel Admin' },
  'Web Port': { zh: 'Web 端口', pt: 'Porta Web', es: 'Puerto Web', de: 'Web-Port', fr: 'Port Web', ja: 'Webポート', ru: 'Веб-порт', ko: '웹 포트', id: 'Port Web' },
  'Dashboard Port': { zh: '仪表盘端口', pt: 'Porta Dashboard', es: 'Puerto Panel', de: 'Dashboard-Port', fr: 'Port tableau de bord', ja: 'ダッシュボードポート', ru: 'Порт дашборда', ko: '대시보드 포트', id: 'Port Dasbor' },
  'Host Port': { zh: '主机端口', pt: 'Porta do Host', es: 'Puerto del Host', de: 'Host-Port', fr: 'Port hôte', ja: 'ホストポート', ru: 'Порт хоста', ko: '호스트 포트', id: 'Port Host' },
  'Database Name': { zh: '数据库名称', pt: 'Nome do Banco', es: 'Nombre de Base de Datos', de: 'Datenbankname', fr: 'Nom de la base', ja: 'データベース名', ru: 'Имя базы данных', ko: '데이터베이스 이름', id: 'Nama Basis Data' },
  'Username': { zh: '用户名', pt: 'Usuário', es: 'Usuario', de: 'Benutzername', fr: "Nom d'utilisateur", ja: 'ユーザー名', ru: 'Имя пользователя', ko: '사용자 이름', id: 'Nama Pengguna' },
  'Password': { zh: '密码', pt: 'Senha', es: 'Contraseña', de: 'Passwort', fr: 'Mot de passe', ja: 'パスワード', ru: 'Пароль', ko: '비밀번호', id: 'Kata Sandi' },
  'Redis Password': { zh: 'Redis 密码', pt: 'Senha Redis', es: 'Contraseña Redis', de: 'Redis-Passwort', fr: 'Mot de passe Redis', ja: 'Redisパスワード', ru: 'Пароль Redis', ko: 'Redis 비밀번호', id: 'Kata Sandi Redis' },
  'Root Password': { zh: 'Root 密码', pt: 'Senha Root', es: 'Contraseña Root', de: 'Root-Passwort', fr: 'Mot de passe Root', ja: 'Rootパスワード', ru: 'Пароль Root', ko: 'Root 비밀번호', id: 'Kata Sandi Root' },
  'Root Username': { zh: 'Root 用户名', pt: 'Usuário Root', es: 'Usuario Root', de: 'Root-Benutzer', fr: 'Utilisateur Root', ja: 'Rootユーザー名', ru: 'Пользователь Root', ko: 'Root 사용자 이름', id: 'Nama Pengguna Root' },
  'Admin Password': { zh: '管理员密码', pt: 'Senha Admin', es: 'Contraseña Admin', de: 'Admin-Passwort', fr: 'Mot de passe Admin', ja: '管理者パスワード', ru: 'Пароль админа', ko: '관리자 비밀번호', id: 'Kata Sandi Admin' },
  'Timezone': { zh: '时区', pt: 'Fuso Horário', es: 'Zona Horaria', de: 'Zeitzone', fr: 'Fuseau horaire', ja: 'タイムゾーン', ru: 'Часовой пояс', ko: '시간대', id: 'Zona Waktu' },
  'Git SSH Port': { zh: 'Git SSH 端口', pt: 'Porta Git SSH', es: 'Puerto Git SSH', de: 'Git-SSH-Port', fr: 'Port Git SSH', ja: 'Git SSHポート', ru: 'Порт Git SSH', ko: 'Git SSH 포트', id: 'Port Git SSH' },
  'Shared Host Folder': { zh: '共享主机目录', pt: 'Pasta Compartilhada', es: 'Carpeta Compartida', de: 'Freigegebener Ordner', fr: 'Dossier partagé', ja: '共有ホストフォルダ', ru: 'Общая папка хоста', ko: '공유 호스트 폴더', id: 'Folder Host Bersama' },
  'Setup UI Port': { zh: '初始化界面端口', pt: 'Porta Configuração', es: 'Puerto Configuración', de: 'Setup-UI-Port', fr: 'Port configuration', ja: '設定画面ポート', ru: 'Порт настройки', ko: '설정 UI 포트', id: 'Port Pengaturan' },
  'DNS Port': { zh: 'DNS 端口', pt: 'Porta DNS', es: 'Puerto DNS', de: 'DNS-Port', fr: 'Port DNS', ja: 'DNSポート', ru: 'Порт DNS', ko: 'DNS 포트', id: 'Port DNS' },
  'Server Public IP / Domain': { zh: '服务器公网 IP / 域名', pt: 'IP Público / Domínio', es: 'IP Pública / Dominio', de: 'Öffentliche IP / Domain', fr: 'IP publique / Domaine', ja: '公開IP / ドメイン', ru: 'Публичный IP / домен', ko: '서버 공인 IP / 도메인', id: 'IP Publik / Domain Server' },
  'Web UI Port': { zh: 'Web 面板端口', pt: 'Porta Web UI', es: 'Puerto Web UI', de: 'Web-UI-Port', fr: 'Port interface Web', ja: 'Web UIポート', ru: 'Порт веб-интерфейса', ko: '웹 UI 포트', id: 'Port Web UI' },
  'WireGuard UDP Port': { zh: 'WireGuard UDP 端口', pt: 'Porta UDP WireGuard', es: 'Puerto UDP WireGuard', de: 'WireGuard UDP-Port', fr: 'Port UDP WireGuard', ja: 'WireGuard UDPポート', ru: 'UDP-порт WireGuard', ko: 'WireGuard UDP 포트', id: 'Port UDP WireGuard' },
};

export function getAppSummary(app: DockerAppTemplate, lang: string): string {
  const map = app.summary as Record<string, string | undefined>;
  return map[lang] || app.summary.en;
}

export function getFieldLabel(field: AppFieldSpec, lang: string): string {
  if (lang === 'fa') return field.labelFa;
  if (lang === 'en') return field.labelEn;
  return FIELD_LABEL_I18N[field.labelEn]?.[lang] || field.labelEn;
}

export const DOCKER_APP_CATALOG: DockerAppTemplate[] = [
  // ==================== PROXY & WEB ====================
  {
    id: 'nginx-proxy-manager',
    name: 'Nginx Proxy Manager',
    category: 'proxy',
    image: 'jc21/nginx-proxy-manager:latest',
    ram: '256 MB',
    portsSummary: '80, 443, 81',
    summary: {
      en: 'Web UI for managing Nginx reverse proxies and free Let’s Encrypt SSL certificates.',
      fa: 'پنل گرافیکی مدیریت Reverse Proxy روی Nginx به همراه دریافت خودکار گواهی SSL رایگان.',
      zh: '可视化 Nginx 反向代理与免费 Let’s Encrypt SSL 证书管理面板。',
      pt: 'Painel web para gerenciar proxies reversos Nginx e certificados SSL Let’s Encrypt gratuitos.',
      es: 'Interfaz web para gestionar proxies inversos Nginx y certificados SSL gratuitos.',
      de: 'Weboberfläche für Nginx Reverse-Proxys und kostenlose Let’s Encrypt SSL-Zertifikate.',
      fr: 'Interface web pour gérer les proxys inverses Nginx et les certificats SSL gratuits.',
      ja: 'Nginxリバースプロキシと無料Let’s Encrypt SSL証明書を管理するWeb UI。',
      ru: 'Веб-панель для обратного прокси Nginx и бесплатных SSL-сертификатов Let’s Encrypt.',
      ko: 'Nginx 리버스 프록시와 무료 Let’s Encrypt SSL 인증서를 관리하는 웹 UI.',
      id: 'Antarmuka web untuk mengelola reverse proxy Nginx dan sertifikat SSL Let’s Encrypt gratis.',
    },
    fields: [
      { key: 'HTTP_PORT', labelEn: 'HTTP Port', labelFa: 'پورت HTTP', defaultValue: '80', type: 'number' },
      { key: 'HTTPS_PORT', labelEn: 'HTTPS Port', labelFa: 'پورت HTTPS', defaultValue: '443', type: 'number' },
      { key: 'ADMIN_PORT', labelEn: 'Admin UI Port', labelFa: 'پورت پنل مدیریت', defaultValue: '81', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  app:
    image: jc21/nginx-proxy-manager:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.HTTP_PORT || '80'}:80"
      - "${v.ADMIN_PORT || '81'}:81"
      - "${v.HTTPS_PORT || '443'}:443"
    volumes:
      - ./data:/data
      - ./letsencrypt:/etc/letsencrypt
`,
  },
  {
    id: 'caddy',
    name: 'Caddy Web Server',
    category: 'proxy',
    image: 'caddy:2-alpine',
    ram: '64 MB',
    portsSummary: '80, 443',
    summary: {
      en: 'Fast, lightweight web server and reverse proxy with automatic HTTPS out of the box.',
      fa: 'وب‌سرور و ریورس پراکسی بسیار سبک و سریع با صدور و تمدید کاملاً خودکار HTTPS.',
      zh: '轻量高速的自动 HTTPS Web 服务器与反向代理。',
      pt: 'Servidor web e proxy reverso leve e rápido com HTTPS automático nativo.',
      es: 'Servidor web y proxy inverso ligero y rápido con HTTPS automático integrado.',
      de: 'Schneller, leichter Webserver und Reverse-Proxy mit automatischem HTTPS.',
      fr: 'Serveur web et proxy inverse léger et rapide avec HTTPS automatique.',
      ja: '自動HTTPSに対応した軽量・高速なWebサーバー兼リバースプロキシ。',
      ru: 'Быстрый и лёгкий веб-сервер и обратный прокси с автоматическим HTTPS.',
      ko: '자동 HTTPS를 기본 제공하는 빠르고 가벼운 웹 서버 및 리버스 프록시.',
      id: 'Web server dan reverse proxy ringan dan cepat dengan HTTPS otomatis.',
    },
    fields: [
      { key: 'HTTP_PORT', labelEn: 'HTTP Port', labelFa: 'پورت HTTP', defaultValue: '8080', type: 'number' },
      { key: 'HTTPS_PORT', labelEn: 'HTTPS Port', labelFa: 'پورت HTTPS', defaultValue: '8443', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  caddy:
    image: caddy:2-alpine
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.HTTP_PORT || '8080'}:80"
      - "${v.HTTPS_PORT || '8443'}:443"
    volumes:
      - ./data:/data
      - ./config:/config
`,
  },
  {
    id: 'traefik',
    name: 'Traefik Proxy',
    category: 'proxy',
    image: 'traefik:v3.1',
    ram: '128 MB',
    portsSummary: '80, 8080',
    summary: {
      en: 'Cloud-native edge router that auto-discovers Docker services and routes traffic.',
      fa: 'روتر مدرن و خودکار کانتینرها با داشبورد وضعیت و کشف خودکار سرویس‌های داکر.',
      zh: '自动发现 Docker 服务的现代云原生边缘路由器。',
      pt: 'Roteador de borda nativo em nuvem que descobre serviços Docker automaticamente.',
      es: 'Enrutador moderno que descubre servicios Docker automáticamente y gestiona el tráfico.',
      de: 'Cloud-nativer Edge-Router mit automatischer Erkennung von Docker-Diensten.',
      fr: 'Routeur cloud-native découvrant automatiquement les services Docker.',
      ja: 'Dockerサービスを自動検出してルーティングするクラウドネイティブ・エッジルーター。',
      ru: 'Современный граничный маршрутизатор с автообнаружением сервисов Docker.',
      ko: 'Docker 서비스를 자동 탐지해 트래픽을 라우팅하는 클라우드 네이티브 에지 라우터.',
      id: 'Edge router cloud-native yang mendeteksi layanan Docker secara otomatis.',
    },
    fields: [
      { key: 'WEB_PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '80', type: 'number' },
      { key: 'DASH_PORT', labelEn: 'Dashboard Port', labelFa: 'پورت داشبورد', defaultValue: '8080', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  traefik:
    image: traefik:v3.1
    container_name: ${name}
    restart: unless-stopped
    command:
      - "--api.insecure=true"
      - "--providers.docker=true"
      - "--entrypoints.web.address=:80"
    ports:
      - "${v.WEB_PORT || '80'}:80"
      - "${v.DASH_PORT || '8080'}:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
`,
  },

  // ==================== DATABASES ====================
  {
    id: 'postgres',
    name: 'PostgreSQL 16',
    category: 'database',
    image: 'postgres:16-alpine',
    ram: '256 MB',
    portsSummary: '5432',
    summary: {
      en: 'Production-grade relational database with persistent volume and healthcheck.',
      fa: 'دیتابیس رابطه‌ای قدرتمند PostgreSQL 16 با ذخیره پایدار دیتا و Healthcheck آماده.',
      zh: '生产级 PostgreSQL 16 关系型数据库，自带持久化数据卷。',
      pt: 'Banco de dados relacional de nível de produção com volume persistente.',
      es: 'Base de datos relacional lista para producción con almacenamiento persistente.',
      de: 'Produktionsreife relationale Datenbank mit persistentem Volume.',
      fr: 'Base de données relationnelle de production avec volume persistant.',
      ja: '永続ボリューム付きの本番向けリレーショナルデータベース PostgreSQL 16。',
      ru: 'Надёжная реляционная СУБД PostgreSQL 16 с постоянным хранилищем данных.',
      ko: '영구 볼륨이 구성된 프로덕션급 관계형 데이터베이스 PostgreSQL 16.',
      id: 'Basis data relasional kelas produksi PostgreSQL 16 dengan volume persisten.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Host Port', labelFa: 'پورت سرور', defaultValue: '5432', type: 'number' },
      { key: 'DB_NAME', labelEn: 'Database Name', labelFa: 'نام دیتابیس', defaultValue: 'appdb' },
      { key: 'DB_USER', labelEn: 'Username', labelFa: 'نام کاربری', defaultValue: 'postgres' },
      { key: 'DB_PASS', labelEn: 'Password', labelFa: 'رمز عبور', defaultValue: 'ChangeMeStrong!2026', type: 'password' },
    ],
    buildCompose: (v, name) => `services:
  postgres:
    image: postgres:16-alpine
    container_name: ${name}
    restart: unless-stopped
    environment:
      POSTGRES_DB: "${v.DB_NAME || 'appdb'}"
      POSTGRES_USER: "${v.DB_USER || 'postgres'}"
      POSTGRES_PASSWORD: "${v.DB_PASS || 'ChangeMeStrong!2026'}"
    ports:
      - "127.0.0.1:${v.PORT || '5432'}:5432"
    volumes:
      - ./pgdata:/var/lib/postgresql/data
`,
  },
  {
    id: 'redis',
    name: 'Redis 7 Cache',
    category: 'database',
    image: 'redis:7-alpine',
    ram: '64 MB',
    portsSummary: '6379',
    summary: {
      en: 'Ultra-fast in-memory key-value cache and message broker with AOF persistence.',
      fa: 'کش و صف پیام فوق‌سریع در حافظه با قابلیت ذخیره پایدار AOF و رمز عبور.',
      zh: '超高速内存键值缓存与消息代理，默认开启 AOF 持久化。',
      pt: 'Cache em memória ultrarrápido e broker de mensagens com persistência AOF.',
      es: 'Caché en memoria ultrarrápida y bróker de mensajes con persistencia AOF.',
      de: 'Ultraschneller In-Memory-Cache und Message-Broker mit AOF-Persistenz.',
      fr: 'Cache en mémoire ultra-rapide et courtier de messages avec persistance AOF.',
      ja: 'AOF永続化を備えた超高速インメモリキャッシュ・メッセージブローカー。',
      ru: 'Сверхбыстрый in-memory кэш и брокер сообщений с сохранением AOF.',
      ko: 'AOF 영속성을 지원하는 초고속 인메모리 캐시 및 메시지 브로커.',
      id: 'Cache in-memory super cepat dan message broker dengan persistensi AOF.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Host Port', labelFa: 'پورت سرور', defaultValue: '6379', type: 'number' },
      { key: 'PASS', labelEn: 'Redis Password', labelFa: 'رمز عبور Redis', defaultValue: 'ChangeRedisPass!26', type: 'password' },
    ],
    buildCompose: (v, name) => `services:
  redis:
    image: redis:7-alpine
    container_name: ${name}
    restart: unless-stopped
    command: ["redis-server", "--appendonly", "yes", "--requirepass", "${v.PASS || 'ChangeRedisPass!26'}"]
    ports:
      - "127.0.0.1:${v.PORT || '6379'}:6379"
    volumes:
      - ./data:/data
`,
  },
  {
    id: 'mariadb',
    name: 'MariaDB 11',
    category: 'database',
    image: 'mariadb:11',
    ram: '384 MB',
    portsSummary: '3306',
    summary: {
      en: 'Drop-in open-source MySQL replacement ideal for WordPress, apps, and web panels.',
      fa: 'جایگزین متن‌باز و پرسرعت MySQL مناسب وردپرس، سرویس‌های وب و پنل‌ها.',
      zh: '开源 MySQL 替代方案，非常适合 WordPress、Web 应用与面板。',
      pt: 'Substituto open-source do MySQL ideal para WordPress, apps e painéis web.',
      es: 'Reemplazo libre de MySQL ideal para WordPress, aplicaciones y paneles web.',
      de: 'Open-Source-Alternative zu MySQL, ideal für WordPress und Web-Apps.',
      fr: 'Alternative open-source à MySQL, idéale pour WordPress et les applications web.',
      ja: 'WordPressやWebアプリに最適なオープンソースMySQL互換データベース。',
      ru: 'Открытая замена MySQL, идеально подходящая для WordPress и веб-сервисов.',
      ko: 'WordPress와 웹 앱에 적합한 오픈소스 MySQL 대체 데이터베이스.',
      id: 'Pengganti MySQL open-source yang ideal untuk WordPress dan aplikasi web.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Host Port', labelFa: 'پورت سرور', defaultValue: '3306', type: 'number' },
      { key: 'DB_NAME', labelEn: 'Database Name', labelFa: 'نام دیتابیس', defaultValue: 'appdb' },
      { key: 'ROOT_PASS', labelEn: 'Root Password', labelFa: 'رمز عبور Root', defaultValue: 'ChangeRootPass!26', type: 'password' },
    ],
    buildCompose: (v, name) => `services:
  mariadb:
    image: mariadb:11
    container_name: ${name}
    restart: unless-stopped
    environment:
      MARIADB_ROOT_PASSWORD: "${v.ROOT_PASS || 'ChangeRootPass!26'}"
      MARIADB_DATABASE: "${v.DB_NAME || 'appdb'}"
    ports:
      - "127.0.0.1:${v.PORT || '3306'}:3306"
    volumes:
      - ./data:/var/lib/mysql
`,
  },
  {
    id: 'mongodb',
    name: 'MongoDB 7',
    category: 'database',
    image: 'mongo:7',
    ram: '512 MB',
    portsSummary: '27017',
    summary: {
      en: 'Popular NoSQL document database for Node.js, Go, and modern microservice APIs.',
      fa: 'دیتابیس سندمحور NoSQL محبوب برای سرویس‌های Node.js، Go و APIهای مدرن.',
      zh: '流行的 NoSQL 文档数据库，适合 Node.js、Go 与现代微服务 API。',
      pt: 'Banco de dados NoSQL orientado a documentos para Node.js, Go e APIs modernas.',
      es: 'Popular base de datos documental NoSQL para Node.js, Go y microservicios.',
      de: 'Beliebte NoSQL-Dokumentendatenbank für Node.js, Go und moderne APIs.',
      fr: 'Base de données NoSQL orientée documents pour Node.js, Go et les APIs modernes.',
      ja: 'Node.jsやGo、モダンAPIで広く使われるNoSQLドキュメントデータベース。',
      ru: 'Популярная документная NoSQL СУБД для Node.js, Go и современных API.',
      ko: 'Node.js, Go 및 최신 마이크로서비스 API용 인기 NoSQL 문서 데이터베이스.',
      id: 'Basis data dokumen NoSQL populer untuk Node.js, Go, dan API modern.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Host Port', labelFa: 'پورت سرور', defaultValue: '27017', type: 'number' },
      { key: 'USER', labelEn: 'Root Username', labelFa: 'نام کاربری Root', defaultValue: 'admin' },
      { key: 'PASS', labelEn: 'Root Password', labelFa: 'رمز عبور Root', defaultValue: 'ChangeMongoPass!26', type: 'password' },
    ],
    buildCompose: (v, name) => `services:
  mongo:
    image: mongo:7
    container_name: ${name}
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: "${v.USER || 'admin'}"
      MONGO_INITDB_ROOT_PASSWORD: "${v.PASS || 'ChangeMongoPass!26'}"
    ports:
      - "127.0.0.1:${v.PORT || '27017'}:27017"
    volumes:
      - ./data:/data/db
`,
  },

  // ==================== MONITORING ====================
  {
    id: 'uptime-kuma',
    name: 'Uptime Kuma',
    category: 'monitoring',
    image: 'louislam/uptime-kuma:1',
    ram: '160 MB',
    portsSummary: '3001',
    summary: {
      en: 'Beautiful self-hosted uptime monitor with Telegram, Discord, and webhook alerts.',
      fa: 'مانیتورینگ زیبای آپتایم سایت‌ها و پورت‌ها با ارسال هشدار فوری به تلگرام، دیسکورد و وب‌هوک.',
      zh: '美观的自托管服务可用性监控工具，支持 Telegram、Discord 与 Webhook 告警。',
      pt: 'Monitor de disponibilidade auto-hospedado com alertas via Telegram, Discord e webhook.',
      es: 'Monitor de disponibilidad autoalojado con alertas por Telegram, Discord y webhooks.',
      de: 'Moderner Self-Hosted Uptime-Monitor mit Telegram-, Discord- und Webhook-Alarmen.',
      fr: 'Moniteur de disponibilité auto-hébergé avec alertes Telegram, Discord et webhooks.',
      ja: 'Telegram・Discord・Webhook通知に対応した美しいセルフホスト稼働監視ツール。',
      ru: 'Красивый self-hosted монитор доступности с алертами в Telegram, Discord и Webhook.',
      ko: 'Telegram, Discord, 웹훅 알림을 지원하는 세련된 셀프호스팅 업타임 모니터.',
      id: 'Pemantau uptime self-hosted dengan notifikasi Telegram, Discord, dan webhook.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت پنل وب', defaultValue: '3001', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  uptime-kuma:
    image: louislam/uptime-kuma:1
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.PORT || '3001'}:3001"
    volumes:
      - ./data:/app/data
`,
  },
  {
    id: 'dozzle',
    name: 'Dozzle Log Viewer',
    category: 'monitoring',
    image: 'amir20/dozzle:latest',
    ram: '48 MB',
    portsSummary: '8088',
    summary: {
      en: 'Real-time lightweight web log viewer for all Docker containers with search and filtering.',
      fa: 'نمایشگر زنده و فوق‌سبک لاگ همه کانتینرهای داکر در مرورگر با جست‌وجو و فیلتر لحظه‌ای.',
      zh: '极轻量的 Docker 容器实时 Web 日志查看器，支持搜索与过滤。',
      pt: 'Visualizador web leve e em tempo real para logs de todos os contêineres Docker.',
      es: 'Visor web ligero en tiempo real para los logs de todos los contenedores Docker.',
      de: 'Leichtgewichtiger Echtzeit-Web-Log-Viewer für alle Docker-Container mit Suche.',
      fr: 'Visionneuse web légère en temps réel pour les logs de tous les conteneurs Docker.',
      ja: '検索・フィルタ対応の軽量リアルタイムDockerコンテナログビューア。',
      ru: 'Лёгкий веб-просмотрщик логов всех Docker-контейнеров в реальном времени.',
      ko: '검색과 필터를 지원하는 초경량 실시간 Docker 컨테이너 웹 로그 뷰어.',
      id: 'Penampil log web real-time yang ringan untuk semua kontainer Docker.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '8088', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  dozzle:
    image: amir20/dozzle:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.PORT || '8088'}:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
`,
  },
  {
    id: 'grafana',
    name: 'Grafana OSS',
    category: 'monitoring',
    image: 'grafana/grafana:latest',
    ram: '256 MB',
    portsSummary: '3000',
    summary: {
      en: 'Industry-standard analytics dashboards and alerting for Prometheus, Loki, and SQL.',
      fa: 'داشبورد حرفه‌ای نمودارها و مانیتورینگ برای اتصال به Prometheus، Loki و دیتابیس‌ها.',
      zh: '行业标准的监控指标可视化与告警仪表盘平台，支持 Prometheus、Loki 与 SQL。',
      pt: 'Dashboards analíticos e alertas padrão da indústria para Prometheus, Loki e SQL.',
      es: 'Paneles analíticos y alertas estándar para Prometheus, Loki y bases SQL.',
      de: 'Industriestandard für Analyse-Dashboards und Alarme mit Prometheus, Loki und SQL.',
      fr: 'Tableaux de bord analytiques et alertes de référence pour Prometheus, Loki et SQL.',
      ja: 'Prometheus・Loki・SQL向けの世界標準メトリクス可視化＆アラートダッシュボード。',
      ru: 'Профессиональные дашборды и оповещения для Prometheus, Loki и SQL.',
      ko: 'Prometheus, Loki, SQL을 위한 업계 표준 분석 대시보드 및 알림 플랫폼.',
      id: 'Dasbor analitik dan peringatan standar industri untuk Prometheus, Loki, dan SQL.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '3000', type: 'number' },
      { key: 'ADMIN_PASS', labelEn: 'Admin Password', labelFa: 'رمز عبور ادمین', defaultValue: 'ChangeGrafana!26', type: 'password' },
    ],
    buildCompose: (v, name) => `services:
  grafana:
    image: grafana/grafana:latest
    container_name: ${name}
    restart: unless-stopped
    environment:
      GF_SECURITY_ADMIN_PASSWORD: "${v.ADMIN_PASS || 'ChangeGrafana!26'}"
    ports:
      - "${v.PORT || '3000'}:3000"
    volumes:
      - ./data:/var/lib/grafana
`,
  },

  // ==================== DEVTOOLS ====================
  {
    id: 'portainer',
    name: 'Portainer CE',
    category: 'devtools',
    image: 'portainer/portainer-ce:latest',
    ram: '128 MB',
    portsSummary: '9443',
    summary: {
      en: 'Full web UI for managing Docker hosts, stacks, volumes, and networks.',
      fa: 'پنل وب جامع برای مدیریت کانتینرها، شبکه‌ها و والیوم‌های داکر از طریق مرورگر.',
      zh: '功能全面的 Docker Web 管理界面，管理主机、堆栈、卷与网络。',
      pt: 'Interface web completa para gerenciar hosts Docker, stacks, volumes e redes.',
      es: 'Interfaz web completa para administrar hosts Docker, stacks, volúmenes y redes.',
      de: 'Umfassende Weboberfläche für Docker-Hosts, Stacks, Volumes und Netzwerke.',
      fr: 'Interface web complète pour gérer vos hôtes Docker, stacks, volumes et réseaux.',
      ja: 'Dockerホスト・スタック・ボリューム・ネットワークを管理する包括的Web UI。',
      ru: 'Полноценная веб-панель для управления Docker-хостами, стеками, томами и сетями.',
      ko: 'Docker 호스트, 스택, 볼륨, 네트워크를 관리하는 올인원 웹 UI.',
      id: 'Antarmuka web lengkap untuk mengelola host Docker, stack, volume, dan jaringan.',
    },
    fields: [
      { key: 'HTTPS_PORT', labelEn: 'HTTPS Port', labelFa: 'پورت HTTPS', defaultValue: '9443', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  portainer:
    image: portainer/portainer-ce:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.HTTPS_PORT || '9443'}:9443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - ./data:/data
`,
  },
  {
    id: 'n8n',
    name: 'n8n Automation',
    category: 'devtools',
    image: 'n8nio/n8n:latest',
    ram: '512 MB',
    portsSummary: '5678',
    summary: {
      en: 'Visual workflow & AI agent automation platform with 400+ integrations.',
      fa: 'پلتفرم قدرتمند اتوماسیون جریان کار و ایجنت‌های هوش مصنوعی با بیش از ۴۰۰ سرویس متصل.',
      zh: '可视化工作流与 AI 智能体自动化编排平台，内置 400+ 集成。',
      pt: 'Plataforma visual de automação de fluxos e agentes de IA com 400+ integrações.',
      es: 'Plataforma visual de automatización de flujos y agentes IA con más de 400 integraciones.',
      de: 'Visuelle Workflow- und KI-Agenten-Automatisierungsplattform mit 400+ Integrationen.',
      fr: 'Plateforme visuelle d’automatisation de workflows et d’agents IA avec 400+ intégrations.',
      ja: '400以上の連携を備えたビジュアルワークフロー＆AIエージェント自動化プラットフォーム。',
      ru: 'Визуальная платформа автоматизации процессов и ИИ-агентов с 400+ интеграциями.',
      ko: '400개 이상의 연동을 지원하는 비주얼 워크플로 및 AI 에이전트 자동화 플랫폼.',
      id: 'Platform otomasi alur kerja visual & agen AI dengan 400+ integrasi.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '5678', type: 'number' },
      { key: 'TZ', labelEn: 'Timezone', labelFa: 'منطقه زمانی', defaultValue: 'UTC' },
    ],
    buildCompose: (v, name) => `services:
  n8n:
    image: n8nio/n8n:latest
    container_name: ${name}
    restart: unless-stopped
    environment:
      GENERIC_TIMEZONE: "${v.TZ || 'UTC'}"
      TZ: "${v.TZ || 'UTC'}"
    ports:
      - "${v.PORT || '5678'}:5678"
    volumes:
      - ./data:/home/node/.n8n
`,
  },
  {
    id: 'gitea',
    name: 'Gitea Git Server',
    category: 'devtools',
    image: 'gitea/gitea:latest',
    ram: '256 MB',
    portsSummary: '3005, 2222',
    summary: {
      en: 'Lightweight self-hosted Git service with pull requests, CI Actions, and package registry.',
      fa: 'سرور گیت اختصاصی و سبک (مشابه گیت‌هاب) با پشتیبانی از PR و Actions روی سرور خودتان.',
      zh: '轻量级自托管 Git 平台，支持 Pull Request、CI Actions 与软件包仓库。',
      pt: 'Serviço Git leve auto-hospedado com pull requests, CI Actions e registro de pacotes.',
      es: 'Servicio Git ligero autoalojado con pull requests, CI Actions y registro de paquetes.',
      de: 'Leichtgewichtiger Self-Hosted Git-Server mit Pull Requests, CI Actions und Registry.',
      fr: 'Service Git léger auto-hébergé avec pull requests, CI Actions et registre de paquets.',
      ja: 'PR・CI Actions・パッケージレジストリ対応の軽量セルフホストGitサーバー。',
      ru: 'Лёгкий self-hosted Git-сервер с Pull Requests, CI Actions и реестром пакетов.',
      ko: 'PR, CI Actions, 패키지 레지스트리를 지원하는 가벼운 셀프호스팅 Git 서버.',
      id: 'Layanan Git self-hosted ringan dengan pull request, CI Actions, dan registri paket.',
    },
    fields: [
      { key: 'WEB_PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '3005', type: 'number' },
      { key: 'SSH_PORT', labelEn: 'Git SSH Port', labelFa: 'پورت SSH گیت', defaultValue: '2222', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  gitea:
    image: gitea/gitea:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.WEB_PORT || '3005'}:3000"
      - "${v.SSH_PORT || '2222'}:22"
    volumes:
      - ./data:/data
`,
  },

  // ==================== SELF-HOSTED ====================
  {
    id: 'vaultwarden',
    name: 'Vaultwarden',
    category: 'selfhosted',
    image: 'vaultwarden/server:latest',
    ram: '64 MB',
    portsSummary: '8082',
    summary: {
      en: 'Lightweight Bitwarden-compatible password manager written in Rust.',
      fa: 'مدیریت رمز عبور خصوصی و فوق‌سبک سازگار با همه اپلیکیشن‌های Bitwarden.',
      zh: '使用 Rust 编写的轻量级 Bitwarden 兼容密码管理器。',
      pt: 'Gerenciador de senhas leve compatível com Bitwarden escrito em Rust.',
      es: 'Gestor de contraseñas ligero compatible con Bitwarden escrito en Rust.',
      de: 'Leichtgewichtiger, Bitwarden-kompatibler Passwortmanager in Rust.',
      fr: 'Gestionnaire de mots de passe léger compatible Bitwarden, écrit en Rust.',
      ja: 'Rust製の軽量なBitwarden互換パスワードマネージャー。',
      ru: 'Лёгкий менеджер паролей на Rust, совместимый с клиентами Bitwarden.',
      ko: 'Rust로 작성된 초경량 Bitwarden 호환 비밀번호 관리자.',
      id: 'Pengelola kata sandi ringan kompatibel Bitwarden yang ditulis dengan Rust.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '8082', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  vaultwarden:
    image: vaultwarden/server:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.PORT || '8082'}:80"
    volumes:
      - ./vw-data:/data
`,
  },
  {
    id: 'filebrowser',
    name: 'FileBrowser',
    category: 'selfhosted',
    image: 'filebrowser/filebrowser:latest',
    ram: '64 MB',
    portsSummary: '8085',
    summary: {
      en: 'Clean web file manager to upload, share, preview, and edit files on your server.',
      fa: 'فایل منیجر تحت وب سریع و تمیز برای آپلود، اشتراک‌گذاری و مدیریت فایل‌های سرور.',
      zh: '简洁的 Web 文件管理器，支持上传、分享、预览与在线编辑服务器文件。',
      pt: 'Gerenciador de arquivos web limpo para enviar, compartilhar e editar arquivos no servidor.',
      es: 'Gestor de archivos web limpio para subir, compartir, previsualizar y editar archivos.',
      de: 'Aufgeräumter Web-Dateimanager zum Hochladen, Teilen und Bearbeiten von Serverdateien.',
      fr: 'Gestionnaire de fichiers web épuré pour téléverser, partager et éditer vos fichiers.',
      ja: 'ファイルのアップロード・共有・プレビュー・編集ができる軽量Webファイルマネージャ。',
      ru: 'Удобный веб-файловый менеджер для загрузки, обмена и редактирования файлов на сервере.',
      ko: '서버 파일을 업로드, 공유, 미리보기, 편집할 수 있는 깔끔한 웹 파일 관리자.',
      id: 'Manajer file web bersih untuk mengunggah, berbagi, dan mengedit file di server.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '8085', type: 'number' },
      { key: 'ROOT_DIR', labelEn: 'Shared Host Folder', labelFa: 'پوشه اشتراکی روی سرور', defaultValue: '/srv' },
    ],
    buildCompose: (v, name) => `services:
  filebrowser:
    image: filebrowser/filebrowser:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.PORT || '8085'}:80"
    volumes:
      - "${v.ROOT_DIR || '/srv'}:/srv"
      - ./config:/config
      - ./database:/database
`,
  },
  {
    id: 'memos',
    name: 'Memos Notes',
    category: 'selfhosted',
    image: 'neosmemo/memos:stable',
    ram: '96 MB',
    portsSummary: '5230',
    summary: {
      en: 'Privacy-first, lightweight Markdown note-taking hub you host on your own VPS.',
      fa: 'دفترچه یادداشت خصوصی، سریع و مبتنی بر Markdown روی سرور شخصی خودتان.',
      zh: '注重隐私的轻量级自托管 Markdown 笔记中心。',
      pt: 'Central de notas Markdown leve e focada em privacidade hospedada no seu VPS.',
      es: 'Centro de notas Markdown ligero y enfocado en la privacidad en tu propio VPS.',
      de: 'Datenschutzfreundliche, leichte Markdown-Notiz-App für den eigenen VPS.',
      fr: 'Carnet de notes Markdown léger et respectueux de la vie privée sur votre VPS.',
      ja: 'プライバシー重視の軽量セルフホストMarkdownメモハブ。',
      ru: 'Приватный и лёгкий self-hosted сервис Markdown-заметок на вашем VPS.',
      ko: '개인정보를 중시하는 가벼운 셀프호스팅 Markdown 메모 허브.',
      id: 'Aplikasi catatan Markdown ringan yang mengutamakan privasi di VPS Anda sendiri.',
    },
    fields: [
      { key: 'PORT', labelEn: 'Web Port', labelFa: 'پورت وب', defaultValue: '5230', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  memos:
    image: neosmemo/memos:stable
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.PORT || '5230'}:5230"
    volumes:
      - ./data:/var/opt/memos
`,
  },

  // ==================== NETWORKING & DNS ====================
  {
    id: 'adguard-home',
    name: 'AdGuard Home',
    category: 'networking',
    image: 'adguard/adguardhome:latest',
    ram: '128 MB',
    portsSummary: '53, 3000',
    summary: {
      en: 'Network-wide DNS ad & tracker blocker with DoH/DoT support and web analytics.',
      fa: 'مسدودکننده تبلیغات و ردیاب در سطح DNS با پشتیبانی از DoH/DoT و پنل آمار زنده.',
      zh: '全网 DNS 广告与追踪拦截器，支持 DoH/DoT 与实时统计面板。',
      pt: 'Bloqueador DNS de anúncios e rastreadores com suporte a DoH/DoT e estatísticas.',
      es: 'Bloqueador DNS de anuncios y rastreadores con soporte DoH/DoT y panel analítico.',
      de: 'Netzwerkweiter DNS-Werbe- & Tracker-Blocker mit DoH/DoT und Web-Statistiken.',
      fr: 'Bloqueur DNS de publicités et traqueurs avec support DoH/DoT et statistiques web.',
      ja: 'DoH/DoT対応・Web分析付きのネットワーク全体DNS広告＆トラッカーブロッカー。',
      ru: 'Сетевой DNS-блокировщик рекламы и трекеров с поддержкой DoH/DoT и статистикой.',
      ko: 'DoH/DoT 및 웹 통계를 지원하는 네트워크 전역 DNS 광고·추적 차단기.',
      id: 'Pemblokir iklan & pelacak DNS jaringan dengan dukungan DoH/DoT dan analitik web.',
    },
    fields: [
      { key: 'SETUP_PORT', labelEn: 'Setup UI Port', labelFa: 'پورت راه‌اندازی وب', defaultValue: '3000', type: 'number' },
      { key: 'DNS_PORT', labelEn: 'DNS Port', labelFa: 'پورت DNS', defaultValue: '53', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  adguardhome:
    image: adguard/adguardhome:latest
    container_name: ${name}
    restart: unless-stopped
    ports:
      - "${v.DNS_PORT || '53'}:53/tcp"
      - "${v.DNS_PORT || '53'}:53/udp"
      - "${v.SETUP_PORT || '3000'}:3000/tcp"
    volumes:
      - ./work:/opt/adguardhome/work
      - ./conf:/opt/adguardhome/conf
`,
  },
  {
    id: 'wg-easy',
    name: 'WireGuard Easy',
    category: 'networking',
    image: 'ghcr.io/wg-easy/wg-easy:latest',
    ram: '96 MB',
    portsSummary: '51820/udp, 51821',
    summary: {
      en: 'All-in-one WireGuard VPN server with QR codes, client stats, and clean web UI.',
      fa: 'سرور VPN پرسرعت WireGuard با پنل گرافیکی، تولید QR Code و مدیریت ترافیک کاربران.',
      zh: '一体化 WireGuard VPN 服务器，带二维码、客户端统计与简洁 Web 界面。',
      pt: 'Servidor VPN WireGuard completo com QR codes, estatísticas e painel web limpo.',
      es: 'Servidor VPN WireGuard todo en uno con códigos QR, estadísticas y panel web.',
      de: 'All-in-One WireGuard VPN-Server mit QR-Codes, Client-Statistiken und Web-UI.',
      fr: 'Serveur VPN WireGuard tout-en-un avec QR codes, statistiques et interface web.',
      ja: 'QRコード・クライアント統計・洗練されたWeb UI付きのオールインワンWireGuard VPN。',
      ru: 'Готовый WireGuard VPN-сервер с QR-кодами, статистикой клиентов и удобной веб-панелью.',
      ko: 'QR 코드, 클라이언트 통계 및 깔끔한 웹 UI를 갖춘 올인원 WireGuard VPN 서버.',
      id: 'Server VPN WireGuard serba ada dengan kode QR, statistik klien, dan antarmuka web.',
    },
    fields: [
      { key: 'WG_HOST', labelEn: 'Server Public IP / Domain', labelFa: 'آی‌پی یا دامنه عمومی سرور', defaultValue: 'vpn.example.com' },
      { key: 'UI_PORT', labelEn: 'Web UI Port', labelFa: 'پورت پنل وب', defaultValue: '51821', type: 'number' },
      { key: 'WG_PORT', labelEn: 'WireGuard UDP Port', labelFa: 'پورت UDP وایرگارد', defaultValue: '51820', type: 'number' },
    ],
    buildCompose: (v, name) => `services:
  wg-easy:
    image: ghcr.io/wg-easy/wg-easy:latest
    container_name: ${name}
    restart: unless-stopped
    environment:
      WG_HOST: "${v.WG_HOST || 'vpn.example.com'}"
      WG_PORT: "${v.WG_PORT || '51820'}"
    ports:
      - "${v.WG_PORT || '51820'}:51820/udp"
      - "${v.UI_PORT || '51821'}:51821/tcp"
    cap_add:
      - NET_ADMIN
      - SYS_MODULE
    sysctls:
      - net.ipv4.ip_forward=1
      - net.ipv4.conf.all.src_valid_mark=1
    volumes:
      - ./etc_wireguard:/etc/wireguard
`,
  },
];