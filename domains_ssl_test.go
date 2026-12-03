package main

import (
	"testing"
	"time"
)

func TestValidateDomainAndConfigName(t *testing.T) {
	if got, err := validateDomainName("  API.Example.com "); err != nil || got != "api.example.com" {
		t.Fatalf("expected valid normalized domain, got %q err=%v", got, err)
	}
	badDomains := []string{"", "localhost", "-bad.com", "a.com;rm -rf /", "a$(id).com", "bad space.com"}
	for _, b := range badDomains {
		if _, err := validateDomainName(b); err == nil {
			t.Fatalf("expected domain %q to be rejected", b)
		}
	}

	if _, err := validateSiteConfigName("api.example.com.conf"); err != nil {
		t.Fatalf("expected valid config name, got err=%v", err)
	}
	for _, bad := range []string{"", "../nginx.conf", "site;id", "/etc/passwd"} {
		if _, err := validateSiteConfigName(bad); err == nil {
			t.Fatalf("expected config name %q to be rejected", bad)
		}
	}
}

func TestParseDomainsOverviewOutput(t *testing.T) {
	now := time.Date(2026, 12, 1, 12, 0, 0, 0, time.UTC)
	raw := `===META===
NGINX_INSTALLED=1
NGINX_RUNNING=1
CERTBOT_INSTALLED=1
CERTBOT_TIMER=1
===SITES===
app.example.com|/etc/nginx/sites-available/app.example.com|1|app.example.com|http://127.0.0.1:3000|1|1
soon.example.com|/etc/nginx/sites-available/soon.example.com|1|soon.example.com|http://127.0.0.1:8080|0|0
plain.example.com|/etc/nginx/sites-available/plain.example.com|0|plain.example.com|http://127.0.0.1:9000|0|0
===CERTS===
app.example.com|Feb 15 12:00:00 2027 GMT|Let's Encrypt
soon.example.com|Dec 10 12:00:00 2026 GMT|Let's Encrypt
===RENEW===
app.example.com|/etc/letsencrypt/renewal/app.example.com.conf|1
soon.example.com|/etc/letsencrypt/renewal/soon.example.com.conf|0
`
	res := parseDomainsOverviewOutput(raw, now)
	if !res.NginxInstalled || !res.NginxRunning || !res.CertbotInstalled || !res.CertbotTimerActive {
		t.Fatalf("unexpected meta flags: %+v", res)
	}
	if len(res.Domains) != 3 {
		t.Fatalf("expected 3 domains, got %d", len(res.Domains))
	}

	byDom := map[string]DomainSiteInfo{}
	for _, d := range res.Domains {
		byDom[d.Domain] = d
	}

	if d := byDom["app.example.com"]; !d.HasSSL || d.SSLStatus != "valid" || !d.AutoRenew || d.UpstreamPort != 3000 {
		t.Fatalf("unexpected app.example.com: %+v", d)
	}
	if d := byDom["soon.example.com"]; !d.HasSSL || d.SSLStatus != "expiring" || d.AutoRenew || d.SSLDaysLeft != 9 {
		t.Fatalf("unexpected soon.example.com: %+v", d)
	}
	if d := byDom["plain.example.com"]; d.HasSSL || d.SSLStatus != "none" || d.Enabled {
		t.Fatalf("unexpected plain.example.com: %+v", d)
	}
}
