package main

import (
	"encoding/base64"
	"fmt"
	"strconv"
	"strings"
)

const (
	caddyMarkerStartPrefix = "# >>> ZENTRADECK-SITE:"
	caddyMarkerEndPrefix   = "# <<< ZENTRADECK-SITE:"
)

func parseCaddySitesFromLines(lines []string) []DomainSiteInfo {
	var out []DomainSiteInfo
	for _, line := range lines {
		parts := strings.SplitN(line, "|", 3)
		if len(parts) < 3 {
			continue
		}
		dom := strings.ToLower(strings.TrimSpace(parts[0]))
		target := strings.TrimSpace(parts[1])
		cfgPath := strings.TrimSpace(parts[2])
		if dom == "" || strings.HasPrefix(dom, ":") {
			continue
		}
		port := 0
		if m := proxyPortRe.FindStringSubmatch(target); len(m) == 2 {
			if p, err := strconv.Atoi(m[1]); err == nil {
				port = p
			}
		}
		out = append(out, DomainSiteInfo{
			Domain:       dom,
			ConfigName:   dom,
			ConfigPath:   cfgPath,
			Enabled:      true,
			ProxyPass:    target,
			UpstreamPort: port,
			HasSSL:       true,
			SSLIssuer:    "Caddy Auto-HTTPS",
			SSLExpiresAt: "Auto-managed",
			SSLDaysLeft:  90,
			SSLStatus:    "valid",
			AutoRenew:    true,
			WebSocket:    true,
			ForceHTTPS:   true,
			ProxyType:    "caddy",
		})
	}
	return out
}

func buildCaddySiteBlock(domain string, upstreamPort int) string {
	return fmt.Sprintf(`%s %s
%s {
encode zstd gzip
reverse_proxy 127.0.0.1:%d
}
%s %s
`, caddyMarkerStartPrefix, domain, domain, upstreamPort, caddyMarkerEndPrefix, domain)
}

func (a *App) CreateCaddyProxy(serverID, domain string, upstreamPort int) ActionResult {
	cleanDomain, err := validateDomainName(domain)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	if upstreamPort < 1 || upstreamPort > 65535 {
		return ActionResult{Success: false, Message: "upstream port must be between 1 and 65535"}
	}

	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "Server not found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		replaced := false
		entry := DomainSiteInfo{
			Domain:       cleanDomain,
			ConfigName:   cleanDomain,
			ConfigPath:   "/etc/caddy/Caddyfile",
			Enabled:      true,
			ProxyPass:    fmt.Sprintf("127.0.0.1:%d", upstreamPort),
			UpstreamPort: upstreamPort,
			HasSSL:       true,
			SSLIssuer:    "Caddy Auto-HTTPS",
			SSLExpiresAt: "Auto-managed",
			SSLDaysLeft:  90,
			SSLStatus:    "valid",
			AutoRenew:    true,
			WebSocket:    true,
			ForceHTTPS:   true,
			ProxyType:    "caddy",
		}
		for i := range list {
			if list[i].Domain == cleanDomain {
				list[i] = entry
				replaced = true
				break
			}
		}
		if !replaced {
			list = append(list, entry)
		}
		demoDomains[serverID] = list
		demoDomainsMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("Caddy proxy for %s configured (demo)", cleanDomain)}
	}

	block := buildCaddySiteBlock(cleanDomain, upstreamPort)
	b64 := base64.StdEncoding.EncodeToString([]byte(block))

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then SUDO="sudo"; fi
if ! command -v caddy >/dev/null 2>&1; then
  echo "Caddy is not installed on this server." >&2
  exit 1
fi
CADDYFILE="/etc/caddy/Caddyfile"
$SUDO mkdir -p /etc/caddy
if [ ! -f "$CADDYFILE" ]; then $SUDO touch "$CADDYFILE"; fi
$SUDO cp "$CADDYFILE" "${CADDYFILE}.zentra.bak"

TMPFILE=$(mktemp)
awk -v s="%s %s" -v e="%s %s" '
  $0 == s { skip=1; next }
  $0 == e { skip=0; next }
  !skip { print }
' "$CADDYFILE" > "$TMPFILE"
printf "\n" >> "$TMPFILE"
echo '%s' | base64 -d >> "$TMPFILE"
$SUDO cp "$TMPFILE" "$CADDYFILE"
rm -f "$TMPFILE"

if ! $SUDO caddy validate --config "$CADDYFILE" 2>&1; then
  $SUDO mv "${CADDYFILE}.zentra.bak" "$CADDYFILE"
  echo "caddy validate failed — rolled back safely." >&2
  exit 1
fi
$SUDO systemctl reload caddy 2>/dev/null || $SUDO caddy reload --config "$CADDYFILE"
echo "Caddy proxy configured and reloaded for %s."`,
		caddyMarkerStartPrefix, cleanDomain, caddyMarkerEndPrefix, cleanDomain, b64, cleanDomain)

	out, err := a.runSSHCommand(cfg, script)
	if err != nil {
		msg := strings.TrimSpace(out)
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: strings.TrimSpace(out)}
}

func (a *App) DeleteCaddySite(serverID, domain string) ActionResult {
	cleanDomain, err := validateDomainName(domain)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}

	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "Server not found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		filtered := make([]DomainSiteInfo, 0, len(list))
		for _, d := range list {
			if d.Domain != cleanDomain {
				filtered = append(filtered, d)
			}
		}
		demoDomains[serverID] = filtered
		demoDomainsMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("Removed Caddy site %s (demo)", cleanDomain)}
	}

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then SUDO="sudo"; fi
CADDYFILE="/etc/caddy/Caddyfile"
if [ ! -f "$CADDYFILE" ]; then
  echo "Caddyfile not found." >&2
  exit 1
fi
$SUDO cp "$CADDYFILE" "${CADDYFILE}.zentra.bak"
TMPFILE=$(mktemp)
awk -v s="%s %s" -v e="%s %s" -v dom="%s" '
  $0 == s { skip=1; next }
  $0 == e { skip=0; next }
  !skip && $0 ~ ("^[[:space:]]*" dom "[[:space:]]*\\{[[:space:]]*$") { rawskip=1; next }
  rawskip && /^[[:space:]]*\}[[:space:]]*$/ { rawskip=0; next }
  !skip && !rawskip { print }
' "$CADDYFILE" > "$TMPFILE"
$SUDO cp "$TMPFILE" "$CADDYFILE"
rm -f "$TMPFILE"

if ! $SUDO caddy validate --config "$CADDYFILE" 2>&1; then
  $SUDO mv "${CADDYFILE}.zentra.bak" "$CADDYFILE"
  echo "caddy validate failed — rolled back safely." >&2
  exit 1
fi
$SUDO systemctl reload caddy 2>/dev/null || $SUDO caddy reload --config "$CADDYFILE"
echo "Caddy site %s removed and reloaded."`,
		caddyMarkerStartPrefix, cleanDomain, caddyMarkerEndPrefix, cleanDomain, cleanDomain, cleanDomain)

	out, err := a.runSSHCommand(cfg, script)
	if err != nil {
		msg := strings.TrimSpace(out)
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: strings.TrimSpace(out)}
}

func (a *App) InstallCaddy(serverID string) ActionResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "Server not found"}
	}
	if cfg.IsDemo {
		return ActionResult{Success: true, Message: "Caddy installed (demo)"}
	}

	script := `set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then SUDO="sudo"; fi
if command -v apt-get >/dev/null 2>&1; then
  $SUDO apt-get update -qq
  $SUDO DEBIAN_FRONTEND=noninteractive apt-get install -y -qq caddy
elif command -v dnf >/dev/null 2>&1; then
  $SUDO dnf install -y -q caddy
elif command -v pacman >/dev/null 2>&1; then
  $SUDO pacman -Sy --noconfirm caddy
else
  echo "Unsupported package manager. Please install Caddy manually." >&2
  exit 1
fi
$SUDO systemctl enable --now caddy
echo "Caddy installed and running."`

	out, err := a.runSSHCommand(cfg, script)
	if err != nil {
		msg := strings.TrimSpace(out)
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: strings.TrimSpace(out)}
}
