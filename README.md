<div align="center">

<img src="build/appicon.png" width="108" alt="ZentraDeck Icon" />

# ZentraDeck

**Ultra-light, zero-telemetry Linux server command center over plain SSH — built in Go + Wails (<15 MB core).**

Post-Quantum SSH (`ML-KEM-768`), offline `.zdvault` encrypted backups, Docker & Domains/SSL management, interactive PTY & atomic SFTP, and a fully customizable 4-shell desktop workspace — 100% local and free.

[![Latest Release](https://img.shields.io/github/v/release/CyberRhythm/ZentraDeck?style=for-the-badge&color=06B6D4&label=Download)](https://github.com/CyberRhythm/ZentraDeck/releases)
[![Post-Quantum](https://img.shields.io/badge/Post--Quantum-ML--KEM--768_%2F_1024-8B5CF6?style=for-the-badge)](https://csrc.nist.gov/pubs/fips/203/final)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)
[![Go + Wails](https://img.shields.io/badge/Built_With-Go_%2B_Wails-00ADD8?style=for-the-badge&logo=go&logoColor=white)](https://wails.io)
[![Platforms](https://img.shields.io/badge/Windows_%7C_macOS_%7C_Linux-6366F1?style=for-the-badge)](https://github.com/CyberRhythm/ZentraDeck/releases)

[Website](https://cyberrhythm.github.io/ZentraDeck/) • [Visual Tour](#visual-tour) • [Why ZentraDeck](#why-zentradeck) • [How It Compares](#how-it-compares) • [Features](#features-in-detail) • [Post-Quantum & Security](#security--transparency) • [Roadmap](#active-development--roadmap) • [Downloads](#downloads) • [Build from Source](#build-from-source)

</div>

---

## Visual Tour

<div align="center">

<img src="docs/screenshots/demo.gif" width="880" alt="ZentraDeck Live Preview — Switching 4 UI Architectures & Live SSH Terminal Themes" />
<br/>
<sub><b>Live Preview:</b> Switching seamlessly between <b>Bento Dock</b>, <b>Cockpit</b>, <b>Atelier</b>, and <b>Original</b> architectures + live SSH terminal themes without dropping active sessions.</sub>

<br/><br/>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/01-bento-overview.png" width="100%" alt="ZentraDeck Bento Dock — Floating Pill Dock & Live Resource Gauges" />
      <br/><sub><b>Bento Dock</b> — Floating pill dock, quick server switcher & circular live gauges</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/02-cockpit-terminal.png" width="100%" alt="ZentraDeck Cockpit — IDE Server Tabs & Interactive PTY Terminal" />
      <br/><sub><b>Cockpit</b> — IDE-style top server tabs, slim icon rail & live PTY terminal</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/03-atelier-history.png" width="100%" alt="ZentraDeck Atelier — Warm Stone Daylight Studio & Forensic History" />
      <br/><sub><b>Atelier</b> — Warm stone daylight studio, segmented controls & forensic history</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/04-vault-backup.png" width="100%" alt="ZentraDeck Post-Quantum .zdvault Encrypted Server Backup & Transfer" />
      <br/><sub><b>Post-Quantum <code>.zdvault</code> Transfer</b> — CNSA 2.0 container & optional 3-factor <code>ML-KEM-1024</code> lock</sub>
    </td>
  </tr>
</table>

<img src="docs/screenshots/05-welcome-wizard.png" width="760" alt="ZentraDeck 3-Step First-Run Welcome & Setup Wizard" />
<br/>
<sub><b>3-Step Setup Wizard</b> — Pick your language, interface architecture, and SSH terminal style in seconds.</sub>

</div>

---

## Why ZentraDeck?

Managing a fleet of Linux VPS boxes shouldn't force you to pick between two extremes:

1. **Installing heavy background monitoring agents** on 512 MB / 1 GB cloud instances, opening extra firewall ports, and maintaining another Docker stack just to check server health.
2. **Running 400+ MB Electron SSH apps** that bundle an entire Chromium runtime, require cloud accounts, and lock SFTP, Snippets, UI themes, or backups behind a monthly subscription.

**ZentraDeck** is a native desktop command center written in **Go + Wails + React** that talks to your servers strictly over standard SSH & SFTP — negotiating **Post-Quantum Hybrid SSH (`mlkem768x25519-sha256`)** first on modern OpenSSH servers with optional per-server anti-downgrade enforcement. Point it at any Ubuntu, Debian, AlmaLinux, Rocky, CentOS, Fedora, Arch, or AWS EC2 server and get a **fully customizable drag-and-drop dashboard** (with 16 utility widgets and 156 per-theme transparent stickers), **4 live-switchable UI architectures** with frameless adaptive window chrome, a **Complete Docker Command Center** (live per-container CPU/RAM stats, Image Manager, 1-Click App Store & Compose YAML Editor), a standalone **Domains, Nginx & Caddy Reverse Proxy & SSL Manager**, **offline Post-Quantum `.zdvault` backups**, **Multi-Server Broadcast & Snippets**, **Security & SSL Auditing**, **Visual Cron & Timers**, **Forensic History Reports**, an **Interactive PTY Terminal with Nerd Font support**, and an **Atomic SFTP File Manager with recursive folder upload**.

> **Honest footprint note:** ZentraDeck enforces Go runtime memory limits (`GOGC=25`, `GOMEMLIMIT=14 MiB`), automatic OS working-set trimming on Windows (`EmptyWorkingSet`) including immediately after `Argon2id` key derivation, **`React.lazy` code-splitting** for UI shells, setup wizard, and heavy modules, lean offline assets, and **`WebviewGpuIsDisabled: true`** on Windows — keeping the **Go core process under ~15 MB RAM** with zero bundled Chromium per app.

**No server agent. No cloud account. Zero telemetry. 100% free and MIT-licensed.**

---

## How It Compares

Every tool has trade-offs. ZentraDeck is built for **fast, zero-agent desktop operations, live triage, multi-server command execution, security auditing, interactive SSH/PTY, and safe SFTP editing** — not as a replacement for multi-month Prometheus/Grafana time-series warehouses or cloud team sync.

| Capability | **ZentraDeck** | Electron SSH Clients *(Termius, Tabby)* | Agent Dashboards *(Netdata, Grafana)* | Web Panels *(Cockpit)* |
| :--- | :---: | :---: | :---: | :---: |
| **Zero Server Agent / No Extra Ports** | ✅ Pure SSH & SFTP | ✅ Pure SSH | ❌ Agent required | ❌ Daemon + Web Port |
| **Post-Quantum Hybrid SSH (`ML-KEM-768`) + Anti-Downgrade** | ✅ Built-in + live KEX badge | ⚠️ Varies / no strict toggle | N/A | N/A |
| **Desktop Footprint** | **<15 MB Go core** + lean OS WebView | ~300–600 MB (bundled Chromium) | Browser + Server RAM | Browser + Server RAM |
| **4 Distinct UI Architectures + Frameless Chrome + 10 Terminal Themes** | ✅ Live-switchable & synced (free) | ⚠️ Colors only / paid | ❌ Fixed | ❌ Fixed |
| **Unified Drag & Drop Dashboard Grid + 156 Per-Theme Stickers** | ✅ Every default card + 16 widgets (free) | ❌ | ⚠️ Dashboard only | ❌ |
| **Docker Live CPU/RAM Stats, Image Manager, 1-Click App Store & Compose Editor** | ✅ 18 apps + validated YAML (free) | ❌ | ❌ | ⚠️ Separate plugin |
| **Nginx & Caddy Reverse Proxy & Let's Encrypt SSL / Auto-HTTPS Manager** | ✅ `nginx -t` / `caddy validate` rollback + Auto-Renew | ❌ | ❌ | ❌ |
| **Offline Encrypted `.zdvault` Backup & Transfer** | ✅ Selective + `Argon2id` / `HKDF-SHA512` / `ML-KEM-1024` | ⚠️ Cloud sync / paid | ❌ | ❌ |
| **Multi-Server Broadcast & Snippets Vault** | ✅ 23 built-in + custom (free) | ⚠️ Often paywalled (Termius) | ❌ | ❌ |
| **Security & SSL Audit + Visual Cron/Timers** | ✅ 1-click SSH/PQ audit & Cron UI | ❌ | ⚠️ Separate plugins | ⚠️ Partial |
| **Server History & Forensic Reports** | ✅ `sysstat`/`journald` + `.md`/`.txt` export | ❌ | ✅ Weeks/months TSDB | ⚠️ Basic / PCP plugin |
| **Interactive PTY Terminal + Nerd Fonts + Inline Snippets & Docker Shell** | ✅ Full `@xterm/xterm` PTY + Nerd Font fallback | ✅ Rich PTY | ❌ | ✅ Web terminal |
| **SFTP File Manager, Recursive Folder Upload & Atomic Config Editor** | ✅ Atomic writes + folder uploads + path guards | ⚠️ Often paywalled (Termius) | ❌ | ⚠️ Plugin |
| **System Tray & Native OS Alerts** | ✅ Per-server thresholds | ❌ | ✅ Web/Webhook alerts | ❌ |
| **CI-Audited Zero Telemetry** | ✅ Automated pre-release gate | ⚠️ Cloud-first / telemetry | ⚠️ Varies | ✅ Local |
| **OS Keychain + Write-Only Local Vault** | ✅ Never exposed to UI | ⚠️ Often readable / cloud-synced | N/A | N/A |
| **Per-Server SOCKS5 Proxy** | ✅ Built-in (free) | ⚠️ Paid / plugin | ❌ | ❌ |
| **Simple & Pro UI Modes (Free)** | ✅ Free toggle | ❌ Paid tiers | ❌ Complex setup | ⚠️ Fixed UI |
| **11 Languages (100% Complete + RTL)** | ✅ Every shell, module, tooltip & report | ❌ Mostly English | ❌ | ⚠️ Partial |

---

## Features in Detail

### 1. Four Live-Switchable UI Architectures, Frameless Titlebar & Setup Wizard
Tailor your entire command center — navigation, window chrome, cards, modals, and dashboard layout — and switch architectures live **without disconnecting active SSH PTY sessions**:
- **Bento Dock (Default):** No fixed sidebar; floating bottom pill dock, quick top server switcher, circular live resource gauges, and matte obsidian modular tiles with electric lime accents.
- **Cockpit:** IDE-style top server tab strip, compact vertical icon rail, live bottom telemetry status bar, crisp `2px` flat controls, and dense engineering readouts with tactical amber accents.
- **Atelier:** Calm warm-stone & ivory daylight studio with centered segmented controls, searchable online/offline server groups, and deep pine teal accents.
- **Original:** The classic dark glass sidebar and topbar workspace preserved in full.
- **Frameless Adaptive Titlebar:** Custom window chrome matching every active UI shell with native drag/double-click maximize, live server/fleet telemetry summary, quick snow preview, and clickable version shortcut.
- **Persistent Server Drag-Reorder & Collapsible Groups:** Reorder servers freely via drag-and-drop across every shell and Fleet Overview, and organize hosts into collapsible groups with live `online/total` counters and a 9-preset localized Smart Group Picker.
- **3-Step Setup Wizard:** Pick your language, interface architecture, and live SSH terminal style on first run — or reopen anytime from **Settings → Appearance**.

### 2. Unified Drag & Drop Workspace, 16 Utility Widgets & 156 Per-Theme Stickers
Make every Overview and Fleet dashboard truly yours with zero-lag offline personalization:
- **Unified 12-Column Drag & Drop Grid:** Reorder, resize (`S / M / L / Full`), hide, or restore **every default Overview & Fleet card** (`Server Identity & Health`, `Live Resource Gauges`, `CPU Trend`, `Network I/O & Open Ports`, `Docker & Systemd Summary`, `Top Active Processes`, `Storage Volumes`, `Fleet Summary KPIs`, and `Fleet Server Cards`) right alongside extra widgets.
- **16 Live Utility Widgets:** Add `Quick Control Deck`, `Sticky Desk Note`, `Live Clock & Pulse`, `World Server Clocks` (UTC, Tehran, London, New York, Tokyo), `Docker Quick Pulse`, `Security & Firewall Shield`, `Fleet Health Radar`, `Latency & Ping Meter`, `Memory & Swap Breakdown`, `CPU Load Average`, `Systemd Services Pulse`, `Host Hardware & OS Specs`, `Disk Space Watchdog`, `Focus & Deploy Timer` (interactive 25m / 5m Pomodoro), `Ops Task Checklist` (persistent), and `Navigation Dock Shortcuts`.
- **156 Transparent SVG Stickers (12 Categories + Search):** Decorate your workspace with die-cut, zero-background vector stickers — drag anywhere, resize (`+ / -`), and rotate directly on screen. Includes **Anime & Manga**, **Cute & Pastel**, **Cars & Gaming**, **Pets & Animals**, **Dev & Cyber**, **Desk & Holiday**, and regional cultural packs for **Iran & Persia**, **Japan**, **Korea**, **China**, **Europe**, and **World & Tropical** with instant keyword search.
- **Per-Theme Sticker Layouts + Shared Toggle:** Each UI architecture keeps its own independent sticker positions so switching themes never causes overlaps, plus a 1-click **Per-Theme / Shared** toggle and **Copy to All Themes** button.
- **Holiday Snowfall & Offline Seasonal Icon:** Optional GPU-light snowfall after 30 seconds of idle time (mouse movement doesn't interrupt it; click to dismiss) and a 100% offline 30-day seasonal icon cycle (Santa Hat / Snowy / Classic) in both the app chrome and system tray.

### 3. Post-Quantum `.zdvault` Encrypted Backup & 3-Factor `ML-KEM-1024` Transfer
Safely archive or migrate your server inventory between machines with zero cloud dependency and CNSA 2.0-aligned offline cryptography:
- **Selective Per-Server Export:** Choose exact real servers via **Select all / Clear** (demo sandbox nodes are excluded automatically) and select the output path through the native save dialog.
- **Strong Password Policy:** Enforces at least 10 characters combining uppercase, lowercase, a digit, and a special symbol — paired with a live 5-step strength meter.
- **CNSA 2.0-Aligned Binary Container (`.zdvault`):**
  - **Password-Only Mode (`0x01`):** Domain-separated `HMAC-SHA512` password binding → memory-hard **`Argon2id`** (`t=3, m=32 MiB, p=4`, 256-bit CSPRNG salt) → **`HKDF-SHA512`** key derivation → **`AES-256-GCM`** with full binary header authentication (AAD).
  - **Optional 3-Factor Hybrid Mode (`0x02`, NIST FIPS 203 `ML-KEM-1024`):** Uses Go's standard library **`crypto/mlkem`** to generate an offline PEM keypair — a public encapsulation key (`.zdpub`) for sealing backups and a private recovery seed (`.zdkey`, `0600` permissions) for decryption, tagged with a SHA-512 fingerprint. The final AES-256-GCM key is derived via `HKDF-SHA512(Argon2id(password) || ML-KEM-1024 shared secret)`, and the entire 1568-byte KEM ciphertext is bound into GCM AAD. Decryption strictly requires all three factors (`.zdvault` file + password + `.zdkey` recovery key), protecting cold/cloud backups even if a vault file and password are compromised separately.
- **Automatic Format Detection & Backwards Compatibility:** Pre-decryption header inspection automatically detects container format and whether a `.zdkey` recovery file is required. Legacy binary `.zdvault` and base64 `.zdsv` backups remain fully readable on import and safely merge into your local inventory without overwriting existing local secrets when omitted.

### 4. Multi-Server Broadcast & Snippets Vault
- **Snippets Vault:** Save, rename, categorize, and reuse your own SSH commands alongside **23 built-in commands** across **System**, **Storage**, **Network**, **Docker**, **Security**, **Logs**, and **Updates** — each with localized plain-language explanations (renames of built-in snippets persist across reloads).
- **Multi-Server Broadcast:** Run a single SSH command across multiple selected servers simultaneously with per-server output cards, one-click copy, and **destructive-command safety warnings** (`rm`, `reboot`, `shutdown`, `mkfs`).

### 5. Server History & Forensic Reports (`.md` / `.txt`)
- **Historical Trends & Crash Timelines:** Inspect historical CPU, RAM, Swap, Disk I/O Wait, Host CPU Steal, Load Average, and Network metrics via optional zero-daemon `sysstat` alongside native `journald`/`wtmp` reboot (accurate boot timestamps via `last -x -F`), crash, and OOM timelines.
- **Automated Diagnostics & Stability Score:** Surfaces root-cause findings automatically with an executive Stability Score.
- **One-Click Localized Export:** Save executive or full forensic reports directly to disk in automatic per-server subfolders (`.md` or `.txt`), formatted in your active interface language with configurable export path and format in Settings.

### 6. 1-Click Security & SSL Audit + Visual Cron & Systemd Timers
- **Agentless Security Scoring:** Audits SSH root/password policies, **Post-Quantum SSH readiness (`OpenSSH 9.9+` / `mlkem768x25519-sha256` capability)**, Fail2ban, host firewall (UFW/Firewalld/nftables/iptables), pending security updates, and **local SSL certificate expiry (`<30d` alerts via `openssl`)** — complete with "Why this matters" explanations and copyable remediation commands.
- **Visual Cron Job Manager & Systemd Timers:** Create, edit (hydrating existing schedules cleanly), toggle, and delete Cron jobs visually without memorizing cron syntax (with an optional raw expression toggle), plus a read-only **Systemd Timers** viewer with clear descriptions.

### 7. Interactive PTY Terminal, 10 Live Themes, Nerd Fonts & Docker Container Shell
Run full terminal UIs directly inside ZentraDeck without switching to an external SSH client:
- **Full Interactive PTY (`@xterm/xterm`):** Supports `htop`, `vim`, `nano`, `sudo`, full ANSI colors, live resize sync, fullscreen mode (`F11`), font zoom (`Ctrl +/-`), right-click smart copy/paste, and `^C` interrupt.
- **In-Terminal Snippets Popover:** Access your saved command snippets directly from the live PTY toolbar with real-time search, one-click **Insert** (populate the prompt without executing), one-click **Run**, and inline quick-add creation without leaving your active shell session.
- **10 Live Palettes, Offline Fonts & Nerd Font Fallback:** Switch instantly between `Original`, `Dracula`, `Tokyo Night`, `One Dark Pro`, `Catppuccin Mocha`, `Monokai Pro`, `Nord`, `Gruvbox Dark`, `Solarized Dark`, and `Paper Light` without disconnecting SSH — paired with offline-bundled **`JetBrains Mono`**, **`Geist Mono`**, **`IBM Plex Mono`**, and **`Fira Code`**, a **lazy-loaded Nerd Font fallback** for Powerline/Starship/Oh-My-Zsh glyphs, a sanitized **custom system font** option, live font size slider, and **`Bar` / `Block` / `Underline`** cursor styles.
- **One-Click Docker Shell:** Jump straight into any running container's interactive shell from the Docker tab and switch back to the host shell anytime.
- **Active Shell Security Badge:** Any server with a live background shell shows a green **`PTY`** / **`SSH`** badge so open root/SSH sessions are never forgotten.
- **Quick Command Runner & Presets:** Switch anytime to the streaming command runner with 5 categorized preset groups (**System**, **Memory & Disk**, **Network**, **Updates**, **Logs**), localized hover tooltips, command history (`↑`/`↓`), and a per-server Stop button.

### 8. Hardened SFTP File Manager, Recursive Folder Upload & Atomic Quick Editor
Edit remote `.env`, `nginx.conf`, or `docker-compose.yml` files safely over SSH without opening FileZilla or WinSCP:
- **Recursive Folder Upload:** Upload entire local folders over SFTP while automatically preserving nested directory structures on the remote server.
- **Atomic POSIX Writes & Local Auto-Backups:** Config saves are written to a temporary file first and atomically renamed while preserving original file permissions — preventing corrupted or half-written configs if your connection drops mid-save, with configurable local restore snapshots created automatically before edits.
- **Pro Quick Editor:** Includes synchronized Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), Find & Replace (`Ctrl+F`), Word Wrap, Copy All, Font Zoom (`Ctrl +/-`), Fullscreen (`F11`), and an unsaved-changes guard.
- **Built for High Latency:** Reuses multiplexed persistent SFTP channels (with a 90-second idle reaper and bounded buffers) and single-round-trip directory listing with clean symlink handling.
- **Safety Guards:** Blocks accidental deletion or renaming of critical Linux paths (`/`, `/etc`, `/etc/ssh`, `/etc/passwd`, `/boot`, `/usr`, etc.) and prevents opening binary, device, or oversized (>512 KB) files in the text editor.

### 9. System Tray Background Mode & Native Desktop Alerts
- **Quiet Background Monitoring:** Minimize ZentraDeck to the system tray (Windows & Linux) while keeping an eye on your servers with minimal idle memory, and exit cleanly on macOS when the tray is unavailable.
- **Per-Server Custom Alert Rules:** Set independent **CPU**, **RAM**, **Disk**, and **Offline** thresholds per server and receive native OS desktop notifications (with **2-strike outage debouncing** so brief ping spikes never cause false alarms).

### 10. Per-Server Workspace Isolation
- **Instant (`0ms`) Context Switching:** Each server independently remembers its active tab, live PTY session, and cached SFTP directory path without reloading when you switch back.
- **Safe First Entry:** Opening a server for the first time always lands safely on **Overview** rather than dropping you straight into a live shell or file manager.

### 11. Post-Quantum Hybrid SSH, Per-Server SOCKS5 Proxy & `~/.ssh/config` Import
- **Post-Quantum Hybrid Key Exchange (`mlkem768x25519-sha256`):** Prioritized first in ZentraDeck's SSH KEX proposal list on every connection (including host-key probes) to defend live SSH traffic against *Harvest-Now, Decrypt-Later (HNDL)* capture, while gracefully negotiating `curve25519-sha256` on older servers.
- **Per-Server Anti-Downgrade Toggle (`Require Post-Quantum SSH`):** Restricts SSH `KeyExchanges` exclusively to `mlkem768x25519-sha256` on selected hosts so a network attacker or server misconfiguration cannot silently downgrade the handshake to classical KEX. Supported out-of-the-box on **OpenSSH 9.9+** (Ubuntu 25.04+/26.04 LTS, Debian 13 Trixie, Fedora, Arch Linux).
- **Live KEX Visibility:** Every UI architecture displays a real-time **`PQ · ML-KEM-768`** or **`Classic SSH`** indicator with negotiated KEX and OpenSSH server banner details.
- **Flexible Auth, SOCKS5 & Config Import:** Connect via **Password** or **SSH Private Key** (`.pem`/`.key` picker or direct paste, with optional passphrase), route individual servers through a per-server **SOCKS5 proxy**, or import hosts directly from `~/.ssh/config`.

### 12. OS Keychain Vault (`AES-256-GCM`), SSH TOFU & One-Click Privacy Mode
- **OS Keychain + AES-256-GCM:** Credentials are encrypted locally with a 256-bit master key stored in your **OS Keychain** (Windows Credential Manager, macOS Keychain, or Linux Secret Service).
- **Strict Write-Only Secrets:** Passwords, SSH private keys, and proxy credentials are **never sent back to the frontend UI** — even DevTools cannot inspect saved secrets.
- **SSH Host Key Verification (`known_hosts` + TOFU):** Pins host keys on first connection, immediately blocks mismatched keys with a clean localized SHA-256 fingerprint warning to prevent MITM attacks, and offers one-click host key replacement for intentionally rebuilt servers.
- **One-Click Privacy Mode:** Mask all IP addresses and usernames across the entire UI (including export selectors) instantly for screenshots or screen shares.

### 13. Complete Docker Command Center, Live Container Stats & 1-Click App Store
Manage containers, images, and Compose stacks without leaving ZentraDeck:
- **Per-Container CPU & RAM Monitoring:** Live container-level CPU and memory telemetry directly inside the Docker panel to spot resource-hungry workloads immediately.
- **Categorized Containers & Image Manager:** Auto-classifies containers by workload and Compose stack, inspects exact image usage (`In Use / Unused / Dangling`), and provides one-click **Pull**, **Prune**, and safe container/image removal (`-f` / `-v`) with live CLI previews.
- **1-Click Docker App Store:** Deploy 18 curated self-hosted apps (Nginx Proxy Manager, Caddy, Traefik, PostgreSQL, Redis, MariaDB, MongoDB, Uptime Kuma, Dozzle, Grafana, Portainer, n8n, Gitea, Vaultwarden, FileBrowser, Memos, AdGuard Home, WireGuard Easy) directly into `/opt/zentradeck-stacks/<name>`.
- **Compose YAML Editor & Pull & Recreate:** Syntax-highlighted YAML editor with automatic `.zentra.bak` backup, `docker compose config -q` validation (auto-revert on error), 1-click **Pull & Recreate**, and an automatic **1-Click Docker Engine Installer**.

### 14. Standalone Domains, Nginx & Caddy Proxy & SSL Manager
Dedicated top-level **Domains & SSL** tab across all 4 UI architectures:
- **Safe Reverse Proxy Manager:** Create, toggle, and delete Nginx sites with mandatory `nginx -t` validation and automatic rollback before reload, WebSocket support, and a direct **Attach Domain** shortcut from Docker containers.
- **SSL Expiry Countdown & Per-Domain Auto-Renew:** Color-coded expiration countdowns for every Let's Encrypt certificate, 1-click **Issue / Renew SSL** via Certbot, per-domain **Auto-Renew** switches (`/etc/letsencrypt/renewal/<domain>.conf`), and a 1-click Nginx + Certbot installer.
- **Native Caddy Reverse Proxy & Auto-HTTPS:** Manage **Caddy** side by side with Nginx via an integrated engine switcher, featuring automatic Caddy runtime detection, `/etc/caddy/Caddyfile` block parsing, Auto-HTTPS indicators, and a 1-click Caddy installer (`apt`, `dnf`, `pacman`).
- **Validated Caddy Configuration & Rollback:** Adding or removing Caddy sites automatically writes `.zentra.bak` backups, enforces mandatory `caddy validate` verification before reload, and rolls back safely on any validation error.

### 15. Fleet Overview, Task Manager, Systemd, Upgraded Logs Modal & Ports
- **Fleet Overview & Health Score (0–100):** Monitor online/offline status, latency, uptime, Docker counts, firewall status, and live CPU/RAM/Network/Storage charts across your entire fleet.
- **Sortable Live Task Manager:** Pulls and merges top CPU and top RAM processes with localized Linux process descriptions; sort live by CPU %, RAM %, PID, or Command, with `SIGTERM` / `SIGKILL` controls in Pro Mode (PID 1 protected).
- **Systemd & Upgraded Logs Modal:** Start, stop, restart, and inspect `docker logs` / `journalctl` output in an upgraded modal with **Auto Line-Wrap**, **Copy All**, **Fullscreen Expansion**, and clean **LTR formatting**.
- **Open Ports & Firewall Inspector:** Inspect listening TCP/UDP ports (`ss -tulnp`), bound processes, and **UFW / firewalld** status.
- **Simple Mode & Pro Mode (Both Free):** Toggle cleanly between everyday essentials and deep operator controls with zero paywalls.

### 16. 100% Complete Localization Across 11 Languages (+ Persian RTL)
Every module — including all 4 UI architectures, Setup Wizard, customizable widgets & stickers, Docker Command Center & 18-app Store, Compose Editor, Domains & SSL (Nginx & Caddy), localized preset server groups (preserving custom group names), `.zdvault` Backup & Transfer, Broadcast & Snippets, Security & Cron, History & Exported Reports, Alerts, Interactive PTY, SFTP/Editor, opt-in Update Checker, and Linux process/service tooltips — is **100% translated** across all 11 languages, including full **Persian (`فارسی`) RTL** with offline-bundled **Vazirmatn** (zero external CDN requests):

| Language | Native Name | Code | Layout |
| :--- | :--- | :---: | :---: |
| **English** | English | `en` | LTR |
| **Persian** | فارسی *(offline Vazirmatn)* | `fa` | **RTL** |
| **Chinese (Simplified)** | 简体中文 | `zh` | LTR |
| **Portuguese** | Português | `pt` | LTR |
| **Spanish** | Español | `es` | LTR |
| **German** | Deutsch | `de` | LTR |
| **French** | Français | `fr` | LTR |
| **Japanese** | 日本語 | `ja` | LTR |
| **Russian** | Русский | `ru` | LTR |
| **Korean** | 한국어 | `ko` | LTR |
| **Indonesian** | Bahasa Indonesia | `id` | LTR |

### 17. Interactive Live Demo Sandbox
Explore 3 simulated Linux nodes (`Web`, `Database`, `Edge Gateway`) offline with zero credentials — switch live between all 4 UI architectures and 10 terminal themes, rearrange widgets and stickers, inspect both Post-Quantum (`OpenSSH 10.2 / Debian 13`) and Classic (`OpenSSH 9.6`) SSH indicators and audits, test the 1-Click Docker App Store, Compose YAML Editor, Domains & SSL manager (both Nginx and Caddy Auto-HTTPS sites), Systemd actions, and SFTP editor, run commands, and trigger **Simulate Outage** to see alerts in action.

---

## Active Development & Roadmap

**ZentraDeck is actively developed, and with every update we strive to add more practical, community-requested features** — while keeping the application lightweight, local-first, zero-telemetry, and 100% free.

Planned highlights for upcoming releases include:
- **Multi-Pane Split PTY Terminals:** Run side-by-side interactive SSH terminals across multiple servers in a single workspace.
- **SSH Jump Host (`ProxyJump`) & Bastion Chaining:** Reach private VPC and internal servers through multi-hop SSH bastions effortlessly.
- **Custom Shell Probe Widgets:** Pin user-defined shell commands and live output widgets directly alongside the built-in draggable workspace grid.
- **Continuous Feature Expansion:** More operator tools, security checks, and workflow improvements driven directly by your GitHub Issues and feedback.

---

## Security & Transparency

### Post-Quantum Cryptography Architecture (Auditable Spec)
ZentraDeck relies exclusively on Go's standard library (`crypto/mlkem`, `crypto/hkdf`, `crypto/sha512`, `crypto/aes`, `crypto/cipher`) and `golang.org/x/crypto` (`ssh`, `argon2`) — zero unvetted third-party cryptographic wrappers:

| Layer | Primitives & Wire Spec | Security Goal | Source & Scope |
| :--- | :--- | :--- | :--- |
| **SSH Transport KEX** | `mlkem768x25519-sha256` prioritized first; optional strict anti-downgrade (`requirePostQuantum`) | Defends SSH session confidentiality against *Harvest-Now, Decrypt-Later* capture | `pq_ssh.go`, `app.go` — requires **OpenSSH 9.9+** on target server; automatic `curve25519-sha256` fallback on older distros unless strict mode is enabled |
| **`.zdvault` Export (Mode `0x01`)** | `HMAC-SHA512` domain binding → `Argon2id` (`t=3, m=32 MiB, p=4`, 32B salt) → `HKDF-SHA512` → `AES-256-GCM` + header AAD | CNSA 2.0-aligned offline password vault with zero plaintext leakage | `export_import.go` — intermediate key slices wiped via Go `clear()` and process memory trimmed post-KDF |
| **`.zdvault` 3-Factor Hybrid (Mode `0x02`)** | `NIST FIPS 203 ML-KEM-1024` (`.zdpub` / `.zdkey`) combined with `Argon2id` secret inside `HKDF-SHA512`; 1568B KEM ciphertext authenticated in GCM AAD | Requires `.zdvault` + strong password + offline `.zdkey` recovery file to decrypt | `export_import.go`, `export_import_test.go` — tampering with any header byte, mode byte, or KEM ciphertext fails GCM authentication |
| **Release Integrity** | `SHA512SUMS.txt` (CNSA 2.0-aligned) + `SHA256SUMS.txt` | Verifiable artifact integrity for all 16 platform builds | `.github/workflows/release.yml` |

> **Explicit Threat-Model Boundary:** Post-Quantum SSH in ZentraDeck secures **key exchange and session confidentiality** (`mlkem768x25519-sha256`). SSH host-key pinning (TOFU) and user authentication keys continue to use standard OpenSSH signature algorithms (`Ed25519`, `ECDSA`, `RSA`), as OpenSSH does not yet standardize post-quantum host/user signatures.

### Automated Pre-Release Security & Zero-Telemetry Gate
Every GitHub Actions release must pass the **`Pre-Release Security & Zero-Telemetry Audit`** job before any binary is built or published:
- **Zero-Telemetry Static Check:** Fails the build if any forbidden outbound HTTP client (`net/http`, `fetch`, `axios`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`) or dangerous DOM sink (`eval`, `innerHTML`, `dangerouslySetInnerHTML`) exists in source code (only the strictly manual, opt-in read-only `GET` GitHub Releases version check in `v09_features.go` is allowed — zero background traffic, zero user data sent).
- **Vulnerability Scanning & Tests:** Runs `go vet`, **`go test`** (including Post-Quantum KEX, `ML-KEM-1024` 3-factor round-trip, tamper-detection, and legacy vault compatibility suites), **`govulncheck`** (on the latest patched stable Go toolchain), and **`npm audit --omit=dev --audit-level=high`**.
- **Cryptographic Integrity:** Generates both **`SHA512SUMS.txt`** and **`SHA256SUMS.txt`** for every release artifact.
- **Hardened Local Storage & Vault Exports:** Enforces `0600` / `0700` file permissions on encrypted credentials, `.zdkey` recovery keys, `.zdvault` binary exports, SSH known hosts, SFTP backups, snippets, and exported reports, while Windows toast notifications invoke the explicit `System32` PowerShell binary with XML-escaped, Base64-encoded payloads.

### Zero Data Collection Guarantee
- **No telemetry, no analytics, no tracking, and no crash reporters.**
- **No cloud sync or external servers** — inventory, credentials, and settings stay 100% local on your machine.
- **Zero background outbound connections** — ZentraDeck connects only to the SSH servers (and optional SOCKS5 proxies) you explicitly configure, plus an optional strictly manual **Check for Updates** button in **Settings → About** that performs a read-only GitHub Releases lookup only when clicked.

### Read-Only Telemetry Commands
Every metric poll runs a single read-only shell block over your encrypted SSH session using standard Linux utilities:
- System & CPU: `hostname`, `/etc/os-release`, `uname -r`, `/proc/uptime`, `/proc/stat`, `nproc`, `/proc/loadavg`
- Memory, Disk & Network: `/proc/meminfo`, `df -kP`, `/proc/net/dev`
- Operations & Security: `ps`, `systemctl`, `ss -tulnp`, `ufw` / `firewall-cmd`, `sshd -V` / `ssh -V` (for PQ readiness audit), `openssl` (for local SSL audit), `sar` / `journalctl` (on-demand history), and `docker ps -a` / `docker stats --no-stream` (only if `docker` exists)

Active actions (`systemctl`, `docker`, `docker compose`, `nginx`, `caddy`, `certbot`, `kill`, `reboot`, PTY, SFTP, Broadcast, Cron) only run when you explicitly trigger them, and destructive actions always require confirmation.

---

## Downloads

All **16 versioned release packages + `SHA512SUMS.txt` & `SHA256SUMS.txt`** are audited and built automatically via GitHub Actions on every release:

| Platform | Architectures | Packages |
| :--- | :--- | :--- |
| **Windows** | `amd64`, `arm64` | Installer (`.exe` NSIS), Portable (`.zip`) |
| **macOS** | Universal (`Apple Silicon` + `Intel`) | Installer (`.dmg`), Portable (`.zip`) |
| **Linux (Universal)** | `amd64`, `arm64` | `.AppImage`, Portable (`.tar.gz`) |
| **Debian / Ubuntu / Mint / Pop!_OS** | `amd64`, `arm64` | `.deb` |
| **Fedora / RHEL / Rocky / openSUSE** | `amd64`, `arm64` | `.rpm` |
| **Arch / Manjaro / EndeavourOS** | `amd64`, `arm64` | `.pkg.tar.zst` |

👉 **[Download the latest release here](https://github.com/CyberRhythm/ZentraDeck/releases)**

### Verify Release Checksums (`SHA-512` / `SHA-256`)
```bash
# Recommended (CNSA 2.0-aligned SHA-512)
sha512sum -c SHA512SUMS.txt --ignore-missing

# Classic SHA-256
sha256sum -c SHA256SUMS.txt --ignore-missing
```

### Note on Unsigned Binaries (Windows SmartScreen & macOS Gatekeeper)
ZentraDeck is an independent, free open-source project and binaries are currently **not code-signed** with a paid EV / Apple Developer certificate:
- **Windows (SmartScreen):** Click **More info** → **Run anyway**.
- **macOS (Gatekeeper):** Open **System Settings → Privacy & Security → Open Anyway**, or run:
```bash
xattr -cr /Applications/ZentraDeck.app
```
- **Prefer to verify or compile yourself?** Check `SHA512SUMS.txt` / `SHA256SUMS.txt` or build from source in minutes below.

---

## Build from Source

### Prerequisites
- [Go 1.24+](https://go.dev/dl/) *(required for standard-library `crypto/mlkem` and `crypto/hkdf`)*
- [Node.js 22+](https://nodejs.org/)
- [Wails CLI v2](https://wails.io/docs/gettingstarted/installation)
- **Linux only (Debian/Ubuntu 24.04+):**
```bash
sudo apt-get install -y libgtk-3-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev pkg-config
```

### Build Commands
```bash
git clone https://github.com/CyberRhythm/ZentraDeck.git
cd ZentraDeck

# Run with hot reload
wails dev

# Build native production binary (Windows / macOS)
wails build -clean

# Build native production binary (Linux with WebKit2GTK 4.1)
wails build -clean -tags webkit2_41
```

---

## Support & Contributing

ZentraDeck is built and maintained independently — free forever, with no ads or locked features.
- ⭐ **Star this repository** if ZentraDeck earns a spot in your toolkit.
- 🐛 **Issues & PRs** are always welcome — whether it's a bug fix, distro packaging tweak, or an extra language translation.
- ❤️ Optional crypto support is available directly inside the app via **Support ZentraDeck**.

---

## License

Released under the [MIT License](LICENSE).
