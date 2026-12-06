package main

import (
	"bytes"
	"crypto/aes"
	"crypto/cipher"
	"crypto/hkdf"
	"crypto/hmac"
	"crypto/mlkem"
	crand "crypto/rand"
	"crypto/sha256"
	"crypto/sha512"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"encoding/pem"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"runtime/debug"
	"strings"
	"time"
	"unicode"

	"golang.org/x/crypto/argon2"

	wailsruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// Password-protected, offline, ZentraDeck-exclusive server vault export/import.
//
// Format v3 (.zdvault — binary, Post-Quantum CNSA 2.0 aligned):
//
//   Mode 0x01 (Password-only, SHA-512 + Argon2id + HKDF-SHA512 + AES-256-GCM):
//     "\x89ZDVLT\x00\x03" (8B) | 0x01 (1B) | salt (32B) | AES-256-GCM(nonce || ciphertext+tag)
//
//   Mode 0x02 (3-Factor Hybrid: Password + ML-KEM-1024 Keypair + .zdvault file):
//     "\x89ZDVLT\x00\x03" (8B) | 0x02 (1B) | salt (32B) | ML-KEM-1024 CT (1568B) | AES-256-GCM(nonce || ciphertext+tag)
//
// Legacy Format v2 (.zdvault binary, 0x02) and Format v1 (.zdsv base64) remain fully readable on import.

const (
	exportLegacyMagic   = "ZDVAULT"
	exportLegacyVersion = 1
	exportV2Version     = 2
	exportVersion       = 3

	exportV2SaltLen = 16
	exportV3SaltLen = 32

	vaultV3ModePasswordOnly byte = 0x01
	vaultV3ModeHybridMLKEM  byte = 0x02

	exportFileExt       = ".zdvault"
	exportLegacyExt     = ".zdsv"
	pqPublicKeyExt      = ".zdpub"
	pqPrivateKeyExt     = ".zdkey"
	exportMinPassLength = 10

	pqPubPEMType = "ZENTRADECK ML-KEM-1024 PUBLIC KEY"
	pqKeyPEMType = "ZENTRADECK ML-KEM-1024 RECOVERY KEY"

	argonTime    = 3
	argonMemory  = 32 * 1024 // KiB
	argonThreads = 4
	kdfMemLimit  = 96 << 20
)

var (
	vaultMagicBase          = []byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00}
	vaultV2HeaderPrefix     = []byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, byte(exportV2Version)}
	vaultV3HeaderPrefix     = []byte{0x89, 'Z', 'D', 'V', 'L', 'T', 0x00, byte(exportVersion)}
	vaultBinaryHeaderPrefix = vaultV3HeaderPrefix

	// Legacy v2 constants (kept byte-identical for backwards compatibility)
	vaultAppDomainKey = []byte("ZentraDeck::Exclusive::Vault::v2::c94f8a1e7b3d2056::OfflineOnly")
	vaultExclusiveAAD = []byte("ZentraDeck::Vault::v2::AuthenticatedContainer")

	// v3 Post-Quantum CNSA 2.0 constants
	vaultV3DomainKey    = []byte("ZentraDeck::Exclusive::Vault::v3::PostQuantum::CNSA2::OfflineOnly")
	vaultV3ExclusiveAAD = []byte("ZentraDeck::Vault::v3::PostQuantumAuthenticatedContainer")
)

type exportPayload struct {
	Version    int            `json:"version"`
	ExportedAt time.Time      `json:"exportedAt"`
	Servers    []ServerConfig `json:"servers"`
}

type ImportSummary struct {
	Added            int    `json:"added"`
	Updated          int    `json:"updated"`
	Cancelled        bool   `json:"cancelled"`
	FormatVersion    int    `json:"formatVersion"`
	PostQuantumMode  string `json:"postQuantumMode"`
	RecommendUpgrade bool   `json:"recommendUpgrade"`
}

type VaultFileInfo struct {
	Valid           bool   `json:"valid"`
	FormatVersion   int    `json:"formatVersion"`
	PostQuantumMode string `json:"postQuantumMode"`
	RequiresPQKey   bool   `json:"requiresPQKey"`
	Error           string `json:"error,omitempty"`
}

type PQKeyPairResult struct {
	PublicKeyPath  string `json:"publicKeyPath"`
	PrivateKeyPath string `json:"privateKeyPath"`
	Fingerprint    string `json:"fingerprint"`
	Algorithm      string `json:"algorithm"`
	Cancelled      bool   `json:"cancelled"`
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

func pqKeyFingerprint(pubBytes []byte) string {
	sum := sha512.Sum512(pubBytes)
	h := strings.ToUpper(hex.EncodeToString(sum[:8]))
	return fmt.Sprintf("%s-%s-%s-%s", h[0:4], h[4:8], h[8:12], h[12:16])
}

func generatePQKeyPairMaterials() (pubPEM []byte, privPEM []byte, fingerprint string, err error) {
	dk, err := mlkem.GenerateKey1024()
	if err != nil {
		return nil, nil, "", fmt.Errorf("failed to generate ML-KEM-1024 keypair: %w", err)
	}
	pubBytes := dk.EncapsulationKey().Bytes()
	seedBytes := dk.Bytes()
	defer clear(seedBytes)

	fp := pqKeyFingerprint(pubBytes)
	created := time.Now().UTC().Format(time.RFC3339)

	pubPEM = pem.EncodeToMemory(&pem.Block{
		Type: pqPubPEMType,
		Headers: map[string]string{
			"Algorithm":   "ML-KEM-1024 (NIST FIPS 203)",
			"Fingerprint": fp,
			"CreatedAt":   created,
		},
		Bytes: pubBytes,
	})
	privPEM = pem.EncodeToMemory(&pem.Block{
		Type: pqKeyPEMType,
		Headers: map[string]string{
			"Algorithm":   "ML-KEM-1024 (NIST FIPS 203)",
			"Fingerprint": fp,
			"CreatedAt":   created,
		},
		Bytes: seedBytes,
	})
	return pubPEM, privPEM, fp, nil
}

func parsePQPublicKeyPEM(data []byte) (*mlkem.EncapsulationKey1024, string, error) {
	block, _ := pem.Decode(bytes.TrimSpace(data))
	if block == nil || block.Type != pqPubPEMType {
		return nil, "", errors.New("invalid ZentraDeck ML-KEM-1024 public key file (.zdpub)")
	}
	if len(block.Bytes) != mlkem.EncapsulationKeySize1024 {
		return nil, "", errors.New("corrupted ML-KEM-1024 public key length")
	}
	ek, err := mlkem.NewEncapsulationKey1024(block.Bytes)
	if err != nil {
		return nil, "", fmt.Errorf("invalid ML-KEM-1024 public key: %w", err)
	}
	return ek, pqKeyFingerprint(block.Bytes), nil
}

func parsePQPrivateKeyPEM(data []byte) (*mlkem.DecapsulationKey1024, string, error) {
	block, _ := pem.Decode(bytes.TrimSpace(data))
	if block == nil || block.Type != pqKeyPEMType {
		return nil, "", errors.New("invalid ZentraDeck ML-KEM-1024 recovery key file (.zdkey)")
	}
	if len(block.Bytes) != mlkem.SeedSize {
		return nil, "", errors.New("corrupted ML-KEM-1024 recovery key length")
	}
	dk, err := mlkem.NewDecapsulationKey1024(block.Bytes)
	if err != nil {
		return nil, "", fmt.Errorf("invalid ML-KEM-1024 recovery key: %w", err)
	}
	return dk, pqKeyFingerprint(dk.EncapsulationKey().Bytes()), nil
}

func deriveVaultV3PasswordKey(password string, salt []byte) []byte {
	prev := debug.SetMemoryLimit(kdfMemLimit)
	defer func() { debug.SetMemoryLimit(prev); go trimProcessMemory() }()

	mac := hmac.New(sha512.New, vaultV3DomainKey)
	mac.Write([]byte("zentradeck-vault-v3-pq:"))
	mac.Write([]byte(password))
	boundSecret := mac.Sum(nil)
	defer clear(boundSecret)

	return argon2.IDKey(boundSecret, salt, argonTime, argonMemory, argonThreads, 32)
}

func deriveVaultV3AESKey(pwKey, kemShared, salt []byte, hybrid bool) ([]byte, error) {
	if hybrid {
		ikm := make([]byte, 0, len(pwKey)+len(kemShared))
		ikm = append(ikm, pwKey...)
		ikm = append(ikm, kemShared...)
		defer clear(ikm)
		return hkdf.Key(sha512.New, ikm, salt, "ZentraDeck::Vault::v3::HybridMLKEM1024::AES256GCM", 32)
	}
	return hkdf.Key(sha512.New, pwKey, salt, "ZentraDeck::Vault::v3::PasswordOnly::AES256GCM", 32)
}

func deriveVaultV2Key(password string, salt []byte) []byte {
	prev := debug.SetMemoryLimit(kdfMemLimit)
	defer func() { debug.SetMemoryLimit(prev); go trimProcessMemory() }()

	mac := hmac.New(sha256.New, vaultAppDomainKey)
	mac.Write([]byte("zentradeck-vault-v2:"))
	mac.Write([]byte(password))
	boundSecret := mac.Sum(nil)
	defer clear(boundSecret)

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

// buildExportBlob seals payload into ZentraDeck's binary v3 password-only .zdvault container.
func buildExportBlob(payload []byte, password string) ([]byte, error) {
	return buildExportBlobWithPQKey(payload, password, nil)
}

// buildExportBlobWithPQKey seals payload into ZentraDeck's binary v3 .zdvault container.
// If pubPEM is non-empty, 3-factor hybrid ML-KEM-1024 + password protection is enabled.
func buildExportBlobWithPQKey(payload []byte, password string, pubPEM []byte) ([]byte, error) {
	salt := make([]byte, exportV3SaltLen)
	if _, err := io.ReadFull(crand.Reader, salt); err != nil {
		return nil, err
	}

	pwKey := deriveVaultV3PasswordKey(password, salt)
	defer clear(pwKey)

	var (
		mode      = vaultV3ModePasswordOnly
		kemCT     []byte
		kemShared []byte
		hybrid    bool
	)

	if len(bytes.TrimSpace(pubPEM)) > 0 {
		ek, _, err := parsePQPublicKeyPEM(pubPEM)
		if err != nil {
			return nil, err
		}
		kemShared, kemCT = ek.Encapsulate()
		defer clear(kemShared)
		mode = vaultV3ModeHybridMLKEM
		hybrid = true
	}

	header := make([]byte, 0, len(vaultV3HeaderPrefix)+1+exportV3SaltLen+len(kemCT))
	header = append(header, vaultV3HeaderPrefix...)
	header = append(header, mode)
	header = append(header, salt...)
	if hybrid {
		header = append(header, kemCT...)
	}

	aad := make([]byte, 0, len(header)+len(vaultV3ExclusiveAAD))
	aad = append(aad, header...)
	aad = append(aad, vaultV3ExclusiveAAD...)

	encKey, err := deriveVaultV3AESKey(pwKey, kemShared, salt, hybrid)
	if err != nil {
		return nil, err
	}
	defer clear(encKey)

	ct, err := sealExport(payload, encKey, aad)
	if err != nil {
		return nil, err
	}

	blob := make([]byte, 0, len(header)+len(ct))
	blob = append(blob, header...)
	blob = append(blob, ct...)
	return blob, nil
}

// inspectVaultBlob parses only the unencrypted header to report version & PQ key requirements.
func inspectVaultBlob(fileData []byte) VaultFileInfo {
	if len(fileData) == 0 {
		return VaultFileInfo{Valid: false, Error: "not a ZentraDeck vault file"}
	}

	if len(fileData) >= len(vaultMagicBase)+1 && bytes.Equal(fileData[:len(vaultMagicBase)], vaultMagicBase) {
		ver := int(fileData[len(vaultMagicBase)])
		switch ver {
		case exportVersion:
			if len(fileData) < len(vaultV3HeaderPrefix)+1+exportV3SaltLen {
				return VaultFileInfo{Valid: false, Error: "truncated v3 vault header"}
			}
			mode := fileData[len(vaultV3HeaderPrefix)]
			switch mode {
			case vaultV3ModePasswordOnly:
				return VaultFileInfo{
					Valid:           true,
					FormatVersion:   exportVersion,
					PostQuantumMode: "pq-cnsa2-password",
					RequiresPQKey:   false,
				}
			case vaultV3ModeHybridMLKEM:
				minLen := len(vaultV3HeaderPrefix) + 1 + exportV3SaltLen + mlkem.CiphertextSize1024
				if len(fileData) < minLen {
					return VaultFileInfo{Valid: false, Error: "truncated hybrid ML-KEM-1024 vault header"}
				}
				return VaultFileInfo{
					Valid:           true,
					FormatVersion:   exportVersion,
					PostQuantumMode: "pq-hybrid-mlkem1024",
					RequiresPQKey:   true,
				}
			default:
				return VaultFileInfo{Valid: false, Error: fmt.Sprintf("unsupported v3 vault mode 0x%02x", mode)}
			}
		case exportV2Version:
			if len(fileData) < len(vaultV2HeaderPrefix)+exportV2SaltLen {
				return VaultFileInfo{Valid: false, Error: "truncated v2 vault header"}
			}
			return VaultFileInfo{
				Valid:           true,
				FormatVersion:   exportV2Version,
				PostQuantumMode: "classic-v2",
				RequiresPQKey:   false,
			}
		default:
			return VaultFileInfo{Valid: false, Error: fmt.Sprintf("unsupported vault format version %d", ver)}
		}
	}

	// Legacy Format v1: base64 .zdsv
	raw := make([]byte, base64.StdEncoding.DecodedLen(len(fileData)))
	n, err := base64.StdEncoding.Decode(raw, []byte(strings.TrimSpace(string(fileData))))
	if err != nil {
		return VaultFileInfo{Valid: false, Error: "not a ZentraDeck vault file"}
	}
	raw = raw[:n]
	headerLen := len(exportLegacyMagic) + 1 + exportV2SaltLen
	if len(raw) < headerLen || string(raw[:len(exportLegacyMagic)]) != exportLegacyMagic {
		return VaultFileInfo{Valid: false, Error: "not a ZentraDeck vault file"}
	}
	if raw[len(exportLegacyMagic)] != exportLegacyVersion {
		return VaultFileInfo{Valid: false, Error: fmt.Sprintf("unsupported vault format version %d", raw[len(exportLegacyMagic)])}
	}
	return VaultFileInfo{
		Valid:           true,
		FormatVersion:   exportLegacyVersion,
		PostQuantumMode: "legacy-v1",
		RequiresPQKey:   false,
	}
}

// parseExportBlob opens binary v3/v2 (.zdvault) or legacy base64 v1 (.zdsv) password-only vaults.
func parseExportBlob(fileData []byte, password string) ([]byte, error) {
	plain, _, err := parseExportBlobWithKey(fileData, password, nil)
	return plain, err
}

// parseExportBlobWithKey opens v3 (password-only or 3-factor ML-KEM-1024), v2, or legacy v1 vaults.
func parseExportBlobWithKey(fileData []byte, password string, privPEM []byte) ([]byte, VaultFileInfo, error) {
	info := inspectVaultBlob(fileData)
	if !info.Valid {
		return nil, info, errors.New(info.Error)
	}

	switch info.FormatVersion {
	case exportVersion:
		mode := fileData[len(vaultV3HeaderPrefix)]
		saltStart := len(vaultV3HeaderPrefix) + 1
		saltEnd := saltStart + exportV3SaltLen
		salt := fileData[saltStart:saltEnd]

		pwKey := deriveVaultV3PasswordKey(password, salt)
		defer clear(pwKey)

		headerLen := saltEnd
		var kemShared []byte
		hybrid := false

		if mode == vaultV3ModeHybridMLKEM {
			if len(bytes.TrimSpace(privPEM)) == 0 {
				return nil, info, errors.New("pq_key_required: this vault requires your ML-KEM-1024 recovery key (.zdkey)")
			}
			dk, _, err := parsePQPrivateKeyPEM(privPEM)
			if err != nil {
				return nil, info, err
			}
			ctEnd := saltEnd + mlkem.CiphertextSize1024
			kemCT := fileData[saltEnd:ctEnd]
			kemShared, err = dk.Decapsulate(kemCT)
			if err != nil {
				return nil, info, errors.New("wrong recovery key or corrupted vault file")
			}
			defer clear(kemShared)
			headerLen = ctEnd
			hybrid = true
		}

		header := fileData[:headerLen]
		aad := make([]byte, 0, len(header)+len(vaultV3ExclusiveAAD))
		aad = append(aad, header...)
		aad = append(aad, vaultV3ExclusiveAAD...)

		encKey, err := deriveVaultV3AESKey(pwKey, kemShared, salt, hybrid)
		if err != nil {
			return nil, info, err
		}
		defer clear(encKey)

		plain, err := openExport(fileData[headerLen:], encKey, aad)
		if err != nil {
			if hybrid {
				return nil, info, errors.New("wrong password, wrong recovery key, or corrupted vault file")
			}
			return nil, info, errors.New("wrong password or corrupted vault file")
		}
		return plain, info, nil

	case exportV2Version:
		headerLen := len(vaultV2HeaderPrefix) + exportV2SaltLen
		header := fileData[:headerLen]
		salt := fileData[len(vaultV2HeaderPrefix):headerLen]

		aad := make([]byte, 0, len(header)+len(vaultExclusiveAAD))
		aad = append(aad, header...)
		aad = append(aad, vaultExclusiveAAD...)

		key := deriveVaultV2Key(password, salt)
		defer clear(key)
		plain, err := openExport(fileData[headerLen:], key, aad)
		if err != nil {
			return nil, info, errors.New("wrong password or corrupted vault file")
		}
		return plain, info, nil

	case exportLegacyVersion:
		raw := make([]byte, base64.StdEncoding.DecodedLen(len(fileData)))
		n, err := base64.StdEncoding.Decode(raw, []byte(strings.TrimSpace(string(fileData))))
		if err != nil {
			return nil, info, errors.New("not a ZentraDeck vault file")
		}
		raw = raw[:n]
		headerLen := len(exportLegacyMagic) + 1 + exportV2SaltLen
		header := raw[:headerLen]
		salt := raw[len(exportLegacyMagic)+1 : headerLen]

		key := deriveLegacyV1Key(password, salt)
		defer clear(key)
		plain, err := openExport(raw[headerLen:], key, header)
		if err != nil {
			return nil, info, errors.New("wrong password or corrupted vault file")
		}
		return plain, info, nil

	default:
		return nil, info, fmt.Errorf("unsupported vault format version %d", info.FormatVersion)
	}
}

// GenerateVaultPQKeyPair creates an offline NIST FIPS 203 ML-KEM-1024 keypair (.zdpub + .zdkey).
func (a *App) GenerateVaultPQKeyPair() (PQKeyPairResult, error) {
	var res PQKeyPairResult
	dir, err := wailsruntime.OpenDirectoryDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Choose Folder to Save Post-Quantum Keypair (.zdpub + .zdkey)",
	})
	if err != nil {
		return res, err
	}
	dir = strings.TrimSpace(dir)
	if dir == "" {
		res.Cancelled = true
		return res, nil
	}

	pubPEM, privPEM, fp, err := generatePQKeyPairMaterials()
	if err != nil {
		return res, err
	}

	shortFP := strings.ToLower(strings.ReplaceAll(fp, "-", ""))[:8]
	baseName := fmt.Sprintf("zentradeck-pq-%s-%s", time.Now().Format("2006-01-02"), shortFP)
	pubPath := filepath.Join(dir, baseName+pqPublicKeyExt)
	privPath := filepath.Join(dir, baseName+pqPrivateKeyExt)

	if err := os.WriteFile(pubPath, pubPEM, 0644); err != nil {
		return res, err
	}
	if err := os.WriteFile(privPath, privPEM, 0600); err != nil {
		return res, err
	}

	res.PublicKeyPath = pubPath
	res.PrivateKeyPath = privPath
	res.Fingerprint = fp
	res.Algorithm = "ML-KEM-1024 (NIST FIPS 203)"
	return res, nil
}

// PickVaultPublicKeyFile lets the user choose an ML-KEM-1024 public key (.zdpub) for 3-factor export.
func (a *App) PickVaultPublicKeyFile() (string, error) {
	openPath, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Select ZentraDeck Post-Quantum Public Key (.zdpub)",
		Filters: []wailsruntime.FileFilter{
			{DisplayName: "ZentraDeck PQ Public Key (*" + pqPublicKeyExt + ")", Pattern: "*" + pqPublicKeyExt},
		},
	})
	if err != nil {
		return "", err
	}
	return strings.TrimSpace(openPath), nil
}

// PickVaultPrivateKeyFile lets the user choose an ML-KEM-1024 recovery key (.zdkey) for 3-factor import.
func (a *App) PickVaultPrivateKeyFile() (string, error) {
	openPath, err := wailsruntime.OpenFileDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title: "Select ZentraDeck Post-Quantum Recovery Key (.zdkey)",
		Filters: []wailsruntime.FileFilter{
			{DisplayName: "ZentraDeck PQ Recovery Key (*" + pqPrivateKeyExt + ")", Pattern: "*" + pqPrivateKeyExt},
		},
	})
	if err != nil {
		return "", err
	}
	return strings.TrimSpace(openPath), nil
}

// InspectVaultFile inspects a .zdvault / .zdsv header without decrypting it.
func (a *App) InspectVaultFile(filePath string) (VaultFileInfo, error) {
	p := strings.TrimSpace(filePath)
	if p == "" {
		return VaultFileInfo{Valid: false, Error: "file path is required"}, nil
	}
	data, err := os.ReadFile(p)
	if err != nil {
		return VaultFileInfo{Valid: false, Error: err.Error()}, err
	}
	return inspectVaultBlob(data), nil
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

// ExportServersSelectedPQ exports selected servers into a v3 Post-Quantum .zdvault file.
// If publicKeyPath is provided, enables 3-factor hybrid ML-KEM-1024 + password protection.
func (a *App) ExportServersSelectedPQ(serverIDs []string, password string, savePath string, publicKeyPath string) (string, error) {
	if err := validateStrongVaultPassword(password); err != nil {
		return "", err
	}

	var pubPEM []byte
	if pkPath := strings.TrimSpace(publicKeyPath); pkPath != "" {
		var err error
		pubPEM, err = os.ReadFile(pkPath)
		if err != nil {
			return "", fmt.Errorf("cannot read PQ public key (.zdpub): %w", err)
		}
		if _, _, err := parsePQPublicKeyPEM(pubPEM); err != nil {
			return "", err
		}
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
	blob, err := buildExportBlobWithPQKey(plain, password, pubPEM)
	if err != nil {
		return "", err
	}
	if err := os.WriteFile(savePath, blob, 0600); err != nil {
		return "", err
	}
	return savePath, nil
}

// ExportServersSelected exports selected servers using v3 CNSA 2.0 password-only encryption.
func (a *App) ExportServersSelected(serverIDs []string, password string, savePath string) (string, error) {
	return a.ExportServersSelectedPQ(serverIDs, password, savePath, "")
}

// ExportServersEncrypted preserves backwards compatibility by exporting all non-demo servers.
func (a *App) ExportServersEncrypted(password string) (string, error) {
	return a.ExportServersSelectedPQ(nil, password, "", "")
}

// ImportServersFromFilePQ decrypts a v3 (password or 3-factor ML-KEM-1024), v2, or v1 vault and merges servers locally.
func (a *App) ImportServersFromFilePQ(filePath, password, privateKeyPath string) (ImportSummary, error) {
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

	var privPEM []byte
	if pkPath := strings.TrimSpace(privateKeyPath); pkPath != "" {
		privPEM, err = os.ReadFile(pkPath)
		if err != nil {
			return summary, fmt.Errorf("cannot read PQ recovery key (.zdkey): %w", err)
		}
	}

	plain, info, err := parseExportBlobWithKey(fileData, password, privPEM)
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

	summary.FormatVersion = info.FormatVersion
	summary.PostQuantumMode = info.PostQuantumMode
	summary.RecommendUpgrade = info.FormatVersion < exportVersion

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

// ImportServersFromFile decrypts a user-picked .zdvault / .zdsv file and merges servers locally.
func (a *App) ImportServersFromFile(filePath, password string) (ImportSummary, error) {
	return a.ImportServersFromFilePQ(filePath, password, "")
}

// ImportServersEncrypted preserves backwards compatibility by opening a file dialog then importing.
func (a *App) ImportServersEncrypted(password string) (ImportSummary, error) {
	return a.ImportServersFromFilePQ("", password, "")
}
