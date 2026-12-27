package main

import (
	"strings"
	"testing"
	"time"
)

func TestBuildCaddySiteBlock(t *testing.T) {
	blk := buildCaddySiteBlock("api.example.com", 8080)
	for _, want := range []string{
		"# >>> ZENTRADECK-SITE: api.example.com",
		"api.example.com {",
		"reverse_proxy 127.0.0.1:8080",
		"# <<< ZENTRADECK-SITE: api.example.com",
	} {
		if !strings.Contains(blk, want) {
			t.Fatalf("buildCaddySiteBlock missing %q:\n%s", want, blk)
		}
	}
}

func TestParseDomainsOverviewWithCaddy(t *testing.T) {
	raw := strings.Join([]string{
		"===META===",
		"NGINX_INSTALLED=0",
		"NGINX_RUNNING=0",
		"CERTBOT_INSTALLED=0",
		"CERTBOT_TIMER=0",
		"CADDY_INSTALLED=1",
		"CADDY_RUNNING=1",
		"===SITES===",
		"===CERTS===",
		"===RENEW===",
		"===CADDY_SITES===",
		"caddy.example.com|127.0.0.1:3000|/etc/caddy/Caddyfile",
	}, "\n")

	res := parseDomainsOverviewOutput(raw, time.Now())
	if !res.CaddyInstalled || !res.CaddyRunning {
		t.Fatalf("expected CaddyInstalled & CaddyRunning true, got %+v", res)
	}
	if len(res.Domains) != 1 {
		t.Fatalf("expected 1 Caddy domain, got %d", len(res.Domains))
	}
	d := res.Domains[0]
	if d.Domain != "caddy.example.com" || d.ProxyType != "caddy" || d.UpstreamPort != 3000 || !d.HasSSL || !d.AutoRenew {
		t.Fatalf("unexpected Caddy site info: %+v", d)
	}
}
