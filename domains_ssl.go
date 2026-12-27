package main

import (
	"encoding/base64"
	"fmt"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type DomainSiteInfo struct {
	Domain          string `json:"domain"`
	ConfigName      string `json:"configName"`
	ConfigPath      string `json:"configPath"`
	Enabled         bool   `json:"enabled"`
	ProxyPass       string `json:"proxyPass"`
	UpstreamPort    int    `json:"upstreamPort"`
	HasSSL          bool   `json:"hasSsl"`
	SSLIssuer       string `json:"sslIssuer"`
	SSLExpiresAt    string `json:"sslExpiresAt"`
	SSLDaysLeft     int    `json:"sslDaysLeft"`
	SSLStatus       string `json:"sslStatus"` // valid | expiring | critical | expired | none
	AutoRenew       bool   `json:"autoRenew"`
	RenewalConfPath string `json:"renewalConfPath"`
	WebSocket       bool   `json:"webSocket"`
	ForceHTTPS      bool   `json:"forceHttps"`
	ProxyType       string `json:"proxyType"`
}

type DomainsOverviewResult struct {
	Success            bool             `json:"success"`
	NginxInstalled     bool             `json:"nginxInstalled"`
	NginxRunning       bool             `json:"nginxRunning"`
	CertbotInstalled   bool             `json:"certbotInstalled"`
	CertbotTimerActive bool             `json:"certbotTimerActive"`
	CaddyInstalled     bool             `json:"caddyInstalled"`
	CaddyRunning       bool             `json:"caddyRunning"`
	Domains            []DomainSiteInfo `json:"domains"`
	Error              string           `json:"error"`
}

var (
	validDomainNameRe = regexp.MustCompile(`^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$`)
	validSiteConfigRe = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$`)
	validEmailRe      = regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	proxyPortRe       = regexp.MustCompile(`:(\d{1,5})`)

	demoDomainsMu sync.Mutex
	demoDomains   = map[string][]DomainSiteInfo{}
)

func validateDomainName(domain string) (string, error) {
	d := strings.ToLower(strings.TrimSpace(domain))
	if !validDomainNameRe.MatchString(d) || len(d) > 253 {
		return "", fmt.Errorf("invalid domain name: %q", domain)
	}
	return d, nil
}

func validateSiteConfigName(name string) (string, error) {
	n := strings.TrimSpace(name)
	if !validSiteConfigRe.MatchString(n) || strings.Contains(n, "..") {
		return "", fmt.Errorf("invalid nginx config name: %q", name)
	}
	return n, nil
}

func classifySSLStatus(hasSSL bool, daysLeft int) string {
	if !hasSSL {
		return "none"
	}
	switch {
	case daysLeft <= 0:
		return "expired"
	case daysLeft <= 7:
		return "critical"
	case daysLeft <= 30:
		return "expiring"
	default:
		return "valid"
	}
}

func parseDomainOpenSSLDate(raw string) (time.Time, error) {
	cleaned := strings.TrimSpace(raw)
	layouts := []string{
		"Jan _2 15:04:05 2006 MST",
		"Jan  2 15:04:05 2006 MST",
		"Jan 2 15:04:05 2006 MST",
		time.RFC3339,
	}
	for _, layout := range layouts {
		if ts, err := time.Parse(layout, cleaned); err == nil {
			return ts, nil
		}
	}
	return time.Time{}, fmt.Errorf("unrecognized openssl date: %q", raw)
}

func seedDemoDomains() []DomainSiteInfo {
	now := time.Now()
	return []DomainSiteInfo{
		{
			Domain:          "app.zentradeck.dev",
			ConfigName:      "app.zentradeck.dev",
			ConfigPath:      "/etc/nginx/sites-available/app.zentradeck.dev",
			Enabled:         true,
			ProxyPass:       "http://127.0.0.1:3000",
			UpstreamPort:    3000,
			HasSSL:          true,
			SSLIssuer:       "Let's Encrypt",
			SSLExpiresAt:    now.AddDate(0, 0, 74).Format("2006-01-02"),
			SSLDaysLeft:     74,
			SSLStatus:       "valid",
			AutoRenew:       true,
			RenewalConfPath: "/etc/letsencrypt/renewal/app.zentradeck.dev.conf",
			WebSocket:       true,
			ForceHTTPS:      true,
		},
		{
			Domain:          "status.zentradeck.dev",
			ConfigName:      "status.zentradeck.dev",
			ConfigPath:      "/etc/nginx/sites-available/status.zentradeck.dev",
			Enabled:         true,
			ProxyPass:       "http://127.0.0.1:3001",
			UpstreamPort:    3001,
			HasSSL:          true,
			SSLIssuer:       "Let's Encrypt",
			SSLExpiresAt:    now.AddDate(0, 0, 14).Format("2006-01-02"),
			SSLDaysLeft:     14,
			SSLStatus:       "expiring",
			AutoRenew:       true,
			RenewalConfPath: "/etc/letsencrypt/renewal/status.zentradeck.dev.conf",
			WebSocket:       true,
			ForceHTTPS:      true,
		},
		{
			Domain:       "staging.zentradeck.dev",
			ConfigName:   "staging.zentradeck.dev",
			ConfigPath:   "/etc/nginx/sites-available/staging.zentradeck.dev",
			Enabled:      true,
			ProxyPass:    "http://127.0.0.1:8085",
			UpstreamPort: 8085,
			HasSSL:       false,
			SSLDaysLeft:  -999,
			SSLStatus:    "none",
			AutoRenew:    false,
			WebSocket:    false,
			ForceHTTPS:   false,
			ProxyType:    "nginx",
		},
		{
			Domain:       "caddy.zentradeck.dev",
			ConfigName:   "caddy.zentradeck.dev",
			ConfigPath:   "/etc/caddy/Caddyfile",
			Enabled:      true,
			ProxyPass:    "127.0.0.1:8080",
			UpstreamPort: 8080,
			HasSSL:       true,
			SSLIssuer:    "Caddy Auto-HTTPS",
			SSLExpiresAt: "Auto-managed",
			SSLDaysLeft:  90,
			SSLStatus:    "valid",
			AutoRenew:    true,
			WebSocket:    true,
			ForceHTTPS:   true,
			ProxyType:    "caddy",
		},
	}
}

func ensureDemoDomainsLocked(serverID string) []DomainSiteInfo {
	list, ok := demoDomains[serverID]
	if !ok {
		list = seedDemoDomains()
		demoDomains[serverID] = list
	}
	return list
}

func parseDomainsOverviewOutput(raw string, now time.Time) DomainsOverviewResult {
	res := DomainsOverviewResult{
		Success: true,
		Domains: []DomainSiteInfo{},
	}

	sections := map[string][]string{}
	cur := ""
	for _, line := range strings.Split(strings.ReplaceAll(raw, "\r\n", "\n"), "\n") {
		t := strings.TrimSpace(line)
		switch t {
		case "===META===", "===SITES===", "===CERTS===", "===RENEW===", "===CADDY_SITES===":
			cur = t
			continue
		}
		if cur != "" && t != "" {
			sections[cur] = append(sections[cur], t)
		}
	}

	for _, line := range sections["===META==="] {
		kv := strings.SplitN(line, "=", 2)
		if len(kv) != 2 {
			continue
		}
		k := strings.TrimSpace(kv[0])
		v := strings.TrimSpace(kv[1])
		switch k {
		case "NGINX_INSTALLED":
			res.NginxInstalled = v == "1"
		case "NGINX_RUNNING":
			res.NginxRunning = v == "1"
		case "CERTBOT_INSTALLED":
			res.CertbotInstalled = v == "1"
		case "CERTBOT_TIMER":
			res.CertbotTimerActive = v == "1"
		case "CADDY_INSTALLED":
			res.CaddyInstalled = v == "1"
		case "CADDY_RUNNING":
			res.CaddyRunning = v == "1"
		}
	}

	type certMeta struct {
		issuer    string
		expiresAt string
		daysLeft  int
	}
	certsByDomain := map[string]certMeta{}
	for _, line := range sections["===CERTS==="] {
		parts := strings.SplitN(line, "|", 3)
		if len(parts) < 3 {
			continue
		}
		dom := strings.ToLower(strings.TrimSpace(parts[0]))
		endRaw := strings.TrimSpace(parts[1])
		issuer := strings.TrimSpace(parts[2])
		if dom == "" {
			continue
		}
		daysLeft := 0
		expiresStr := endRaw
		if ts, err := parseDomainOpenSSLDate(endRaw); err == nil {
			daysLeft = int(ts.Sub(now).Hours() / 24)
			expiresStr = ts.Format("2006-01-02")
		}
		if issuer == "" {
			issuer = "SSL Certificate"
		}
		certsByDomain[dom] = certMeta{
			issuer:    issuer,
			expiresAt: expiresStr,
			daysLeft:  daysLeft,
		}
	}

	type renewMeta struct {
		confPath string
		enabled  bool
	}
	renewByDomain := map[string]renewMeta{}
	for _, line := range sections["===RENEW==="] {
		parts := strings.SplitN(line, "|", 3)
		if len(parts) < 3 {
			continue
		}
		dom := strings.ToLower(strings.TrimSpace(parts[0]))
		confPath := strings.TrimSpace(parts[1])
		val := strings.TrimSpace(parts[2])
		if dom != "" {
			renewByDomain[dom] = renewMeta{
				confPath: confPath,
				enabled:  val == "1",
			}
		}
	}

	seenDomains := map[string]bool{}
	for _, line := range sections["===SITES==="] {
		parts := strings.SplitN(line, "|", 7)
		if len(parts) < 7 {
			continue
		}
		cfgName := strings.TrimSpace(parts[0])
		cfgPath := strings.TrimSpace(parts[1])
		enabled := strings.TrimSpace(parts[2]) == "1"
		dom := strings.ToLower(strings.TrimSpace(parts[3]))
		proxyPass := strings.TrimSpace(parts[4])
		ws := strings.TrimSpace(parts[5]) == "1"
		forceHTTPS := strings.TrimSpace(parts[6]) == "1"

		if dom == "" || dom == "_" || dom == "localhost" {
			if cfgName == "default" || cfgName == "default.conf" {
				continue
			}
			dom = strings.TrimSuffix(cfgName, ".conf")
		}

		port := 0
		if m := proxyPortRe.FindStringSubmatch(proxyPass); len(m) == 2 {
			if p, err := strconv.Atoi(m[1]); err == nil {
				port = p
			}
		}

		site := DomainSiteInfo{
			Domain:       dom,
			ConfigName:   cfgName,
			ConfigPath:   cfgPath,
			Enabled:      enabled,
			ProxyPass:    proxyPass,
			UpstreamPort: port,
			SSLDaysLeft:  -999,
			SSLStatus:    "none",
			WebSocket:    ws,
			ForceHTTPS:   forceHTTPS,
			ProxyType:    "nginx",
		}

		if cm, ok := certsByDomain[dom]; ok {
			site.HasSSL = true
			site.SSLIssuer = cm.issuer
			site.SSLExpiresAt = cm.expiresAt
			site.SSLDaysLeft = cm.daysLeft
			site.SSLStatus = classifySSLStatus(true, cm.daysLeft)
		}
		if rm, ok := renewByDomain[dom]; ok {
			site.RenewalConfPath = rm.confPath
			site.AutoRenew = rm.enabled && res.CertbotTimerActive
		} else if site.HasSSL {
			site.AutoRenew = res.CertbotTimerActive
		}

		seenDomains[dom] = true
		res.Domains = append(res.Domains, site)
	}

	// Include Caddy sites parsed from /etc/caddy/Caddyfile
	for _, cs := range parseCaddySitesFromLines(sections["===CADDY_SITES==="]) {
		if seenDomains[cs.Domain] {
			continue
		}
		seenDomains[cs.Domain] = true
		res.Domains = append(res.Domains, cs)
	}

	// Include standalone Let's Encrypt certs that don't have a matched Nginx site
	for dom, cm := range certsByDomain {
		if seenDomains[dom] {
			continue
		}
		site := DomainSiteInfo{
			Domain:       dom,
			ConfigName:   dom,
			Enabled:      true,
			HasSSL:       true,
			SSLIssuer:    cm.issuer,
			SSLExpiresAt: cm.expiresAt,
			SSLDaysLeft:  cm.daysLeft,
			SSLStatus:    classifySSLStatus(true, cm.daysLeft),
			AutoRenew:    res.CertbotTimerActive,
		}
		if rm, ok := renewByDomain[dom]; ok {
			site.RenewalConfPath = rm.confPath
			site.AutoRenew = rm.enabled && res.CertbotTimerActive
		}
		res.Domains = append(res.Domains, site)
	}

	sort.Slice(res.Domains, func(i, j int) bool {
		return res.Domains[i].Domain < res.Domains[j].Domain
	})
	return res
}

func (a *App) GetDomainsOverview(serverID string) DomainsOverviewResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DomainsOverviewResult{Success: false, Domains: []DomainSiteInfo{}, Error: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		base := ensureDemoDomainsLocked(serverID)
		cloned := make([]DomainSiteInfo, len(base))
		copy(cloned, base)
		demoDomainsMu.Unlock()
		return DomainsOverviewResult{
			Success:            true,
			NginxInstalled:     true,
			NginxRunning:       true,
			CertbotInstalled:   true,
			CertbotTimerActive: true,
			CaddyInstalled:     true,
			CaddyRunning:       true,
			Domains:            cloned,
		}
	}

	script := `echo "===META==="
if command -v nginx >/dev/null 2>&1; then echo "NGINX_INSTALLED=1"; else echo "NGINX_INSTALLED=0"; fi
if systemctl is-active --quiet nginx 2>/dev/null || pgrep -x nginx >/dev/null 2>&1; then echo "NGINX_RUNNING=1"; else echo "NGINX_RUNNING=0"; fi
if command -v certbot >/dev/null 2>&1; then echo "CERTBOT_INSTALLED=1"; else echo "CERTBOT_INSTALLED=0"; fi
if systemctl is-active --quiet certbot.timer 2>/dev/null || systemctl is-enabled --quiet certbot.timer 2>/dev/null || grep -rq "certbot" /etc/cron* /var/spool/cron 2>/dev/null; then echo "CERTBOT_TIMER=1"; else echo "CERTBOT_TIMER=0"; fi
if command -v caddy >/dev/null 2>&1; then echo "CADDY_INSTALLED=1"; else echo "CADDY_INSTALLED=0"; fi
if systemctl is-active --quiet caddy 2>/dev/null || pgrep -x caddy >/dev/null 2>&1; then echo "CADDY_RUNNING=1"; else echo "CADDY_RUNNING=0"; fi

echo "===SITES==="
scan_nginx_file() {
  f="$1"
  en="$2"
  [ -f "$f" ] || return
  bn=$(basename "$f")
  case "$bn" in *.zentra.bak|*.bak) return ;; esac
  dom=$(grep -E "^\s*server_name\s+" "$f" 2>/dev/null | head -n 1 | sed -E "s/^\s*server_name\s+//;s/;.*//;s/^\s+//;s/\s+$//" | awk '{print $1}')
  pp=$(grep -E "^\s*proxy_pass\s+" "$f" 2>/dev/null | head -n 1 | sed -E "s/^\s*proxy_pass\s+//;s/;.*//;s/^\s+//;s/\s+$//")
  ws=0; grep -qi "Upgrade" "$f" 2>/dev/null && ws=1
  fh=0; grep -qiE "return\s+301\s+https://|ssl_certificate" "$f" 2>/dev/null && fh=1
  echo "$bn|$f|$en|$dom|$pp|$ws|$fh"
}
if [ -d /etc/nginx/sites-available ]; then
  for f in /etc/nginx/sites-available/*; do
    [ -f "$f" ] || continue
    bn=$(basename "$f")
    en=0; [ -e "/etc/nginx/sites-enabled/$bn" ] && en=1
    scan_nginx_file "$f" "$en"
  done
fi
if [ -d /etc/nginx/conf.d ]; then
  for f in /etc/nginx/conf.d/*.conf; do
    [ -f "$f" ] || continue
    scan_nginx_file "$f" "1"
  done
fi

echo "===CERTS==="
if command -v openssl >/dev/null 2>&1; then
  for cert in /etc/letsencrypt/live/*/fullchain.pem; do
    [ -f "$cert" ] || continue
    dom=$(basename "$(dirname "$cert")")
    end=$(openssl x509 -enddate -noout -in "$cert" 2>/dev/null | cut -d= -f2)
    iss=$(openssl x509 -issuer -noout -in "$cert" 2>/dev/null | sed -n "s/.*O[[:space:]]*=[[:space:]]*//p" | cut -d, -f1 | cut -d/ -f1)
    [ -z "$iss" ] && iss="Let's Encrypt"
    echo "$dom|$end|$iss"
  done
fi

echo "===RENEW==="
if [ -d /etc/letsencrypt/renewal ]; then
  for rf in /etc/letsencrypt/renewal/*.conf; do
    [ -f "$rf" ] || continue
    dom=$(basename "$rf" .conf)
    if grep -qiE "^\s*autorenew\s*=\s*(false|0|no)" "$rf" 2>/dev/null; then
      echo "$dom|$rf|0"
    else
      echo "$dom|$rf|1"
    fi
  done
fi

echo "===CADDY_SITES==="
if [ -f /etc/caddy/Caddyfile ]; then
  awk '
    /^[[:space:]]*#/ || /^[[:space:]]*$/ { next }
    /\{[[:space:]]*$/ {
      line=$0; sub(/\{[[:space:]]*$/, "", line); gsub(/^[[:space:]]+|[[:space:]]+$/, "", line)
      if (line != "" && line !~ /^:/ && line !~ /^\(/ && line !~ /^http:\/\//) {
        dom=line; sub(/^https?:\/\//, "", dom); sub(/[,[:space:]].*/, "", dom)
        inblk=1; target=""
      }
      next
    }
    inblk && /reverse_proxy/ {
      for (i=1; i<=NF; i++) {
        if ($i == "reverse_proxy" && (i+1)<=NF) { target=$(i+1); break }
      }
    }
    inblk && /^[[:space:]]*\}[[:space:]]*$/ {
      if (dom != "") { print dom "|" target "|/etc/caddy/Caddyfile" }
      inblk=0; dom=""; target=""
    }
  ' /etc/caddy/Caddyfile 2>/dev/null
fi`

	out, err := a.runSSHCommand(cfg, script)
	if err != nil && strings.TrimSpace(out) == "" {
		return DomainsOverviewResult{Success: false, Domains: []DomainSiteInfo{}, Error: err.Error()}
	}
	return parseDomainsOverviewOutput(out, time.Now())
}

func buildNginxProxyConfig(domain string, upstreamPort int, websocket bool, forceHTTPS bool) string {
	wsBlock := ""
	if websocket {
		wsBlock = `        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
`
	}
	_ = forceHTTPS // Applied by certbot --redirect when SSL is issued
	return fmt.Sprintf(`# Managed by ZentraDeck
server {
    listen 80;
    listen [::]:80;
    server_name %s;

    location / {
        proxy_pass http://127.0.0.1:%d;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
%s    }
}
`, domain, upstreamPort, wsBlock)
}

func (a *App) CreateNginxProxy(serverID, domain string, upstreamPort int, websocket bool, forceHTTPS bool) ActionResult {
	dom, err := validateDomainName(domain)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	if upstreamPort < 1 || upstreamPort > 65535 {
		return ActionResult{Success: false, Message: "upstream port must be between 1 and 65535"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		updated := false
		for i := range list {
			if list[i].Domain == dom {
				list[i].ProxyPass = fmt.Sprintf("http://127.0.0.1:%d", upstreamPort)
				list[i].UpstreamPort = upstreamPort
				list[i].WebSocket = websocket
				list[i].ForceHTTPS = forceHTTPS
				list[i].Enabled = true
				updated = true
				break
			}
		}
		if !updated {
			list = append(list, DomainSiteInfo{
				Domain:       dom,
				ConfigName:   dom,
				ConfigPath:   "/etc/nginx/sites-available/" + dom,
				Enabled:      true,
				ProxyPass:    fmt.Sprintf("http://127.0.0.1:%d", upstreamPort),
				UpstreamPort: upstreamPort,
				SSLDaysLeft:  -999,
				SSLStatus:    "none",
				WebSocket:    websocket,
				ForceHTTPS:   forceHTTPS,
			})
		}
		demoDomains[serverID] = list
		demoDomainsMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("Nginx reverse proxy configured for %s -> :%d (demo mode)", dom, upstreamPort)}
	}

	confContent := buildNginxProxyConfig(dom, upstreamPort, websocket, forceHTTPS)
	b64 := base64.StdEncoding.EncodeToString([]byte(confContent))

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required for Nginx changes" >&2; exit 1; fi
fi
if [ -d /etc/nginx/sites-available ]; then
  TARGET="/etc/nginx/sites-available/%s"
  LINK="/etc/nginx/sites-enabled/%s"
else
  TARGET="/etc/nginx/conf.d/%s.conf"
  LINK=""
fi
BAK="${TARGET}.zentra.bak"
HAD_PREV=0
if [ -f "$TARGET" ]; then
  $SUDO cp "$TARGET" "$BAK"
  HAD_PREV=1
fi
printf '%%s' '%s' | base64 -d | $SUDO tee "$TARGET" >/dev/null
if [ -n "$LINK" ]; then
  $SUDO ln -sf "$TARGET" "$LINK"
fi
if ! $SUDO nginx -t >/dev/null 2>&1; then
  ERR=$($SUDO nginx -t 2>&1)
  if [ "$HAD_PREV" -eq 1 ]; then
    $SUDO cp "$BAK" "$TARGET"
  else
    $SUDO rm -f "$TARGET"
    [ -n "$LINK" ] && $SUDO rm -f "$LINK"
  fi
  echo "nginx -t failed (reverted): $ERR" >&2
  exit 1
fi
$SUDO systemctl reload nginx 2>/dev/null || $SUDO nginx -s reload 2>&1
echo "Nginx reloaded successfully for %s"`, dom, dom, dom, b64, dom)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) ToggleNginxSite(serverID, configName string, enable bool) ActionResult {
	name, err := validateSiteConfigName(configName)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		for i := range list {
			if list[i].ConfigName == name || list[i].Domain == name {
				list[i].Enabled = enable
				demoDomainsMu.Unlock()
				return ActionResult{Success: true, Message: fmt.Sprintf("Updated %s (demo mode)", name)}
			}
		}
		demoDomainsMu.Unlock()
		return ActionResult{Success: false, Message: "site not found"}
	}

	actionCmd := fmt.Sprintf(`$SUDO rm -f "/etc/nginx/sites-enabled/%s"`, name)
	if enable {
		actionCmd = fmt.Sprintf(`$SUDO ln -sf "/etc/nginx/sites-available/%s" "/etc/nginx/sites-enabled/%s"`, name, name)
	}

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required" >&2; exit 1; fi
fi
%s
$SUDO nginx -t 2>&1
$SUDO systemctl reload nginx 2>/dev/null || $SUDO nginx -s reload 2>&1`, actionCmd)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: fmt.Sprintf("Site %s updated", name)}
}

func (a *App) DeleteNginxSite(serverID, configName string) ActionResult {
	name, err := validateSiteConfigName(configName)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		kept := make([]DomainSiteInfo, 0, len(list))
		for _, item := range list {
			if item.ConfigName == name || item.Domain == name {
				continue
			}
			kept = append(kept, item)
		}
		demoDomains[serverID] = kept
		demoDomainsMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("Removed %s (demo mode)", name)}
	}

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required" >&2; exit 1; fi
fi
$SUDO rm -f "/etc/nginx/sites-enabled/%s" "/etc/nginx/sites-available/%s" "/etc/nginx/conf.d/%s" "/etc/nginx/conf.d/%s.conf"
$SUDO nginx -t 2>&1
$SUDO systemctl reload nginx 2>/dev/null || $SUDO nginx -s reload 2>&1`, name, name, name, name)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: fmt.Sprintf("Deleted Nginx config %s", name)}
}

func (a *App) IssueOrRenewSSL(serverID, domain, email string, forceRenew bool) ActionResult {
	dom, err := validateDomainName(domain)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	cleanEmail := strings.TrimSpace(email)
	if cleanEmail != "" && !validEmailRe.MatchString(cleanEmail) {
		return ActionResult{Success: false, Message: "invalid email address"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		exp := time.Now().AddDate(0, 0, 90).Format("2006-01-02")
		for i := range list {
			if list[i].Domain == dom {
				list[i].HasSSL = true
				list[i].SSLIssuer = "Let's Encrypt"
				list[i].SSLExpiresAt = exp
				list[i].SSLDaysLeft = 90
				list[i].SSLStatus = "valid"
				list[i].AutoRenew = true
				list[i].ForceHTTPS = true
				break
			}
		}
		demoDomainsMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("SSL certificate issued/renewed for %s (valid 90 days, demo mode)", dom)}
	}

	var certbotCmd string
	if forceRenew {
		certbotCmd = fmt.Sprintf(`$SUDO certbot renew --cert-name '%s' --force-renewal --non-interactive 2>&1`, dom)
	} else {
		emailFlag := "--register-unsafely-without-email"
		if cleanEmail != "" {
			emailFlag = fmt.Sprintf("-m '%s'", cleanEmail)
		}
		certbotCmd = fmt.Sprintf(`$SUDO certbot --nginx -d '%s' --non-interactive --agree-tos %s --redirect 2>&1`, dom, emailFlag)
	}

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required for Certbot" >&2; exit 1; fi
fi
%s`, certbotCmd)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: fmt.Sprintf("SSL certificate ready for %s", dom)}
}

func (a *App) SetDomainAutoRenew(serverID, domain string, enabled bool) ActionResult {
	dom, err := validateDomainName(domain)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDomainsMu.Lock()
		list := ensureDemoDomainsLocked(serverID)
		for i := range list {
			if list[i].Domain == dom {
				list[i].AutoRenew = enabled
				demoDomainsMu.Unlock()
				state := "disabled"
				if enabled {
					state = "enabled"
				}
				return ActionResult{Success: true, Message: fmt.Sprintf("Auto-renew %s for %s (demo mode)", state, dom)}
			}
		}
		demoDomainsMu.Unlock()
		return ActionResult{Success: false, Message: "domain not found"}
	}

	val := "False"
	timerSnippet := ""
	if enabled {
		val = "True"
		timerSnippet = "\n$SUDO systemctl enable --now certbot.timer 2>/dev/null || true"
	}

	script := fmt.Sprintf(`set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required" >&2; exit 1; fi
fi
CONF="/etc/letsencrypt/renewal/%s.conf"
if [ ! -f "$CONF" ]; then
  echo "Renewal config not found for %s ($CONF)" >&2
  exit 1
fi
if grep -qiE "^\s*autorenew\s*=" "$CONF"; then
  $SUDO sed -i -E "s/^\s*autorenew\s*=.*/autorenew = %s/I" "$CONF"
else
  printf '\nautorenew = %s\n' | $SUDO tee -a "$CONF" >/dev/null
fi%s
echo "Auto-renew set to %s for %s"`, dom, dom, val, val, timerSnippet, val, dom)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) InstallNginxCertbot(serverID string) ActionResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}
	if cfg.IsDemo {
		return ActionResult{Success: true, Message: "Nginx & Certbot are already active in demo mode"}
	}

	script := `set -e
SUDO=""
if [ "$(id -u)" -ne 0 ]; then
  if sudo -n true >/dev/null 2>&1; then SUDO="sudo -n"; else echo "Root or passwordless sudo is required" >&2; exit 1; fi
fi
if command -v apt-get >/dev/null 2>&1; then
  $SUDO apt-get update -y 2>&1
  DEBIAN_FRONTEND=noninteractive $SUDO apt-get install -y nginx certbot python3-certbot-nginx 2>&1
elif command -v dnf >/dev/null 2>&1; then
  $SUDO dnf install -y nginx certbot python3-certbot-nginx 2>&1
elif command -v yum >/dev/null 2>&1; then
  $SUDO yum install -y nginx certbot python3-certbot-nginx 2>&1
else
  echo "Unsupported package manager. Install nginx and certbot manually." >&2
  exit 1
fi
$SUDO systemctl enable --now nginx 2>/dev/null || true
$SUDO systemctl enable --now certbot.timer 2>/dev/null || true
nginx -v 2>&1`

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	return ActionResult{Success: true, Message: "Nginx & Certbot installed and started"}
}
