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
{ID: "srv-a", Name: "Alpha", Host: "10.0.0.1", Port: 22, Username: "root", AuthType: "password", Password: "s3cret", Group: "Prod"},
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
if !bytes.HasPrefix(blob, vaultBinaryHeaderPrefix) {
t.Fatal("blob must start with exclusive ZentraDeck v2 binary header")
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
if got.Servers[0].Password != "s3cret" || got.Servers[1].PrivateKey != "KEYDATA" {
t.Fatal("secrets were not preserved through the round trip")
}
if got.Servers[1].Port != 2222 {
t.Fatalf("expected port 2222, got %d", got.Servers[1].Port)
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
"unknown v2 ver": append([]byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, 0x09}, make([]byte, 32)...),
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