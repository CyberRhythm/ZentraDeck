package main

import (
	"strings"
	"testing"
)

func TestBuildDockerExecCommand(t *testing.T) {
	cmd := buildDockerExecCommand("a1b2c3d4e5f6")

	if !strings.HasPrefix(cmd, "sh -c '") || !strings.HasSuffix(cmd, "'") {
		t.Fatalf("expected POSIX sh -c single-quoted wrapper, got: %s", cmd)
	}
	inner := cmd[len("sh -c '") : len(cmd)-1]
	if strings.Contains(inner, "'") {
		t.Fatalf("unexpected inner single quote in wrapped command: %s", inner)
	}

	requiredParts := []string{
		"PATH=",
		"docker ps -q",
		"sudo -n docker ps -q",
		"exec docker exec -it -e TERM=xterm-256color a1b2c3d4e5f6",
		"exec sudo -n docker exec -it -e TERM=xterm-256color a1b2c3d4e5f6",
		"exec sudo docker exec -it -e TERM=xterm-256color a1b2c3d4e5f6",
		"command -v bash",
		"command -v ash",
		"exec sh",
	}
	for _, part := range requiredParts {
		if !strings.Contains(cmd, part) {
			t.Fatalf("command missing %q: %s", part, cmd)
		}
	}
}

func TestStartPTYValidationAndDemoContainer(t *testing.T) {
	app := NewApp()
	demos := app.GetDemoServers()
	if len(demos) == 0 {
		t.Fatal("expected at least one demo server")
	}
	demoID := demos[0].ID

	bad := app.StartPTY(demoID, "bad;rm -rf /", 80, 24)
	if bad.Success {
		t.Fatalf("expected invalid container id to be rejected")
	}

	ok := app.StartPTY(demoID, "a1b2c3d4e5f6", 100, 30)
	if !ok.Success || ok.SessionID == "" {
		t.Fatalf("expected demo docker shell PTY to succeed, got: %+v", ok)
	}
	app.ClosePTY(ok.SessionID)
}
