package main

import "testing"

func TestSSHKeyExchangeOrder(t *testing.T) {
	strict := sshKeyExchangeOrder(true)
	if len(strict) != 1 || strict[0] != kexMLKEM768X25519 {
		t.Fatalf("expected strict PQ KEX only, got %v", strict)
	}

	auto := sshKeyExchangeOrder(false)
	if len(auto) < 2 || auto[0] != kexMLKEM768X25519 || auto[1] != kexCurve25519 {
		t.Fatalf("expected PQ first with curve25519 fallback, got %v", auto)
	}
}

func TestIsOpenSSHPQCapable(t *testing.T) {
	cases := []struct {
		banner string
		want   bool
	}{
		{"SSH-2.0-OpenSSH_10.2p1 Ubuntu-1", true},         // Ubuntu 26.04 LTS
		{"SSH-2.0-OpenSSH_9.9p1 Ubuntu-3", true},          // Ubuntu 25.04
		{"SSH-2.0-OpenSSH_10.0p2 Debian-1", true},         // Debian 13 (Trixie)
		{"SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13", false}, // Ubuntu 24.04 LTS
		{"SSH-2.0-OpenSSH_9.2p1 Debian-2", false},         // Debian 12
		{"SSH-2.0-dropbear_2024.85", false},
	}
	for _, tc := range cases {
		if got := isOpenSSHPQCapable(tc.banner); got != tc.want {
			t.Errorf("isOpenSSHPQCapable(%q) = %v, want %v", tc.banner, got, tc.want)
		}
	}
}
