package main

import (
	"os"
	"strings"
	"testing"
)

func TestBuildFirewallCheck(t *testing.T) {
	for _, fw := range []string{"ufw", "firewalld", "nftables", "iptables"} {
		item := buildFirewallCheck(fw)
		if item.Status != "pass" || item.Points != 15 || item.Value != fw {
			t.Fatalf("buildFirewallCheck(%q) = %+v, want pass/15/%s", fw, item, fw)
		}
		if item.FixHint != "" {
			t.Fatalf("expected empty FixHint when firewall %q is active, got %q", fw, item.FixHint)
		}
	}

	for _, noneVal := range []string{"", "none", "   "} {
		item := buildFirewallCheck(noneVal)
		if item.Status != "fail" || item.Points != 0 {
			t.Fatalf("buildFirewallCheck(%q) = %+v, want fail/0", noneVal, item)
		}
		if !strings.Contains(item.FixHint, "ufw allow OpenSSH") {
			t.Fatalf("expected OpenSSH guidance in FixHint, got %q", item.FixHint)
		}
	}
}

func TestFirewallScriptsSupportNonRootUFW(t *testing.T) {
	for _, file := range []string{"security_cron.go", "app.go"} {
		raw, err := os.ReadFile(file)
		if err != nil {
			t.Fatalf("read %s: %v", file, err)
		}
		src := string(raw)
		for _, token := range []string{"/usr/sbin/ufw", "sudo -n", "/etc/ufw/ufw.conf", "ENABLED"} {
			if !strings.Contains(src, token) {
				t.Fatalf("%s missing non-root UFW detection token %q", file, token)
			}
		}
	}
}
