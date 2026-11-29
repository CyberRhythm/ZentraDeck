package main

import (
"bytes"
"crypto/aes"
"crypto/cipher"
"crypto/hmac"
crand "crypto/rand"
"crypto/sha256"
"encoding/base64"
"encoding/json"
"errors"
"fmt"
"io"
"os"
"runtime/debug"
"strings"
"time"
"unicode"

"golang.org/x/crypto/argon2"

wailsruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// Password-protected, offline, ZentraDeck-exclusive server vault export/import.
//
// Format v2 (.zdvault — binary, non-text):
//
//"\x89ZDVLT\x00\x02" (8 bytes) | salt (16 bytes) | AES-256-GCM(nonce || ciphertext+tag)
//
// Key derivation binds the user's strong password to ZentraDeck's internal domain
// key via HMAC-SHA256 before running Argon2id (t=3, m=32 MiB, p=4), and authenticates
// the binary header + exclusive domain tag as GCM AAD. Files cannot be inspected as
// text or decrypted by generic external tools without ZentraDeck and the user's password.
//
// Legacy v1 (.zdsv — base64 "ZDVAULT" header) remains readable during import.

const (
exportLegacyMagic   = "ZDVAULT"
exportLegacyVersion = 1
exportVersion       = 2
exportSaltLen       = 16
exportFileExt       = ".zdvault"
exportLegacyExt     = ".zdsv"
exportMinPassLength = 10

argonTime    = 3
argonMemory  = 32 * 1024 // KiB
argonThreads = 4
kdfMemLimit  = 96 << 20
)

var (
vaultBinaryHeaderPrefix = []byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, byte(exportVersion)}
vaultAppDomainKey       = []byte("ZentraDeck::Exclusive::Vault::v2::c94f8a1e7b3d2056::OfflineOnly")
vaultExclusiveAAD       = []byte("ZentraDeck::Vault::v2::AuthenticatedContainer")
)

type exportPayload struct {
Version    int            `json:"version"`
ExportedAt time.Time      `json:"exportedAt"`
Servers    []ServerConfig `json:"servers"`
}

type ImportSummary struct {
Added     int  `json:"added"`
Updated   int  `json:"updated"`
Cancelled bool `json:"cancelled"`
}

func validateStrongVaultPassword(password string) error {
runes := []rune(password)
if len(runes) < exportMinPassLength {
return fmt.Errorf("password must be at least %d characters", exportMinPassLength)
}
var hasUpper, hasLower, hasDigit, hasSpecial bool
for _, r := range runes {
switch {
case unicode.IsUpper(r):
hasUpper = true
case unicode.IsLower(r):
hasLower = true
case unicode.IsDigit(r):
hasDigit = true
case !unicode.IsSpace(r):
hasSpecial = true
}
}
if !hasUpper || !hasLower || !hasDigit || !hasSpecial {
return errors.New("password must include uppercase, lowercase, a number, and a special character")
}
return nil
}

func deriveVaultV2Key(password string, salt []byte) []byte {
prev := debug.SetMemoryLimit(kdfMemLimit)
defer func() { debug.SetMemoryLimit(prev); go trimProcessMemory() }()

mac := hmac.New(sha256.New, vaultAppDomainKey)
mac.Write([]byte("zentradeck-vault-v2:"))
mac.Write([]byte(password))
boundSecret := mac.Sum(nil)

return argon2.IDKey(boundSecret, salt, argonTime, argonMemory, argonThreads, 32)
}

func deriveLegacyV1Key(password string, salt []byte) []byte {
prev := debug.SetMemoryLimit(kdfMemLimit)
defer func() { debug.SetMemoryLimit(prev); go trimProcessMemory() }()
return argon2.IDKey([]byte(password), salt, argonTime, argonMemory, argonThreads, 32)
}

func sealExport(plaintext, key, aad []byte) ([]byte, error) {
block, err := aes.NewCipher(key)
if err != nil {
return nil, err
}
gcm, err := cipher.NewGCM(block)
if err != nil {
return nil, err
}
nonce := make([]byte, gcm.NonceSize())
if _, err := io.ReadFull(crand.Reader, nonce); err != nil {
return nil, err
}
return gcm.Seal(nonce, nonce, plaintext, aad), nil
}

func openExport(data, key, aad []byte) ([]byte, error) {
block, err := aes.NewCipher(key)
if err != nil {
return nil, err
}
gcm, err := cipher.NewGCM(block)
if err != nil {
return nil, err
}
if len(data) < gcm.NonceSize() {
return nil, errors.New("truncated data")
}
return gcm.Open(nil, data[:gcm.NonceSize()], data[gcm.NonceSize():], aad)
}

// buildExportBlob seals payload into ZentraDeck's binary v2 .zdvault container.
func buildExportBlob(payload []byte, password string) ([]byte, error) {
salt := make([]byte, exportSaltLen)
if _, err := io.ReadFull(crand.Reader, salt); err != nil {
return nil, err
}

header := make([]byte, 0, len(vaultBinaryHeaderPrefix)+exportSaltLen)
header = append(header, vaultBinaryHeaderPrefix...)
header = append(header, salt...)

aad := make([]byte, 0, len(header)+len(vaultExclusiveAAD))
aad = append(aad, header...)
aad = append(aad, vaultExclusiveAAD...)

key := deriveVaultV2Key(password, salt)
ct, err := sealExport(payload, key, aad)
if err != nil {
return nil, err
}

blob := make([]byte, 0, len(header)+len(ct))
blob = append(blob, header...)
blob = append(blob, ct...)
return blob, nil
}

// parseExportBlob opens binary v2 (.zdvault) or legacy base64 v1 (.zdsv) vaults.
func parseExportBlob(fileData []byte, password string) ([]byte, error) {
if len(fileData) == 0 {
return nil, errors.New("not a ZentraDeck vault file")
}

// Format v2: proprietary binary .zdvault
if len(fileData) >= len(vaultBinaryHeaderPrefix)+exportSaltLen &&
bytes.Equal(fileData[:len(vaultBinaryHeaderPrefix)-1], vaultBinaryHeaderPrefix[:len(vaultBinaryHeaderPrefix)-1]) {
ver := fileData[len(vaultBinaryHeaderPrefix)-1]
if ver != byte(exportVersion) {
return nil, fmt.Errorf("unsupported vault format version %d", ver)
}
headerLen := len(vaultBinaryHeaderPrefix) + exportSaltLen
header := fileData[:headerLen]
salt := fileData[len(vaultBinaryHeaderPrefix):headerLen]

aad := make([]byte, 0, len(header)+len(vaultExclusiveAAD))
aad = append(aad, header...)
aad = append(aad, vaultExclusiveAAD...)

key := deriveVaultV2Key(password, salt)
plain, err := openExport(fileData[headerLen:], key, aad)
if err != nil {
return nil, errors.New("wrong password or corrupted vault file")
}
return plain, nil
}

// Legacy Format v1: base64 .zdsv
raw := make([]byte, base64.StdEncoding.DecodedLen(len(fileData)))
n, err := base64.StdEncoding.Decode(raw, []byte(strings.TrimSpace(string(fileData))))
if err != nil {
return nil, errors.New("not a ZentraDeck vault file")
}
raw = raw[:n]

headerLen := len(exportLegacyMagic) + 1 + exportSaltLen
if len(raw) < headerLen || string(raw[:len(exportLegacyMagic)]) != exportLegacyMagic {
return nil, errors.New("not a ZentraDeck vault file")
}
if raw[len(exportLegacyMagic)] != exportLegacyVersion {
return nil, fmt.Errorf("unsupported vault format version %d", raw[len(exportLegacyMagic)])
}
header := raw[:headerLen]
salt := raw[len(exportLegacyMagic)+1 : headerLen]

key := deriveLegacyV1Key(password, salt)
plain, err := openExport(raw[headerLen:], key, header)
if err != nil {
return nil, errors.New("wrong password or corrupted vault file")
}
return plain, nil
}

// PickVaultExportPath lets the user choose where to save the encrypted .zdvault file.
func (a *App) PickVaultExportPath() (string, error) {
defaultName := fmt.Sprintf("zentradeck-vault-%s%s", time.Now().Format("2006-01-02"), exportFileExt)
savePath, err := wailsruntime.SaveFileDialog(a.ctx, wailsruntime.SaveDialogOptions{
Title:           "Choose ZentraDeck Vault Destination",
DefaultFilename: defaultName,
Filters: []wailsruntime.FileFilter{
{DisplayName: "ZentraDeck Encrypted Vault (*" + exportFileExt + ")", Pattern: "*" + exportFileExt},
},
})
if err != nil {
return "", err
}
savePath = strings.TrimSpace(savePath)
if savePath == "" {
return "", nil
}
if !strings.HasSuffix(strings.ToLower(savePath), exportFileExt) {
savePath += exportFileExt
}
return savePath, nil
}

// PickVaultImportFile lets the user pick an encrypted .zdvault (or legacy .zdsv) file.
func (a *App) PickVaultImportFile() (string, error) {
openPath, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
Title: "Select ZentraDeck Vault File",
Filters: []wailsruntime.FileFilter{
{DisplayName: "ZentraDeck Vault Files (*.zdvault, *.zdsv)", Pattern: "*.zdvault;*.zdsv"},
},
})
if err != nil {
return "", err
}
return strings.TrimSpace(openPath), nil
}

// ExportServersSelected exports only the selected server IDs (or all real servers if empty)
// into an exclusive ZentraDeck .zdvault file protected by a strong user password.
func (a *App) ExportServersSelected(serverIDs []string, password string, savePath string) (string, error) {
if err := validateStrongVaultPassword(password); err != nil {
return "", err
}

wanted := make(map[string]bool, len(serverIDs))
for _, id := range serverIDs {
id = strings.TrimSpace(id)
if id != "" {
wanted[id] = true
}
}

a.mu.Lock()
list := make([]ServerConfig, 0, len(a.servers))
for _, s := range a.servers {
if s.IsDemo {
continue
}
if len(wanted) == 0 || wanted[s.ID] {
list = append(list, s)
}
}
a.mu.Unlock()

if len(list) == 0 {
return "", errors.New("no servers selected for export")
}

savePath = strings.TrimSpace(savePath)
if savePath == "" {
picked, err := a.PickVaultExportPath()
if err != nil {
return "", err
}
if picked == "" {
return "", nil
}
savePath = picked
} else if !strings.HasSuffix(strings.ToLower(savePath), exportFileExt) {
savePath += exportFileExt
}

payload := exportPayload{Version: exportVersion, ExportedAt: time.Now().UTC(), Servers: list}
plain, err := json.Marshal(payload)
if err != nil {
return "", err
}
blob, err := buildExportBlob(plain, password)
if err != nil {
return "", err
}
if err := os.WriteFile(savePath, blob, 0600); err != nil {
return "", err
}
return savePath, nil
}

// ExportServersEncrypted preserves backwards compatibility by exporting all non-demo servers.
func (a *App) ExportServersEncrypted(password string) (string, error) {
return a.ExportServersSelected(nil, password, "")
}

// ImportServersFromFile decrypts a user-picked .zdvault / .zdsv file and merges servers locally.
func (a *App) ImportServersFromFile(filePath, password string) (ImportSummary, error) {
var summary ImportSummary

openPath := strings.TrimSpace(filePath)
if openPath == "" {
picked, err := a.PickVaultImportFile()
if err != nil {
return summary, err
}
if picked == "" {
summary.Cancelled = true
return summary, nil
}
openPath = picked
}
if strings.TrimSpace(password) == "" {
return summary, errors.New("vault password is required")
}

fileData, err := os.ReadFile(openPath)
if err != nil {
return summary, err
}
plain, err := parseExportBlob(fileData, password)
if err != nil {
return summary, err
}
var payload exportPayload
if err := json.Unmarshal(plain, &payload); err != nil {
return summary, errors.New("wrong password or corrupted vault file")
}
if payload.Version > exportVersion {
return summary, fmt.Errorf("file was created by a newer ZentraDeck version (format v%d)", payload.Version)
}

a.mu.Lock()
defer a.mu.Unlock()
for _, imported := range payload.Servers {
if imported.IsDemo || strings.HasPrefix(imported.ID, "demo-") {
continue
}
if strings.TrimSpace(imported.ID) == "" {
imported.ID = newID()
}
merged := false
for i := range a.servers {
if a.servers[i].ID == imported.ID {
imported = mergeExistingSecrets(imported, a.servers[i])
imported.IsDemo = false
a.servers[i] = imported
summary.Updated++
merged = true
break
}
}
if !merged {
imported.IsDemo = false
a.servers = append(a.servers, imported)
summary.Added++
}
}
if summary.Added > 0 || summary.Updated > 0 {
if err := a.saveServersLocked(); err != nil {
return ImportSummary{}, err
}
}
return summary, nil
}

// ImportServersEncrypted preserves backwards compatibility by opening a file dialog then importing.
func (a *App) ImportServersEncrypted(password string) (ImportSummary, error) {
return a.ImportServersFromFile("", password)
}