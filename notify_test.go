package main

import "testing"

func TestShouldHideOnClose(t *testing.T) {
	tests := []struct {
		name           string
		forceQuit      bool
		minimizeToTray bool
		traySupported  bool
		wantHide       bool
	}{
		{
			name:           "windows/linux minimizes to tray when enabled",
			forceQuit:      false,
			minimizeToTray: true,
			traySupported:  true,
			wantHide:       true,
		},
		{
			name:           "windows/linux exits when minimize to tray disabled",
			forceQuit:      false,
			minimizeToTray: false,
			traySupported:  true,
			wantHide:       false,
		},
		{
			name:           "windows/linux exits on explicit force quit",
			forceQuit:      true,
			minimizeToTray: true,
			traySupported:  true,
			wantHide:       false,
		},
		{
			name:           "macOS always exits cleanly even if minimizeToTray was saved as true",
			forceQuit:      false,
			minimizeToTray: true,
			traySupported:  false,
			wantHide:       false,
		},
		{
			name:           "macOS exits cleanly when minimizeToTray is false",
			forceQuit:      false,
			minimizeToTray: false,
			traySupported:  false,
			wantHide:       false,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := shouldHideOnClose(tc.forceQuit, tc.minimizeToTray, tc.traySupported)
			if got != tc.wantHide {
				t.Fatalf("shouldHideOnClose(%v, %v, %v) = %v, want %v",
					tc.forceQuit, tc.minimizeToTray, tc.traySupported, got, tc.wantHide)
			}
		})
	}
}
