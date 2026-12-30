package main

import "testing"

func TestParseDockerStatsOutput(t *testing.T) {
	raw := "a1b2c3d4e5f6|api-gateway|12.45%|128.5MiB / 1GiB|12.54%\n" +
		"f6e5d4c3b2a1|web-frontend|0.80%|42MiB / 512MiB|8.20%\n"
	stats := parseDockerStatsOutput(raw)
	if len(stats) != 2 {
		t.Fatalf("expected 2 stats, got %d", len(stats))
	}
	if stats[0].ID != "a1b2c3d4e5f6" || stats[0].CPUPercent != 12.5 || stats[0].MemPercent != 12.5 {
		t.Fatalf("unexpected first stat: %+v", stats[0])
	}
	if stats[1].MemUsage != "42MiB / 512MiB" {
		t.Fatalf("unexpected memUsage: %q", stats[1].MemUsage)
	}
}

func TestGetDockerStatsDemo(t *testing.T) {
	app := NewApp()
	demos := app.GetDemoServers()
	if len(demos) == 0 {
		t.Fatal("expected demo servers")
	}
	demoID := demos[0].ID

	res := app.GetDockerStats(demoID)
	if !res.Success {
		t.Fatalf("expected GetDockerStats success, got error: %s", res.Error)
	}
	if len(res.Stats) == 0 {
		t.Fatalf("expected running container stats in demo mode")
	}
}
