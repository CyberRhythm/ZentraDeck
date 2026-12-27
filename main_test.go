package main

import (
	"os"
	"strings"
	"testing"

	"github.com/wailsapp/wails/v2/pkg/options"
)

func TestSingleInstanceLockConfigured(t *testing.T) {
	if strings.TrimSpace(singleInstanceUniqueID) == "" {
		t.Fatal("singleInstanceUniqueID must not be empty")
	}

	raw, err := os.ReadFile("main.go")
	if err != nil {
		t.Fatalf("read main.go: %v", err)
	}
	src := string(raw)
	for _, token := range []string{"SingleInstanceLock:", "UniqueId:", "OnSecondInstanceLaunch:"} {
		if !strings.Contains(src, token) {
			t.Fatalf("main.go missing %q", token)
		}
	}

	// Ensure handler safely handles calls before startup sets ctx.
	app := NewApp()
	app.setWindowHidden(true)
	app.onSecondInstanceLaunch(options.SecondInstanceData{})
	if app.isWindowHidden() {
		t.Fatal("expected onSecondInstanceLaunch to clear hidden window flag")
	}
}
