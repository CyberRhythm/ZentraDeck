package main

import (
	"testing"
)

func TestParseDockerImagesOutputAndInUseMatching(t *testing.T) {
	raw := `===PS===
111111111111abcdef|web-proxy|nginx:1.27-alpine|edge-stack
222222222222abcdef|main-db|postgres:16|db-stack
===INSPECT===
111111111111abcdef|sha256:aaaa1111bbbb2222cccc3333dddd4444
222222222222abcdef|sha256:eeee5555ffff66667777888899990000
===IMAGES===
sha256:aaaa1111bbbb2222cccc3333dddd4444|nginx|1.27-alpine|43.2MB|2 weeks ago
sha256:eeee5555ffff66667777888899990000|postgres|16|248MB|3 weeks ago
sha256:deadbeef000011112222333344445555|redis|7-alpine|41.5MB|1 month ago
sha256:99998888777766665555444433332222|<none>|<none>|120MB|2 months ago
`
	images, stacks := parseDockerImagesOutput(raw)
	if len(images) != 4 {
		t.Fatalf("expected 4 images, got %d", len(images))
	}
	if stacks["web-proxy"] != "edge-stack" || stacks["main-db"] != "db-stack" {
		t.Fatalf("unexpected stacks map: %#v", stacks)
	}

	res := summarizeDockerImages(images, stacks)
	if res.TotalCount != 4 || res.InUseCount != 2 || res.UnusedCount != 2 || res.DanglingCount != 1 {
		t.Fatalf("unexpected summary counts: %+v", res)
	}
	if !images[0].InUse || len(images[0].Containers) != 1 || images[0].Containers[0] != "web-proxy" {
		t.Fatalf("expected nginx image to be marked in-use by web-proxy: %+v", images[0])
	}
	if images[2].InUse {
		t.Fatalf("expected redis image to be unused")
	}
	if !images[3].Dangling {
		t.Fatalf("expected <none>:<none> image to be marked dangling")
	}
}

func TestDockerValidationRejectsShellInjection(t *testing.T) {
	app := &App{}
	badInputs := []string{
		"",
		"-rf",
		"nginx; rm -rf /",
		"nginx$(whoami)",
		"nginx`id`",
		"nginx | cat /etc/passwd",
		"nginx 'test'",
	}
	for _, bad := range badInputs {
		if res := app.RemoveDockerImage("srv-1", bad, false); res.Success {
			t.Fatalf("RemoveDockerImage should reject %q", bad)
		}
		if res := app.PullDockerImage("srv-1", bad); res.Success {
			t.Fatalf("PullDockerImage should reject %q", bad)
		}
	}
}
