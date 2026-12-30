package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestBuildFolderUploadPlan(t *testing.T) {
	tmp := t.TempDir()
	srcDir := filepath.Join(tmp, "my-site")
	nestedDir := filepath.Join(srcDir, "assets", "css")
	emptyDir := filepath.Join(srcDir, "empty-sub")

	if err := os.MkdirAll(nestedDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(emptyDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(srcDir, "index.html"), []byte("<h1>Hi</h1>"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(nestedDir, "app.css"), []byte("body{}"), 0644); err != nil {
		t.Fatal(err)
	}

	baseName, items, err := buildFolderUploadPlan(srcDir, "/var/www")
	if err != nil {
		t.Fatalf("buildFolderUploadPlan failed: %v", err)
	}
	if baseName != "my-site" {
		t.Fatalf("baseName = %q, want %q", baseName, "my-site")
	}

	seen := make(map[string]bool)
	for _, it := range items {
		seen[it.RemotePath] = it.IsDir
	}

	wantPaths := map[string]bool{
		"/var/www/my-site":                    true,
		"/var/www/my-site/assets":             true,
		"/var/www/my-site/assets/css":         true,
		"/var/www/my-site/empty-sub":          true,
		"/var/www/my-site/index.html":         false,
		"/var/www/my-site/assets/css/app.css": false,
	}
	for p, wantDir := range wantPaths {
		gotDir, ok := seen[p]
		if !ok {
			t.Fatalf("expected remote path %q missing from plan", p)
		}
		if gotDir != wantDir {
			t.Fatalf("path %q isDir=%v, want %v", p, gotDir, wantDir)
		}
	}
}

func TestBuildFolderUploadPlanRejectsRegularFile(t *testing.T) {
	tmp := t.TempDir()
	f := filepath.Join(tmp, "plain.txt")
	if err := os.WriteFile(f, []byte("hello"), 0644); err != nil {
		t.Fatal(err)
	}
	if _, _, err := buildFolderUploadPlan(f, "/var/www"); err == nil {
		t.Fatalf("expected error when passing a regular file instead of folder")
	}
}

func TestUploadLocalFolderDemoServer(t *testing.T) {
	app := NewApp()
	demos := app.GetDemoServers()
	if len(demos) == 0 {
		t.Fatal("expected at least one demo server")
	}
	demoID := demos[0].ID

	tmp := t.TempDir()
	srcDir := filepath.Join(tmp, "deploy-bundle")
	subDir := filepath.Join(srcDir, "config")
	if err := os.MkdirAll(subDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(srcDir, "README.txt"), []byte("bundle root"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(subDir, "env.conf"), []byte("MODE=prod"), 0644); err != nil {
		t.Fatal(err)
	}

	res := app.uploadLocalFolder(demoID, "/var/www", srcDir)
	if !res.Success {
		t.Fatalf("uploadLocalFolder failed: %s", res.Message)
	}

	list := app.SFTPListDir(demoID, "/var/www/deploy-bundle")
	if !list.Success {
		t.Fatalf("SFTPListDir uploaded root failed: %s", list.Error)
	}
	foundReadme := false
	foundConfigDir := false
	for _, e := range list.Entries {
		if e.Name == "README.txt" && !e.IsDir {
			foundReadme = true
		}
		if e.Name == "config" && e.IsDir {
			foundConfigDir = true
		}
	}
	if !foundReadme || !foundConfigDir {
		t.Fatalf("uploaded entries missing: readme=%v configDir=%v", foundReadme, foundConfigDir)
	}

	readRes := app.SFTPReadFile(demoID, "/var/www/deploy-bundle/config/env.conf")
	if !readRes.Success || readRes.Content != "MODE=prod" {
		t.Fatalf("nested uploaded file mismatch: success=%v content=%q err=%s",
			readRes.Success, readRes.Content, readRes.Error)
	}
}
