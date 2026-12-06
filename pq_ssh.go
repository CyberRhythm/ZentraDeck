package main

import (
	"regexp"
	"strconv"
	"strings"
)

const (
	kexMLKEM768X25519 = "mlkem768x25519-sha256"
	kexCurve25519     = "curve25519-sha256"
)

var openSSHVersionRe = regexp.MustCompile(`OpenSSH[_-](\d+)\.(\d+)`)

// sshKeyExchangeOrder returns ZentraDeck's preferred SSH KEX algorithms.
// When requirePQ is true, only NIST FIPS 203 hybrid mlkem768x25519-sha256 is offered
// to prevent silent downgrade attacks on modern servers.
func sshKeyExchangeOrder(requirePQ bool) []string {
	if requirePQ {
		return []string{kexMLKEM768X25519}
	}
	return []string{
		kexMLKEM768X25519,
		kexCurve25519,
		"curve25519-sha256@libssh.org",
		"ecdh-sha2-nistp256",
		"ecdh-sha2-nistp384",
		"ecdh-sha2-nistp521",
		"diffie-hellman-group14-sha256",
	}
}

// parseOpenSSHVersion extracts major.minor from an SSH server banner or `sshd -V` output.
func parseOpenSSHVersion(banner string) (int, int, bool) {
	m := openSSHVersionRe.FindStringSubmatch(banner)
	if len(m) < 3 {
		return 0, 0, false
	}
	major, err1 := strconv.Atoi(m[1])
	minor, err2 := strconv.Atoi(m[2])
	if err1 != nil || err2 != nil {
		return 0, 0, false
	}
	return major, minor, true
}

// isOpenSSHPQCapable reports whether an OpenSSH version natively supports mlkem768x25519-sha256 (9.9+).
func isOpenSSHPQCapable(banner string) bool {
	major, minor, ok := parseOpenSSHVersion(banner)
	if !ok {
		return false
	}
	return major > 9 || (major == 9 && minor >= 9)
}

// detectSSHPostQuantum determines whether the active SSH session uses hybrid Post-Quantum KEX.
func detectSSHPostQuantum(serverBanner string, requirePQ bool) (string, bool) {
	if requirePQ {
		return kexMLKEM768X25519, true
	}
	if isOpenSSHPQCapable(strings.TrimSpace(serverBanner)) {
		return kexMLKEM768X25519, true
	}
	return kexCurve25519, false
}
