<div align="center">

<img src="build/appicon.png" width="108" alt="ZentraDeck Icon" />

# ZentraDeck

**Ultra-light, zero-telemetry Linux server command center over plain SSH — Complete Docker Command Center & 1-Click App Store, Compose YAML Editor, Standalone Domains / Nginx Proxy & SSL Manager, 4 Live-Switchable UI Architectures, 10 Live SSH Terminal Themes, Exclusive `.zdvault` Encrypted Backup & Transfer, Multi-Server Broadcast & Snippets Vault, Security & SSL Audit, Visual Cron & Timers, Forensic History Reports, Interactive PTY Terminal, and Atomic SFTP Editor in a <15 MB Go core.**

[![Latest Release](https://img.shields.io/github/v/release/CyberRhythm/ZentraDeck?style=for-the-badge&color=06B6D4&label=Download)](https://github.com/CyberRhythm/ZentraDeck/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)
[![Go + Wails](https://img.shields.io/badge/Built_With-Go_%2B_Wails-00ADD8?style=for-the-badge&logo=go&logoColor=white)](https://wails.io)
[![Platforms](https://img.shields.io/badge/Windows_%7C_macOS_%7C_Linux-6366F1?style=for-the-badge)](https://github.com/CyberRhythm/ZentraDeck/releases)

[Website](https://cyberrhythm.github.io/ZentraDeck/) • [Visual Tour](#visual-tour) • [Why ZentraDeck](#why-zentradeck) • [How It Compares](#how-it-compares) • [Features](#features-in-detail) • [Roadmap](#active-development--roadmap) • [Security & Audits](#security--transparency) • [Downloads](#downloads) • [Build from Source](#build-from-source)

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
      <img src="docs/screenshots/04-vault-backup.png" width="100%" alt="ZentraDeck Exclusive .zdvault Encrypted Server Backup & Transfer" />
      <br/><sub><b>Encrypted <code>.zdvault</code> Transfer</b> — Selective server export & strong password vault</sub>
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

**ZentraDeck** is a native desktop command center written in **Go + Wails + React** that talks to your servers strictly over standard SSH & SFTP. Point it at any Ubuntu, Debian, AlmaLinux, Rocky, CentOS, Fedora, Arch, or AWS EC2 server — you get a **Complete Docker Command Center** (Image Manager, 1-Click App Store & Compose YAML Editor), a standalone **Domains, Nginx Reverse Proxy & SSL Manager**, **4 distinct live-switchable UI architectures**, **10 live SSH terminal themes**, **exclusive offline `.zdvault` encrypted server backup & transfer**, live fleet telemetry, **Multi-Server Broadcast & Snippets Vault**, **1-Click Security & SSL Auditing**, **Visual Cron & Systemd Timers**, **Server History & Forensic Reports**, a full **Interactive PTY Terminal & Docker Shell**, an **Atomic SFTP File Manager & Quick Editor**, **System Tray alerts**, Systemd controls, a sortable Task Manager, and open-port inspection in seconds.

> **Honest footprint note:** ZentraDeck enforces Go runtime memory limits (`GOGC=25`, `GOMEMLIMIT=14 MiB`), automatic OS working-set trimming on Windows (`EmptyWorkingSet`) including immediately after `Argon2id` key derivation, **`React.lazy` code-splitting** for UI shells, setup wizard, and heavy modules, lean offline assets, and **`WebviewGpuIsDisabled: true`** on Windows — keeping the **Go core process under ~15 MB RAM** with zero bundled Chromium per app.

**No server agent. No cloud account. Zero telemetry. 100% free and MIT-licensed.**

---

## How It Compares

Every tool has trade-offs. ZentraDeck is built for **fast, zero-agent desktop operations, live triage, multi-server command execution, security auditing, interactive SSH/PTY, and safe SFTP editing** — not as a replacement for multi-month Prometheus/Grafana time-series warehouses or cloud team sync.

| Capability | **ZentraDeck** | Electron SSH Clients *(Termius, Tabby)* | Agent Dashboards *(Netdata, Grafana)* | Web Panels *(Cockpit)* |
| :--- | :---: | :---: | :---: | :---: |
| **Zero Server Agent / No Extra Ports** | ✅ Pure SSH & SFTP | ✅ Pure SSH | ❌ Agent required | ❌ Daemon + Web Port |
| **Desktop Footprint** | **<15 MB Go core** + lean OS WebView | ~300–600 MB (bundled Chromium) | Browser + Server RAM | Browser + Server RAM |
| **4 Distinct UI Architectures + 10 Terminal Themes** | ✅ Live-switchable (free) | ⚠️ Colors only / paid | ❌ Fixed | ❌ Fixed |
| **Docker Image Manager, 1-Click App Store & Compose Editor** | ✅ 18 apps + validated YAML (free) | ❌ | ❌ | ⚠️ Separate plugin |
| **Nginx Reverse Proxy & Let's Encrypt SSL Manager** | ✅ `nginx -t` rollback + per-domain Auto-Renew | ❌ | ❌ | ❌ |
| **Offline Encrypted `.zdvault` Backup & Transfer** | ✅ Selective + Argon2id / GCM | ⚠️ Cloud sync / paid | ❌ | ❌ |
| **Multi-Server Broadcast & Snippets Vault** | ✅ 23 built-in + custom (free) | ⚠️ Often paywalled (Termius) | ❌ | ❌ |
| **Security & SSL Audit + Visual Cron/Timers** | ✅ 1-click SSH audit & Cron UI | ❌ | ⚠️ Separate plugins | ⚠️ Partial |
| **Server History & Forensic Reports** | ✅ `sysstat`/`journald` + `.md`/`.txt` export | ❌ | ✅ Weeks/months TSDB | ⚠️ Basic / PCP plugin |
| **Interactive PTY Terminal + Docker Shell** | ✅ Full `@xterm/xterm` PTY | ✅ Rich PTY | ❌ | ✅ Web terminal |
| **SFTP File Manager & Config Editor** | ✅ Atomic writes + auto-backups + path guards | ⚠️ Often paywalled (Termius) | ❌ | ⚠️ Plugin |
| **System Tray & Native OS Alerts** | ✅ Per-server thresholds | ❌ | ✅ Web/Webhook alerts | ❌ |
| **CI-Audited Zero Telemetry** | ✅ Automated pre-release gate | ⚠️ Cloud-first / telemetry | ⚠️ Varies | ✅ Local |
| **OS Keychain + Write-Only Local Vault** | ✅ Never exposed to UI | ⚠️ Often readable / cloud-synced | N/A | N/A |
| **Per-Server SOCKS5 Proxy** | ✅ Built-in (free) | ⚠️ Paid / plugin | ❌ | ❌ |
| **Simple & Pro UI Modes (Free)** | ✅ Free toggle | ❌ Paid tiers | ❌ Complex setup | ⚠️ Fixed UI |
| **11 Languages (100% Complete + RTL)** | ✅ Every shell, module, tooltip & report | ❌ Mostly English | ❌ | ⚠️ Partial |

---

## Features in Detail

### 1. Four Live-Switchable UI Architectures & 3-Step Setup Wizard
Tailor your entire command center — navigation, button geometry, cards, modals, and dashboard layout — and switch architectures live **without disconnecting active SSH PTY sessions**:
- **Bento Dock (Default):** No fixed sidebar; floating bottom pill dock, quick top server switcher, circular live resource gauges, and matte obsidian modular tiles with electric lime accents.
- **Cockpit:** IDE-style top server tab strip, compact vertical icon rail, live bottom telemetry status bar, crisp `2px` flat controls, and dense engineering readouts with tactical amber accents.
- **Atelier:** Calm warm-stone & ivory daylight studio with centered segmented controls, searchable online/offline server groups, and deep pine teal accents.
- **Original:** The classic dark glass sidebar and topbar workspace preserved in full.
- **Full Surface Synchronization:** Every internal panel, Fleet Overview, Broadcast & Snippets modal, Settings modal, SFTP editor, and alert popover automatically adapts to your active UI architecture.
- **3-Step Setup Wizard:** Pick your language, interface architecture, and live SSH terminal style on first run — or reopen the wizard anytime from **Settings → Appearance**.

### 2. Exclusive Offline Encrypted `.zdvault` Backup & Transfer
Safely back up or migrate your server inventory between computers with zero cloud servers:
- **Selective Per-Server Export:** Pick exactly which real servers to include with **Select all / Clear** controls (demo sandbox servers are excluded automatically) and choose the exact output destination via native save dialog.
- **Strong Password Policy:** Enforces at least 10 characters combining uppercase, lowercase, a digit, and a special symbol — paired with a live 5-step strength meter and clear recovery guidance.
- **ZentraDeck-Exclusive Binary Container (`.zdvault`):** Sealed in a non-text binary format using internal domain-key `HMAC-SHA256` binding, **`Argon2id`** (`t=3, m=32 MiB, p=4`), and **`AES-256-GCM`** authenticated header AAD. Files cannot be inspected as plain text or unlocked by external tools without ZentraDeck and your password (legacy `.zdsv` files remain readable on import).
- **Two-Step Import Flow:** Choose your `.zdvault` file first, then enter its password to decrypt and safely merge servers into your local inventory (preserving existing local secrets whenever an imported entry has none).

### 3. Multi-Server Broadcast & Snippets Vault
- **Snippets Vault:** Save, rename, categorize, and reuse your own SSH commands alongside **23 built-in commands** across **System**, **Storage**, **Network**, **Docker**, **Security**, **Logs**, and **Updates** — each with localized plain-language explanations (renames of built-in snippets persist across reloads).
- **Multi-Server Broadcast:** Run a single SSH command across multiple selected servers simultaneously with per-server output cards, one-click copy, and **destructive-command safety warnings** (`rm`, `reboot`, `shutdown`, `mkfs`).

### 4. Server History & Forensic Reports (`.md` / `.txt`)
- **Historical Trends & Crash Timelines:** Inspect historical CPU, RAM, Swap, Disk I/O Wait, Host CPU Steal, Load Average, and Network metrics via optional zero-daemon `sysstat` alongside native `journald`/`wtmp` reboot (accurate boot timestamps via `last -x -F`), crash, and OOM timelines.
- **Automated Diagnostics & Stability Score:** Surfaces root-cause findings automatically with an executive Stability Score.
- **One-Click Localized Export:** Save executive or full forensic reports directly to disk in automatic per-server subfolders (`.md` or `.txt`), formatted in your active interface language with configurable export path and format in Settings.

### 5. 1-Click Security & SSL Audit + Visual Cron & Systemd Timers
- **Agentless Security Scoring:** Audits SSH root/password policies, Fail2ban, host firewall (UFW/Firewalld/nftables), pending security updates, and **local SSL certificate expiry (`<30d` alerts via `openssl`)** — complete with "Why this matters" explanations and copyable remediation commands.
- **Visual Cron Job Manager & Systemd Timers:** Create, edit (hydrating existing schedules cleanly), toggle, and delete Cron jobs visually without memorizing cron syntax (with an optional raw expression toggle), plus a read-only **Systemd Timers** viewer with clear descriptions.

### 6. Interactive PTY Terminal, 10 Live Themes & One-Click Docker Container Shell
Run full terminal UIs directly inside ZentraDeck without switching to an external SSH client:
- **Full Interactive PTY (`@xterm/xterm`):** Supports `htop`, `vim`, `nano`, `sudo`, full ANSI colors, live resize sync, fullscreen mode (`F11`), font zoom (`Ctrl +/-`), right-click smart copy/paste, and `^C` interrupt.
- **10 Live Terminal Palettes & Offline Typography:** Switch instantly between `Original`, `Dracula`, `Tokyo Night`, `One Dark Pro`, `Catppuccin Mocha`, `Monokai Pro`, `Nord`, `Gruvbox Dark`, `Solarized Dark`, and `Paper Light` without disconnecting SSH — paired with offline-bundled **`JetBrains Mono`**, **`Geist Mono`**, **`IBM Plex Mono`**, and **`Fira Code`**, live font size slider, and **`Bar` / `Block` / `Underline`** cursor styles.
- **One-Click Docker Shell:** Jump straight into any running container's interactive shell from the Docker tab and switch back to the host shell anytime.
- **Active Shell Security Badge:** Any server with a live background shell shows a green **`PTY`** / **`SSH`** badge so open root/SSH sessions are never forgotten.
- **Quick Command Runner & Presets:** Switch anytime to the streaming command runner with 5 categorized preset groups (**System**, **Memory & Disk**, **Network**, **Updates**, **Logs**), localized hover tooltips, command history (`↑`/`↓`), and a per-server Stop button.

### 7. Hardened SFTP File Manager & Atomic Quick Config Editor
Edit remote `.env`, `nginx.conf`, or `docker-compose.yml` files safely over SSH without opening FileZilla or WinSCP:
- **Atomic POSIX Writes & Local Auto-Backups:** Config saves are written to a temporary file first and atomically renamed while preserving original file permissions — preventing corrupted or half-written configs if your connection drops mid-save, with configurable local restore snapshots created automatically before edits.
- **Pro Quick Editor:** Includes synchronized Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), Find & Replace (`Ctrl+F`), Word Wrap, Copy All, Font Zoom (`Ctrl +/-`), Fullscreen (`F11`), and an unsaved-changes guard.
- **Built for High Latency:** Reuses multiplexed persistent SFTP channels (with a 90-second idle reaper and bounded buffers) and single-round-trip directory listing with clean symlink handling.
- **Safety Guards:** Blocks accidental deletion or renaming of critical Linux paths (`/`, `/etc`, `/etc/ssh`, `/etc/passwd`, `/boot`, `/usr`, etc.) and prevents opening binary, device, or oversized (>512 KB) files in the text editor.

### 8. System Tray Background Mode & Native Desktop Alerts
- **Quiet Background Monitoring:** Minimize ZentraDeck to the system tray (Windows & Linux) while keeping an eye on your servers with minimal idle memory.
- **Per-Server Custom Alert Rules:** Set independent **CPU**, **RAM**, **Disk**, and **Offline** thresholds per server and receive native OS desktop notifications (with **2-strike outage debouncing** so brief ping spikes never cause false alarms).

### 9. Per-Server Workspace Isolation
- **Instant (`0ms`) Context Switching:** Each server independently remembers its active tab, live PTY session, and cached SFTP directory path without reloading when you switch back.
- **Safe First Entry:** Opening a server for the first time always lands safely on **Overview** rather than dropping you straight into a live shell or file manager.

### 10. Zero-Agent SSH, Per-Server SOCKS5 Proxy & `~/.ssh/config` Import
- Connect via **Password** or **SSH Private Key** (`.pem`/`.key` picker or direct paste, with optional passphrase).
- **Per-Server SOCKS5 Proxy:** Route individual servers through a SOCKS5 proxy (with optional auth) without touching system-wide proxy settings.
- **One-Click `~/.ssh/config` Importer:** Import existing SSH hosts automatically or pick any custom SSH config file.

### 11. OS Keychain Vault (`AES-256-GCM`), SSH TOFU & One-Click Privacy Mode
- **OS Keychain + AES-256-GCM:** Credentials are encrypted locally with a 256-bit master key stored in your **OS Keychain** (Windows Credential Manager, macOS Keychain, or Linux Secret Service).
- **Strict Write-Only Secrets:** Passwords, SSH private keys, and proxy credentials are **never sent back to the frontend UI** — even DevTools cannot inspect saved secrets.
- **SSH Host Key Verification (`known_hosts` + TOFU):** Pins host keys on first connection, immediately blocks mismatched keys with a clean localized SHA-256 fingerprint warning to prevent MITM attacks, and offers one-click host key replacement for intentionally rebuilt servers.
- **One-Click Privacy Mode:** Mask all IP addresses and usernames across the entire UI (including export selectors) instantly for screenshots or screen shares.

### 12. Complete Docker Command Center, Image Manager & 1-Click App Store
Manage containers, images, and Compose stacks without leaving ZentraDeck:
- **Categorized Containers & Image Manager:** Auto-classifies containers by workload and Compose stack, inspects exact image usage (`In Use / Unused / Dangling`), and provides one-click **Pull**, **Prune**, and safe container/image removal (`-f` / `-v`) with live CLI previews.
- **1-Click Docker App Store:** Deploy 18 curated self-hosted apps (Nginx Proxy Manager, Caddy, Traefik, PostgreSQL, Redis, MariaDB, MongoDB, Uptime Kuma, Dozzle, Grafana, Portainer, n8n, Gitea, Vaultwarden, FileBrowser, Memos, AdGuard Home, WireGuard Easy) directly into `/opt/zentradeck-stacks/<name>`.
- **Compose YAML Editor & Pull & Recreate:** Syntax-highlighted YAML editor with automatic `.zentra.bak` backup, `docker compose config -q` validation (auto-revert on error), 1-click **Pull & Recreate**, and an automatic **1-Click Docker Engine Installer**.

### 13. Standalone Domains, Nginx Proxy & SSL Manager
Dedicated top-level **Domains & SSL** tab across all 4 UI architectures:
- **Safe Reverse Proxy Manager:** Create, toggle, and delete Nginx sites with mandatory `nginx -t` validation and automatic rollback before reload, WebSocket support, and a direct **Attach Domain** shortcut from Docker containers.
- **SSL Expiry Countdown & Per-Domain Auto-Renew:** Color-coded expiration countdowns for every Let's Encrypt certificate, 1-click **Issue / Renew SSL** via Certbot, per-domain **Auto-Renew** switches (`/etc/letsencrypt/renewal/<domain>.conf`), and a 1-click Nginx + Certbot installer.

### 14. Fleet Overview, Task Manager, Systemd, Upgraded Logs Modal & Ports
- **Fleet Overview & Health Score (0–100):** Monitor online/offline status, latency, uptime, Docker counts, firewall status, and live CPU/RAM/Network/Storage charts across your entire fleet.
- **Sortable Live Task Manager:** Pulls and merges top CPU and top RAM processes with localized Linux process descriptions; sort live by CPU %, RAM %, PID, or Command, with `SIGTERM` / `SIGKILL` controls in Pro Mode (PID 1 protected).
- **Systemd & Upgraded Logs Modal:** Start, stop, restart, and inspect `docker logs` / `journalctl` output in an upgraded modal with **Auto Line-Wrap**, **Copy All**, **Fullscreen Expansion**, and clean **LTR formatting**.
- **Open Ports & Firewall Inspector:** Inspect listening TCP/UDP ports (`ss -tulnp`), bound processes, and **UFW / firewalld** status.
- **Simple Mode & Pro Mode (Both Free):** Toggle cleanly between everyday essentials and deep operator controls with zero paywalls.

### 15. 100% Complete Localization Across 11 Languages (+ Persian RTL)
Every module — including all 4 UI architectures, Setup Wizard, Docker Command Center & 18-app Store, Compose Editor, Domains & SSL, `.zdvault` Backup & Transfer, Broadcast & Snippets, Security & Cron, History & Exported Reports, Alerts, Interactive PTY, SFTP/Editor, and Linux process/service tooltips — is **100% translated** across all 11 languages, including full **Persian (`فارسی`) RTL** with offline-bundled **Vazirmatn** (zero external CDN requests):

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

### 16. Interactive Live Demo Sandbox
Explore 3 simulated Linux nodes (`Web`, `Database`, `Edge Gateway`) offline with zero credentials — switch live between all 4 UI architectures and 10 terminal themes, test the 1-Click Docker App Store, Compose YAML Editor, Domains & SSL manager, Systemd actions, and SFTP editor, run commands, and trigger **Simulate Outage** to see alerts in action.

---

## Active Development & Roadmap

**ZentraDeck is actively developed, and with every update we strive to add more practical, community-requested features** — while keeping the application lightweight, local-first, zero-telemetry, and 100% free.

Planned highlights for upcoming releases include:
- **Multi-Pane Split PTY Terminals:** Run side-by-side interactive SSH terminals across multiple servers in a single workspace.
- **SSH Jump Host (`ProxyJump`) & Bastion Chaining:** Reach private VPC and internal servers through multi-hop SSH bastions effortlessly.
- **Custom Dashboard Widgets & Pinned Metrics:** Pin custom shell probes, service statuses, or container monitors directly onto each server's Overview.
- **Continuous Feature Expansion:** More operator tools, security checks, and workflow improvements driven directly by your GitHub Issues and feedback.

---

## Security & Transparency

### Automated Pre-Release Security & Zero-Telemetry Gate
Every GitHub Actions release must pass the **`Pre-Release Security & Zero-Telemetry Audit`** job before any binary is built or published:
- **Zero-Telemetry Static Check:** Fails the build if any forbidden outbound HTTP client (`net/http`, `fetch`, `axios`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`) or dangerous DOM sink (`eval`, `innerHTML`, `dangerouslySetInnerHTML`) exists in source code.
- **Vulnerability Scanning & Tests:** Runs `go vet`, **`go test`**, **`govulncheck`** (on the latest patched stable Go toolchain), and **`npm audit --omit=dev --audit-level=high`**.
- **Cryptographic Integrity:** Generates **`SHA256SUMS.txt`** for every release artifact.
- **Hardened Local Storage & Vault Exports:** Enforces `0600` / `0700` file permissions on encrypted credentials, `.zdvault` binary exports (domain-bound `HMAC-SHA256` + `Argon2id` + `AES-256-GCM` with authenticated header AAD), SSH known hosts, SFTP backups, snippets, and exported reports, while Windows toast notifications invoke the explicit `System32` PowerShell binary with XML-escaped, Base64-encoded payloads.

### Zero Data Collection Guarantee
- **No telemetry, no analytics, no tracking, and no crash reporters.**
- **No cloud sync or external servers** — inventory, credentials, and settings stay 100% local on your machine.
- **Zero outbound connections** except to the SSH servers (and optional SOCKS5 proxies) you explicitly configure.

### Read-Only Telemetry Commands
Every metric poll runs a single read-only shell block over your encrypted SSH session using standard Linux utilities:
- System & CPU: `hostname`, `/etc/os-release`, `uname -r`, `/proc/uptime`, `/proc/stat`, `nproc`, `/proc/loadavg`
- Memory, Disk & Network: `/proc/meminfo`, `df -kP`, `/proc/net/dev`
- Operations & Security: `ps`, `systemctl`, `ss -tulnp`, `ufw` / `firewall-cmd`, `openssl` (for local SSL audit), `sar` / `journalctl` (on-demand history), and `docker ps -a` (only if `docker` exists)

Active actions (`systemctl`, `docker`, `docker compose`, `nginx`, `certbot`, `kill`, `reboot`, PTY, SFTP, Broadcast, Cron) only run when you explicitly trigger them, and destructive actions always require confirmation.

---

## Downloads

All **16 versioned release packages + `SHA256SUMS.txt`** are audited and built automatically via GitHub Actions on every release:

| Platform | Architectures | Packages |
| :--- | :--- | :--- |
| **Windows** | `amd64`, `arm64` | Installer (`.exe` NSIS), Portable (`.zip`) |
| **macOS** | Universal (`Apple Silicon` + `Intel`) | Installer (`.dmg`), Portable (`.zip`) |
| **Linux (Universal)** | `amd64`, `arm64` | `.AppImage`, Portable (`.tar.gz`) |
| **Debian / Ubuntu / Mint / Pop!_OS** | `amd64`, `arm64` | `.deb` |
| **Fedora / RHEL / Rocky / openSUSE** | `amd64`, `arm64` | `.rpm` |
| **Arch / Manjaro / EndeavourOS** | `amd64`, `arm64` | `.pkg.tar.zst` |

👉 **[Download the latest release here](https://github.com/CyberRhythm/ZentraDeck/releases)**

### Verify SHA-256 Checksums
```bash
sha256sum -c SHA256SUMS.txt --ignore-missing
```

### Note on Unsigned Binaries (Windows SmartScreen & macOS Gatekeeper)
ZentraDeck is an independent, free open-source project and binaries are currently **not code-signed** with a paid EV / Apple Developer certificate:
- **Windows (SmartScreen):** Click **More info** → **Run anyway**.
- **macOS (Gatekeeper):** Open **System Settings → Privacy & Security → Open Anyway**, or run:
```bash
xattr -cr /Applications/ZentraDeck.app
```
- **Prefer to verify or compile yourself?** Check `SHA256SUMS.txt` or build from source in minutes below.

---

## Build from Source

### Prerequisites
- [Go 1.24+](https://go.dev/dl/)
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