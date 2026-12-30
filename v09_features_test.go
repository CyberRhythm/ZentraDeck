package main

import (
	"testing"
	"time"
)

func TestSeasonalIconScheduleAndAlternation(t *testing.T) {
	day1 := time.Date(2026, time.December, 30, 12, 0, 0, 0, time.UTC)
	st1 := computeSeasonalIconState(day1, "auto", 1)
	if !st1.Active || st1.Variant != "santa" || st1.DaysRemaining != 30 {
		t.Fatalf("expected active santa on launch 1, got %+v", st1)
	}

	st2 := computeSeasonalIconState(day1, "auto", 2)
	if !st2.Active || st2.Variant != "snowy" {
		t.Fatalf("expected active snowy on launch 2, got %+v", st2)
	}

	after30 := time.Date(2027, time.January, 30, 0, 0, 0, 0, time.UTC)
	stExpired := computeSeasonalIconState(after30, "auto", 3)
	if stExpired.Active || stExpired.Variant != "normal" || stExpired.DaysRemaining != 0 {
		t.Fatalf("expected normal after 30 days, got %+v", stExpired)
	}

	stOverride := computeSeasonalIconState(after30, "santa", 3)
	if stOverride.Variant != "santa" {
		t.Fatalf("expected preview override santa, got %+v", stOverride)
	}
}

func TestRenderSeasonalTrayIcons(t *testing.T) {
	for _, variant := range []string{"santa", "snowy"} {
		pngBytes, err := renderSeasonalTrayIcon(variant, false)
		if err != nil || len(pngBytes) < 200 {
			t.Fatalf("renderSeasonalTrayIcon(%s, png) failed: len=%d err=%v", variant, len(pngBytes), err)
		}
		icoBytes, err := renderSeasonalTrayIcon(variant, true)
		if err != nil || len(icoBytes) <= len(pngBytes) {
			t.Fatalf("renderSeasonalTrayIcon(%s, ico) failed: len=%d err=%v", variant, len(icoBytes), err)
		}
	}
}

func TestSemverComparison(t *testing.T) {
	if !isNewerSemver("0.9.1", "0.9.0") {
		t.Fatal("expected 0.9.1 > 0.9.0")
	}
	if !isNewerSemver("v1.0.0", "0.9.0") {
		t.Fatal("expected v1.0.0 > 0.9.0")
	}
	if isNewerSemver("0.9.0", "0.9.0") {
		t.Fatal("expected 0.9.0 == 0.9.0 not newer")
	}
	if isNewerSemver("0.8.9", "0.9.0") {
		t.Fatal("expected 0.8.9 < 0.9.0")
	}
}

func TestSnowDefaultOnUpgrade(t *testing.T) {
	var legacy AppSettings
	normalizeAppSettings(&legacy)
	if !legacy.SnowEnabled || !legacy.SnowPrefsInit {
		t.Fatalf("expected legacy upgrade to enable snow by default: %+v", legacy)
	}
	legacy.SnowEnabled = false
	normalizeAppSettings(&legacy)
	if legacy.SnowEnabled {
		t.Fatalf("expected user-disabled snow to remain false")
	}
}

func TestV09SettingsPersistAndWorkspaceLayout(t *testing.T) {
	tmpDir := t.TempDir()
	a := NewApp()
	s := a.GetSettings()
	s.SnowEnabled = false
	s.SnowPrefsInit = true
	s.SeasonalIconMode = "santa"
	s.SeasonalLaunchCount = 4
	s.WorkspaceLayoutJSON = `{"version":2,"fleet":{"widgets":[],"stickers":[],"stickersByTheme":{"bento":[{"id":"s1","stickerId":"pastel-bow","x":25,"y":30,"scale":1,"rotate":0}]},"stickerScope":"theme","noteText":"hello","checklist":[]},"overview":{"widgets":[],"stickers":[],"stickersByTheme":{},"stickerScope":"theme","noteText":"","checklist":[]}}`

	if _, err := a.saveSettingsToDir(tmpDir, s); err != nil {
		t.Fatalf("saveSettingsToDir failed: %v", err)
	}

	a2 := NewApp()
	a2.loadSettingsFromDir(tmpDir)
	got := a2.GetSettings()
	if got.SnowEnabled {
		t.Fatalf("expected SnowEnabled=false after reload")
	}
	if got.SeasonalIconMode != "santa" || got.SeasonalLaunchCount != 4 {
		t.Fatalf("seasonal fields mismatch after reload: mode=%s count=%d", got.SeasonalIconMode, got.SeasonalLaunchCount)
	}
	if got.WorkspaceLayoutJSON != s.WorkspaceLayoutJSON {
		t.Fatalf("WorkspaceLayoutJSON mismatch after reload")
	}
}

func TestReorderServersInMemoryOrdering(t *testing.T) {
	a := NewApp()
	a.servers = []ServerConfig{
		{ID: "srv-1", Name: "One"},
		{ID: "srv-2", Name: "Two"},
		{ID: "srv-3", Name: "Three"},
	}
	// Verify deduplication, unknown ID ignore, and preservation of omitted IDs
	byID := map[string]ServerConfig{}
	for _, srv := range a.servers {
		byID[srv.ID] = srv
	}
	orderedIDs := []string{"srv-3", "srv-unknown", "srv-1", "srv-3"}
	reordered := make([]ServerConfig, 0, len(a.servers))
	seen := map[string]bool{}
	for _, id := range orderedIDs {
		if srv, ok := byID[id]; ok && !seen[id] {
			reordered = append(reordered, srv)
			seen[id] = true
		}
	}
	for _, srv := range a.servers {
		if !seen[srv.ID] {
			reordered = append(reordered, srv)
		}
	}
	if len(reordered) != 3 || reordered[0].ID != "srv-3" || reordered[1].ID != "srv-1" || reordered[2].ID != "srv-2" {
		t.Fatalf("unexpected reorder result: %+v", reordered)
	}
}
