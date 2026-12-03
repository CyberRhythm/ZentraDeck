package main

import (
	"crypto/ed25519"
	"crypto/rand"
	"errors"
	"net"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"golang.org/x/crypto/ssh"
)

func TestIsExitError(t *testing.T) {
	// Waitmsg fields are unexported, so only a zero-value ExitError can be
	// constructed here; isExitError only inspects the error's type.
	exitErr := &ssh.ExitError{}
	if !isExitError(exitErr) {
		t.Fatalf("expected *ssh.ExitError to be recognized as a command exit status")
	}

	wrapped := errors.Join(errors.New("session: command failed"), exitErr)
	if !isExitError(wrapped) {
		t.Fatalf("expected wrapped *ssh.ExitError to be recognized as a command exit status")
	}

	for _, err := range []error{
		errors.New("connection reset by peer"),
		&ssh.ExitMissingError{},
	} {
		if isExitError(err) {
			t.Fatalf("expected %v not to be treated as a command exit status", err)
		}
	}
}

func makeTestSSHKey(t *testing.T) ssh.PublicKey {
	t.Helper()
	pub, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatalf("failed to generate ed25519 key: %v", err)
	}
	sshPub, err := ssh.NewPublicKey(pub)
	if err != nil {
		t.Fatalf("failed to convert to ssh.PublicKey: %v", err)
	}
	return sshPub
}

func TestNormalizeHostInputAndTarget(t *testing.T) {
	if got := normalizeHostInput("  [2001:db8::1]  "); got != "2001:db8::1" {
		t.Fatalf("expected unbracketed IPv6, got %q", got)
	}
	if got := normalizeKnownHostTarget("192.168.1.10", 22); got != "192.168.1.10" {
		t.Fatalf("unexpected default-port IPv4 target: %q", got)
	}
	if got := normalizeKnownHostTarget("192.168.1.10", 2222); got != "[192.168.1.10]:2222" {
		t.Fatalf("unexpected custom-port IPv4 target: %q", got)
	}
	if got := normalizeKnownHostTarget("[2001:db8::1]", 22); got != "2001:db8::1" {
		t.Fatalf("unexpected default-port IPv6 target: %q", got)
	}
	if got := normalizeKnownHostTarget("[2001:db8::1]", 2200); got != "[2001:db8::1]:2200" {
		t.Fatalf("unexpected custom-port IPv6 target: %q", got)
	}
}

func TestKnownHostsRemoveAndReplace(t *testing.T) {
	dir := t.TempDir()
	appKH := filepath.Join(dir, "known_hosts")
	userKH := filepath.Join(dir, "user_known_hosts")

	keyOld := makeTestSSHKey(t)
	keyNew := makeTestSSHKey(t)
	keyOther := makeTestSSHKey(t)

	// Seed app known_hosts with default port, custom port, IPv6, and a multi-host line
	if err := replaceKnownHostKeyInFile(appKH, "10.0.0.1", 22, keyOld); err != nil {
		t.Fatalf("seed ipv4: %v", err)
	}
	if err := replaceKnownHostKeyInFile(appKH, "10.0.0.1", 2222, keyOld); err != nil {
		t.Fatalf("seed custom port: %v", err)
	}
	if err := replaceKnownHostKeyInFile(appKH, "[2001:db8::5]", 2200, keyOld); err != nil {
		t.Fatalf("seed ipv6 custom port: %v", err)
	}
	if err := replaceKnownHostKeyInFile(appKH, "10.0.0.99", 22, keyOther); err != nil {
		t.Fatalf("seed unrelated host: %v", err)
	}

	// Removing 10.0.0.1:2222 must NOT remove 10.0.0.1:22 or 10.0.0.99:22
	if err := removeKnownHostEntryFromFile(appKH, "10.0.0.1", 2222); err != nil {
		t.Fatalf("remove custom port: %v", err)
	}
	raw, _ := os.ReadFile(appKH)
	if strings.Contains(string(raw), "[10.0.0.1]:2222") {
		t.Fatalf("expected [10.0.0.1]:2222 to be removed")
	}
	if !strings.Contains(string(raw), "10.0.0.1 ") || !strings.Contains(string(raw), "10.0.0.99 ") {
		t.Fatalf("expected unrelated entries to remain intact")
	}

	// Removing IPv6 custom port
	if err := removeKnownHostEntryFromFile(appKH, "2001:db8::5", 2200); err != nil {
		t.Fatalf("remove ipv6 custom port: %v", err)
	}
	raw, _ = os.ReadFile(appKH)
	if strings.Contains(string(raw), "[2001:db8::5]:2200") {
		t.Fatalf("expected [2001:db8::5]:2200 to be removed")
	}

	// App known_hosts must take precedence over a stale key in user ~/.ssh/known_hosts
	if err := replaceKnownHostKeyInFile(userKH, "203.0.113.10", 22, keyOld); err != nil {
		t.Fatalf("seed user known_hosts: %v", err)
	}
	remote := &net.TCPAddr{IP: net.ParseIP("203.0.113.10"), Port: 22}

	// Before accepting new key: user known_hosts mismatch blocks connection
	if err := verifyOrTrustHostKeyWithFiles(appKH, userKH, "203.0.113.10:22", remote, keyNew); err == nil {
		t.Fatalf("expected mismatch error when stale key exists in user known_hosts")
	}

	// After accepting new key into app known_hosts: connection succeeds without modifying user known_hosts
	if err := replaceKnownHostKeyInFile(appKH, "203.0.113.10", 22, keyNew); err != nil {
		t.Fatalf("replace key in app known_hosts: %v", err)
	}
	if err := verifyOrTrustHostKeyWithFiles(appKH, userKH, "203.0.113.10:22", remote, keyNew); err != nil {
		t.Fatalf("expected app known_hosts to override stale user known_hosts, got: %v", err)
	}
}

func TestCleanupServerRuntimeResources(t *testing.T) {
	canceledA := false
	canceledB := false

	app := &App{
		activeTerm: map[string]*activeTermRun{
			"srv-a": {cancel: func() { canceledA = true }},
			"srv-b": {cancel: func() { canceledB = true }},
		},
		ptySessions: map[string]*ptySession{
			"pty-a1": {id: "pty-a1", serverID: "srv-a"},
			"pty-a2": {id: "pty-a2", serverID: "srv-a"},
			"pty-b1": {id: "pty-b1", serverID: "srv-b"},
		},
		alertStates: map[string]*serverAlertState{
			"srv-a": {},
			"srv-b": {},
		},
	}

	sftpPoolMu.Lock()
	sftpPool["srv-a"] = &cachedSFTP{}
	sftpPool["srv-b"] = &cachedSFTP{}
	sftpPoolMu.Unlock()
	defer func() {
		sftpPoolMu.Lock()
		delete(sftpPool, "srv-a")
		delete(sftpPool, "srv-b")
		sftpPoolMu.Unlock()
	}()

	app.cleanupServerRuntime("srv-a")

	if !canceledA {
		t.Fatalf("expected quick command for srv-a to be canceled")
	}
	if canceledB {
		t.Fatalf("expected quick command for srv-b to remain active")
	}
	if _, exists := app.activeTerm["srv-a"]; exists {
		t.Fatalf("expected activeTerm entry for srv-a to be deleted")
	}
	if _, exists := app.activeTerm["srv-b"]; !exists {
		t.Fatalf("expected activeTerm entry for srv-b to remain")
	}

	if _, exists := app.ptySessions["pty-a1"]; exists {
		t.Fatalf("expected pty-a1 to be removed")
	}
	if _, exists := app.ptySessions["pty-a2"]; exists {
		t.Fatalf("expected pty-a2 to be removed")
	}
	if psB, exists := app.ptySessions["pty-b1"]; !exists || psB.closed {
		t.Fatalf("expected pty-b1 for srv-b to remain open")
	}

	sftpPoolMu.Lock()
	_, hasSftpA := sftpPool["srv-a"]
	_, hasSftpB := sftpPool["srv-b"]
	sftpPoolMu.Unlock()
	if hasSftpA {
		t.Fatalf("expected SFTP cache for srv-a to be removed")
	}
	if !hasSftpB {
		t.Fatalf("expected SFTP cache for srv-b to remain")
	}

	if _, exists := app.alertStates["srv-a"]; exists {
		t.Fatalf("expected alert state for srv-a to be deleted")
	}
	if _, exists := app.alertStates["srv-b"]; !exists {
		t.Fatalf("expected alert state for srv-b to remain")
	}
}
