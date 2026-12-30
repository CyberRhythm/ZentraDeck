package main

import "testing"

func TestNormalizeAppearanceSettings(t *testing.T) {
	tests := []struct {
		name      string
		inTheme   string
		wantTheme string
	}{
		{"bento preserved", "bento", "bento"},
		{"cockpit preserved", "cockpit", "cockpit"},
		{"atelier preserved", "atelier", "atelier"},
		{"original preserved", "original", "original"},
		{"uppercase trimmed", "  Cockpit ", "cockpit"},
		{"legacy classic maps to original", "classic", "original"},
		{"legacy carbon falls back to bento", "carbon", "bento"},
		{"empty falls back to bento", "", "bento"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			s := defaultSettings()
			s.UiTheme = tc.inTheme
			normalizeAppearanceSettings(&s)
			if s.UiTheme != tc.wantTheme {
				t.Fatalf("UiTheme = %q, want %q", s.UiTheme, tc.wantTheme)
			}
		})
	}
}

func TestSettingsPersistAcrossRestart(t *testing.T) {
	dir := t.TempDir()

	shells := []struct {
		uiTheme       string
		terminalTheme string
		terminalFont  string
		fontSize      int
		cursor        string
	}{
		{"atelier", "paper-light", "fira-code", 15, "block"},
		{"cockpit", "tokyo-night", "jetbrains-mono", 14, "underline"},
		{"original", "dracula", "ibm-plex-mono", 12, "bar"},
		{"bento", "catppuccin-mocha", "geist-mono", 16, "block"},
	}

	for _, tc := range shells {
		app1 := NewApp()
		want := defaultSettings()
		want.UiTheme = tc.uiTheme
		want.TerminalTheme = tc.terminalTheme
		want.TerminalFont = tc.terminalFont
		want.TerminalFontSize = tc.fontSize
		want.TerminalCursor = tc.cursor
		want.OnboardingDone = true

		saved, err := app1.saveSettingsToDir(dir, want)
		if err != nil {
			t.Fatalf("saveSettingsToDir failed: %v", err)
		}
		if saved.UiTheme != tc.uiTheme || saved.TerminalTheme != tc.terminalTheme {
			t.Fatalf("saved mismatch: got (%q, %q), want (%q, %q)",
				saved.UiTheme, saved.TerminalTheme, tc.uiTheme, tc.terminalTheme)
		}

		// Simulate full process/system restart with a fresh App instance
		app2 := NewApp()
		if err := app2.loadSettingsFromDir(dir); err != nil {
			t.Fatalf("loadSettingsFromDir failed: %v", err)
		}
		got := app2.GetSettings()
		if got.UiTheme != tc.uiTheme {
			t.Fatalf("after restart UiTheme = %q, want %q", got.UiTheme, tc.uiTheme)
		}
		if got.TerminalTheme != tc.terminalTheme {
			t.Fatalf("after restart TerminalTheme = %q, want %q", got.TerminalTheme, tc.terminalTheme)
		}
		if got.TerminalFont != tc.terminalFont {
			t.Fatalf("after restart TerminalFont = %q, want %q", got.TerminalFont, tc.terminalFont)
		}
		if got.TerminalFontSize != tc.fontSize {
			t.Fatalf("after restart TerminalFontSize = %d, want %d", got.TerminalFontSize, tc.fontSize)
		}
		if got.TerminalCursor != tc.cursor {
			t.Fatalf("after restart TerminalCursor = %q, want %q", got.TerminalCursor, tc.cursor)
		}
		if !got.OnboardingDone {
			t.Fatalf("after restart OnboardingDone = false, want true")
		}
	}
}
