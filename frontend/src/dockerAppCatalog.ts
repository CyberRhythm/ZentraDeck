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
    zh?: string;
    es?: string;
    pt?: string;
    de?: string;
    fr?: string;
    ja?: string;
    ru?: string;
    ko?: string;
    id?: string;
  };
  fields: AppFieldSpec[];
  buildCompose: (values: Record<string, string>, stackName: string) => string;
}

export function getAppSummary(app: DockerAppTemplate, lang: string): string {
  const map = app.summary as Record<string, string | undefined>;
  return map[lang] || app.summary.en;
}

export function getFieldLabel(field: AppFieldSpec, lang: string): string {
  return lang === 'fa' ? field.labelFa : field.labelEn;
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
      zh: '可视化 Nginx 反向代理与免费 SSL 证书管理面板。',
      ru: 'Веб-панель для обратного прокси Nginx и SSL-сертификатов Let’s Encrypt.',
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
      zh: '生产级 PostgreSQL 16 关系型数据库（带持久化卷）。',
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
      zh: '高速内存缓存与消息代理，默认开启 AOF 持久化。',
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
      zh: '开源 MySQL 替代方案，适用于 WordPress 与各类 Web 应用。',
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
      zh: '流行的 NoSQL 文档数据库，适合现代 API 与微服务。',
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
      zh: '美观的自托管服务可用性监控工具，支持 Telegram/Webhook 告警。',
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
      zh: '极轻量的 Docker 容器实时 Web 日志查看器。',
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
      zh: '行业标准的监控指标可视化与告警仪表盘平台。',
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
      zh: '功能全面的 Docker Web 管理界面。',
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
      zh: '可视化工作流与 AI 自动化编排平台。',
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
      zh: '轻量级自托管 Git 代码托管与 CI 平台。',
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
      zh: '简洁的 Web 文件管理器，支持上传、分享与在线预览。',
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
      zh: '注重隐私的轻量级自托管 Markdown 笔记工具。',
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
      zh: '全网 DNS 广告与追踪拦截器，支持 DoH/DoT。',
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
      zh: '一体化 WireGuard VPN 服务器，带二维码和简洁 Web 管理界面。',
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