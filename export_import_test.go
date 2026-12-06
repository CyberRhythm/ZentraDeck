package main

import (
	"bytes"
	"encoding/json"
	"testing"
	"time"
)

func TestStrongPasswordPolicy(t *testing.T) {
	weak := []string{"", "1234", "12345678", "abcdefghij", "Abcdefgh12", "abcdef12!@", "ABCDEF12!@", "Abc!1234"}
	for _, pw := range weak {
		if err := validateStrongVaultPassword(pw); err == nil {
			t.Fatalf("expected weak password %q to be rejected", pw)
		}
	}
	strong := []string{"Zentra!2026#Key", "MyS3rv3r@Vault99", "P@ssw0rd!Strong"}
	for _, pw := range strong {
		if err := validateStrongVaultPassword(pw); err != nil {
			t.Fatalf("expected strong password %q to pass, got %v", pw, err)
		}
	}
}

func TestExportBlobRoundTrip(t *testing.T) {
	servers := []ServerConfig{
		{ID: "srv-a", Name: "Alpha", Host: "10.0.0.1", Port: 22, Username: "root", AuthType: "password", Password: "s3cret", Group: "Prod", RequirePostQuantum: true},
		{ID: "srv-b", Name: "Beta", Host: "10.0.0.2", Port: 2222, Username: "ubuntu", AuthType: "key", PrivateKey: "KEYDATA", Group: "Dev"},
	}
	payload, err := newTestExportPayload(servers)
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}

	blob, err := buildExportBlob(payload, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("buildExportBlob: %v", err)
	}
	if !bytes.HasPrefix(blob, vaultV3HeaderPrefix) {
		t.Fatal("blob must start with exclusive ZentraDeck v3 Post-Quantum binary header")
	}

	info := inspectVaultBlob(blob)
	if !info.Valid || info.FormatVersion != 3 || info.PostQuantumMode != "pq-cnsa2-password" || info.RequiresPQKey {
		t.Fatalf("unexpected v3 password-only inspect info: %+v", info)
	}

	plain, err := parseExportBlob(blob, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("parseExportBlob with right password: %v", err)
	}
	var got exportPayload
	if err := json.Unmarshal(plain, &got); err != nil {
		t.Fatalf("unmarshal decrypted payload: %v", err)
	}
	if len(got.Servers) != 2 {
		t.Fatalf("expected 2 servers, got %d", len(got.Servers))
	}
	if got.Servers[0].Password != "s3cret" || !got.Servers[0].RequirePostQuantum || got.Servers[1].PrivateKey != "KEYDATA" {
		t.Fatal("secrets or PQ settings were not preserved through the round trip")
	}
	if got.Servers[1].Port != 2222 {
		t.Fatalf("expected port 2222, got %d", got.Servers[1].Port)
	}
}

func TestVaultV3HybridMLKEM1024RoundTripAndFailures(t *testing.T) {
	pubPEM, privPEM, fp, err := generatePQKeyPairMaterials()
	if err != nil {
		t.Fatalf("generatePQKeyPairMaterials: %v", err)
	}
	_, wrongPrivPEM, _, err := generatePQKeyPairMaterials()
	if err != nil {
		t.Fatalf("generate second keypair: %v", err)
	}

	_, pubFP, err := parsePQPublicKeyPEM(pubPEM)
	if err != nil || pubFP != fp {
		t.Fatalf("public key fingerprint mismatch: got %q want %q (err=%v)", pubFP, fp, err)
	}
	_, privFP, err := parsePQPrivateKeyPEM(privPEM)
	if err != nil || privFP != fp {
		t.Fatalf("private key fingerprint mismatch: got %q want %q (err=%v)", privFP, fp, err)
	}

	payload, err := newTestExportPayload([]ServerConfig{
		{ID: "srv-pq", Name: "QuantumNode", Host: "10.10.0.9", Port: 22, Username: "admin", Password: "ultra-secret", RequirePostQuantum: true},
	})
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}

	blob, err := buildExportBlobWithPQKey(payload, "Zentra!2026#Vault", pubPEM)
	if err != nil {
		t.Fatalf("buildExportBlobWithPQKey: %v", err)
	}

	info := inspectVaultBlob(blob)
	if !info.Valid || info.FormatVersion != 3 || info.PostQuantumMode != "pq-hybrid-mlkem1024" || !info.RequiresPQKey {
		t.Fatalf("unexpected v3 hybrid inspect info: %+v", info)
	}

	// 1. Fails without recovery key
	if _, _, err := parseExportBlobWithKey(blob, "Zentra!2026#Vault", nil); err == nil {
		t.Fatal("expected error when .zdkey is missing for hybrid vault")
	}

	// 2. Fails with wrong recovery key even with correct password
	if _, _, err := parseExportBlobWithKey(blob, "Zentra!2026#Vault", wrongPrivPEM); err == nil {
		t.Fatal("expected error with wrong .zdkey recovery key")
	}

	// 3. Fails with wrong password even with correct recovery key
	if _, _, err := parseExportBlobWithKey(blob, "Wrong!2026#Pass", privPEM); err == nil {
		t.Fatal("expected error with wrong password on hybrid vault")
	}

	// 4. Tampering with the 1568-byte ML-KEM-1024 ciphertext in header must fail GCM AAD authentication
	tamperedKEM := bytes.Clone(blob)
	tamperedKEM[len(vaultV3HeaderPrefix)+1+exportV3SaltLen+42] ^= 0x80
	if _, _, err := parseExportBlobWithKey(tamperedKEM, "Zentra!2026#Vault", privPEM); err == nil {
		t.Fatal("expected tampered ML-KEM-1024 ciphertext to fail authentication")
	}

	// 5. Succeeds with all 3 factors (.zdvault + .zdkey + password)
	plain, gotInfo, err := parseExportBlobWithKey(blob, "Zentra!2026#Vault", privPEM)
	if err != nil {
		t.Fatalf("parseExportBlobWithKey with valid 3 factors: %v", err)
	}
	if gotInfo.PostQuantumMode != "pq-hybrid-mlkem1024" {
		t.Fatalf("unexpected mode: %s", gotInfo.PostQuantumMode)
	}
	var got exportPayload
	if err := json.Unmarshal(plain, &got); err != nil {
		t.Fatalf("unmarshal payload: %v", err)
	}
	if len(got.Servers) != 1 || got.Servers[0].Password != "ultra-secret" {
		t.Fatalf("hybrid decrypted payload mismatch: %+v", got.Servers)
	}
}

func TestVaultV2BackwardsCompatibility(t *testing.T) {
	payload, err := json.Marshal(exportPayload{
		Version:    exportV2Version,
		ExportedAt: time.Now().UTC(),
		Servers:    []ServerConfig{{ID: "legacy-v2", Name: "OldBox", Host: "192.168.1.5", Password: "v2-password"}},
	})
	if err != nil {
		t.Fatalf("marshal v2 payload: %v", err)
	}

	// Build a genuine Format v2 blob identically to v0.6.x
	salt := bytes.Repeat([]byte{0x42}, exportV2SaltLen)
	header := append(bytes.Clone(vaultV2HeaderPrefix), salt...)
	aad := append(bytes.Clone(header), vaultExclusiveAAD...)
	key := deriveVaultV2Key("Zentra!2026#Vault", salt)
	ct, err := sealExport(payload, key, aad)
	if err != nil {
		t.Fatalf("seal v2: %v", err)
	}
	v2Blob := append(header, ct...)

	info := inspectVaultBlob(v2Blob)
	if !info.Valid || info.FormatVersion != 2 || info.PostQuantumMode != "classic-v2" || info.RequiresPQKey {
		t.Fatalf("unexpected v2 inspect info: %+v", info)
	}

	plain, gotInfo, err := parseExportBlobWithKey(v2Blob, "Zentra!2026#Vault", nil)
	if err != nil {
		t.Fatalf("failed to open legacy v2 blob: %v", err)
	}
	if gotInfo.FormatVersion != 2 {
		t.Fatalf("expected format version 2, got %d", gotInfo.FormatVersion)
	}
	var got exportPayload
	if err := json.Unmarshal(plain, &got); err != nil {
		t.Fatalf("unmarshal v2 payload: %v", err)
	}
	if len(got.Servers) != 1 || got.Servers[0].Password != "v2-password" {
		t.Fatalf("v2 payload mismatch: %+v", got.Servers)
	}
}

func TestExportBlobWrongPassword(t *testing.T) {
	payload, err := newTestExportPayload([]ServerConfig{{ID: "srv-a", Name: "Alpha"}})
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}
	blob, err := buildExportBlob(payload, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("buildExportBlob: %v", err)
	}
	if _, err := parseExportBlob(blob, "Wrong!2026#Pass"); err == nil {
		t.Fatal("expected an error with the wrong password")
	}
}

func TestExportBlobRejectsGarbage(t *testing.T) {
	for name, data := range map[string][]byte{
		"empty":          {},
		"not base64":     []byte("!!!not-base64!!!"),
		"wrong magic":    []byte("WGZJVUxUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"),
		"too short":      []byte("WkRWQVVMVDE="),
		"unknown vX ver": append([]byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, 0x09}, make([]byte, 48)...),
		"unknown v3 mod": append([]byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, 0x03, 0x99}, make([]byte, 48)...),
	} {
		if _, err := parseExportBlob(data, "Zentra!2026#Vault"); err == nil {
			t.Fatalf("%s: expected an error", name)
		}
	}
}

func TestExportBlobTamperDetection(t *testing.T) {
	payload, err := newTestExportPayload([]ServerConfig{{ID: "srv-a", Name: "Alpha"}})
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}
	blob, err := buildExportBlob(payload, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("buildExportBlob: %v", err)
	}
	tampered := bytes.Clone(blob)
	tampered[len(tampered)-4] ^= 0x01
	if _, err := parseExportBlob(tampered, "Zentra!2026#Vault"); err == nil {
		t.Fatal("expected tampered blob to fail authentication")
	}
}

func TestExportBlobFreshSalt(t *testing.T) {
	payload, err := newTestExportPayload([]ServerConfig{{ID: "srv-a"}})
	if err != nil {
		t.Fatalf("marshal payload: %v", err)
	}
	a, err := buildExportBlob(payload, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("buildExportBlob #1: %v", err)
	}
	b, err := buildExportBlob(payload, "Zentra!2026#Vault")
	if err != nil {
		t.Fatalf("buildExportBlob #2: %v", err)
	}
	if bytes.Equal(a, b) {
		t.Fatal("two exports of the same payload must differ (fresh salt/nonce per file)")
	}
}

func newTestExportPayload(servers []ServerConfig) ([]byte, error) {
	return json.Marshal(exportPayload{Version: exportVersion, ExportedAt: time.Now().UTC(), Servers: servers})
}
