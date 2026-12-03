package main

import (
	"testing"
)

func TestValidateStackNameAndComposePath(t *testing.T) {
	if got, err := validateStackName("  Uptime_Kuma-1  "); err != nil || got != "uptime_kuma-1" {
		t.Fatalf("expected valid normalized stack name, got %q err=%v", got, err)
	}

	badNames := []string{"", "../etc", "my stack", "-leading", "app;rm -rf /", "app$(id)"}
	for _, b := range badNames {
		if _, err := validateStackName(b); err == nil {
			t.Fatalf("expected stack name %q to be rejected", b)
		}
	}

	if _, err := validateComposePath("/opt/zentradeck-stacks/uptime-kuma/docker-compose.yml"); err != nil {
		t.Fatalf("expected valid compose path, got err=%v", err)
	}
	badPaths := []string{
		"",
		"relative/docker-compose.yml",
		"/opt/zentradeck-stacks/../etc/passwd.yml",
		"/opt/zentradeck-stacks/app/docker-compose.sh",
		"/opt/app;rm -rf /docker-compose.yml",
	}
	for _, bp := range badPaths {
		if _, err := validateComposePath(bp); err == nil {
			t.Fatalf("expected compose path %q to be rejected", bp)
		}
	}
}

func TestParseDockerStacksOutput(t *testing.T) {
	raw := `===CONTAINERS===
edge-proxy|/opt/zentradeck-stacks/edge-proxy/docker-compose.yml|/opt/zentradeck-stacks/edge-proxy|running|npm-app
db-core|/srv/db/docker-compose.yml|/srv/db|running|pg-main
db-core|/srv/db/docker-compose.yml|/srv/db|exited|pg-backup
===FILES===
/opt/zentradeck-stacks/edge-proxy/docker-compose.yml
/opt/zentradeck-stacks/stopped-app/docker-compose.yml
`
	stacks := parseDockerStacksOutput(raw)
	if len(stacks) != 3 {
		t.Fatalf("expected 3 stacks, got %d: %+v", len(stacks), stacks)
	}

	byName := map[string]DockerStackInfo{}
	for _, s := range stacks {
		byName[s.Name] = s
	}

	if s := byName["edge-proxy"]; s.Status != "running" || !s.ManagedByZentra || s.RunningCount != 1 {
		t.Fatalf("unexpected edge-proxy stack: %+v", s)
	}
	if s := byName["db-core"]; s.Status != "partial" || s.ManagedByZentra || s.TotalCount != 2 || s.RunningCount != 1 {
		t.Fatalf("unexpected db-core stack: %+v", s)
	}
	if s := byName["stopped-app"]; s.Status != "stopped" || !s.ManagedByZentra || s.TotalCount != 0 {
		t.Fatalf("unexpected stopped-app stack: %+v", s)
	}
}
