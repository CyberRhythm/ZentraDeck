package main

import (
	"encoding/base64"
	"fmt"
	"path"
	"regexp"
	"sort"
	"strings"
	"sync"
)

type DockerStackInfo struct {
	Name            string   `json:"name"`
	ConfigPath      string   `json:"configPath"`
	WorkDir         string   `json:"workDir"`
	RunningCount    int      `json:"runningCount"`
	TotalCount      int      `json:"totalCount"`
	Containers      []string `json:"containers"`
	ManagedByZentra bool     `json:"managedByZentra"`
	Status          string   `json:"status"` // running | partial | stopped
}

type DockerStacksResult struct {
	Success bool              `json:"success"`
	Stacks  []DockerStackInfo `json:"stacks"`
	Error   string            `json:"error"`
}

type DockerStackFileResult struct {
	Success bool   `json:"success"`
	Path    string `json:"path"`
	Content string `json:"content"`
	Error   string `json:"error"`
}

type DockerDeployResult struct {
	Success    bool   `json:"success"`
	StackName  string `json:"stackName"`
	ConfigPath string `json:"configPath"`
	Output     string `json:"output"`
	Error      string `json:"error"`
}

var (
	validComposeStackName = regexp.MustCompile(`^[a-z0-9][a-z0-9_-]{0,62}$`)
	validComposeFilePath  = regexp.MustCompile(`^/[a-zA-Z0-9._/@+-]+\.ya?ml$`)

	demoStacksMu sync.Mutex
	demoStacks   = map[string]map[string]*demoComposeStack{}
)

type demoComposeStack struct {
	info DockerStackInfo
	yaml string
}

const composeCmdShellSnippet = `DC=""
if docker compose version >/dev/null 2>&1; then
  DC="docker compose"
elif sudo -n docker compose version >/dev/null 2>&1; then
  DC="sudo -n docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  DC="docker-compose"
elif sudo -n docker-compose version >/dev/null 2>&1; then
  DC="sudo -n docker-compose"
else
  echo "Docker Compose is not installed on this server" >&2
  exit 1
fi`

func validateStackName(name string) (string, error) {
	n := strings.ToLower(strings.TrimSpace(name))
	if !validComposeStackName.MatchString(n) {
		return "", fmt.Errorf("invalid stack name: use lowercase letters, numbers, hyphens, or underscores (1-63 chars)")
	}
	return n, nil
}

func validateComposePath(p string) (string, error) {
	cleaned := strings.TrimSpace(p)
	if cleaned == "" || strings.Contains(cleaned, "..") || !validComposeFilePath.MatchString(cleaned) {
		return "", fmt.Errorf("invalid docker-compose file path")
	}
	return cleaned, nil
}

func isZentraManagedPath(p string) bool {
	return strings.Contains(p, "/zentradeck-stacks/")
}

func seedDemoStacks() map[string]*demoComposeStack {
	return map[string]*demoComposeStack{
		"/opt/zentradeck-stacks/edge-proxy/docker-compose.yml": {
			info: DockerStackInfo{
				Name:            "edge-proxy",
				ConfigPath:      "/opt/zentradeck-stacks/edge-proxy/docker-compose.yml",
				WorkDir:         "/opt/zentradeck-stacks/edge-proxy",
				RunningCount:    1,
				TotalCount:      1,
				Containers:      []string{"nginx-proxy"},
				ManagedByZentra: true,
				Status:          "running",
			},
			yaml: "services:\n  nginx-proxy:\n    image: nginx:1.27-alpine\n    container_name: nginx-proxy\n    restart: unless-stopped\n    ports:\n      - \"80:80\"\n      - \"443:443\"\n",
		},
		"/opt/zentradeck-stacks/core-data/docker-compose.yml": {
			info: DockerStackInfo{
				Name:            "core-data",
				ConfigPath:      "/opt/zentradeck-stacks/core-data/docker-compose.yml",
				WorkDir:         "/opt/zentradeck-stacks/core-data",
				RunningCount:    2,
				TotalCount:      2,
				Containers:      []string{"postgres-main", "redis-cache"},
				ManagedByZentra: true,
				Status:          "running",
			},
			yaml: "services:\n  postgres:\n    image: postgres:16-alpine\n    container_name: postgres-main\n    restart: unless-stopped\n    environment:\n      POSTGRES_PASSWORD: change-me\n    ports:\n      - \"5432:5432\"\n\n  redis:\n    image: redis:7-alpine\n    container_name: redis-cache\n    restart: unless-stopped\n    ports:\n      - \"6379:6379\"\n",
		},
	}
}

func ensureDemoStacksLocked(serverID string) map[string]*demoComposeStack {
	m, ok := demoStacks[serverID]
	if !ok {
		m = seedDemoStacks()
		demoStacks[serverID] = m
	}
	return m
}

func parseDockerStacksOutput(raw string) []DockerStackInfo {
	sections := map[string][]string{}
	cur := ""
	for _, line := range strings.Split(strings.ReplaceAll(raw, "\r\n", "\n"), "\n") {
		t := strings.TrimSpace(line)
		switch t {
		case "===CONTAINERS===", "===FILES===":
			cur = t
			continue
		}
		if cur != "" && t != "" {
			sections[cur] = append(sections[cur], t)
		}
	}

	byKey := map[string]*DockerStackInfo{}
	byName := map[string]*DockerStackInfo{}

	for _, line := range sections["===CONTAINERS==="] {
		parts := strings.SplitN(line, "|", 5)
		if len(parts) < 5 {
			continue
		}
		proj := strings.TrimSpace(parts[0])
		cfgFiles := strings.TrimSpace(parts[1])
		workDir := strings.TrimSpace(parts[2])
		state := strings.ToLower(strings.TrimSpace(parts[3]))
		cname := strings.TrimSpace(parts[4])

		if proj == "" {
			continue
		}
		cfgPath := ""
		if cfgFiles != "" {
			// Docker may separate multiple compose files with comma
			cfgPath = strings.TrimSpace(strings.Split(cfgFiles, ",")[0])
		}
		if cfgPath == "" && workDir != "" {
			cfgPath = path.Join(workDir, "docker-compose.yml")
		}
		if workDir == "" && cfgPath != "" {
			workDir = path.Dir(cfgPath)
		}

		key := cfgPath
		if key == "" {
			key = "proj:" + proj
		}
		st, ok := byKey[key]
		if !ok {
			st = &DockerStackInfo{
				Name:            proj,
				ConfigPath:      cfgPath,
				WorkDir:         workDir,
				Containers:      []string{},
				ManagedByZentra: isZentraManagedPath(cfgPath) || isZentraManagedPath(workDir),
			}
			byKey[key] = st
			byName[proj] = st
		}
		st.TotalCount++
		if state == "running" {
			st.RunningCount++
		}
		if cname != "" {
			st.Containers = append(st.Containers, cname)
		}
	}

	for _, fpath := range sections["===FILES==="] {
		fp := strings.TrimSpace(fpath)
		if fp == "" {
			continue
		}
		if _, exists := byKey[fp]; exists {
			continue
		}
		dir := path.Dir(fp)
		name := path.Base(dir)
		if existing, ok := byName[name]; ok {
			if existing.ConfigPath == "" {
				existing.ConfigPath = fp
				existing.WorkDir = dir
				existing.ManagedByZentra = isZentraManagedPath(fp)
			}
			continue
		}
		st := &DockerStackInfo{
			Name:            name,
			ConfigPath:      fp,
			WorkDir:         dir,
			Containers:      []string{},
			ManagedByZentra: isZentraManagedPath(fp),
		}
		byKey[fp] = st
		byName[name] = st
	}

	out := make([]DockerStackInfo, 0, len(byKey))
	for _, st := range byKey {
		sort.Strings(st.Containers)
		switch {
		case st.TotalCount > 0 && st.RunningCount == st.TotalCount:
			st.Status = "running"
		case st.RunningCount > 0:
			st.Status = "partial"
		default:
			st.Status = "stopped"
		}
		out = append(out, *st)
	}

	sort.Slice(out, func(i, j int) bool {
		if out[i].ManagedByZentra != out[j].ManagedByZentra {
			return out[i].ManagedByZentra
		}
		return strings.ToLower(out[i].Name) < strings.ToLower(out[j].Name)
	})
	return out
}

func (a *App) ListDockerStacks(serverID string) DockerStacksResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DockerStacksResult{Success: false, Stacks: []DockerStackInfo{}, Error: "server_not_found"}
	}

	if cfg.IsDemo {
		demoStacksMu.Lock()
		m := ensureDemoStacksLocked(serverID)
		list := make([]DockerStackInfo, 0, len(m))
		for _, item := range m {
			list = append(list, item.info)
		}
		demoStacksMu.Unlock()
		sort.Slice(list, func(i, j int) bool {
			return strings.ToLower(list[i].Name) < strings.ToLower(list[j].Name)
		})
		return DockerStacksResult{Success: true, Stacks: list}
	}

	script := `if ! command -v docker >/dev/null 2>&1; then echo "__NO_DOCKER__"; exit 0; fi
echo "===CONTAINERS==="
docker ps -a --format '{{.Label "com.docker.compose.project"}}|{{.Label "com.docker.compose.project.config_files"}}|{{.Label "com.docker.compose.project.working_dir"}}|{{.State}}|{{.Names}}' 2>/dev/null || sudo -n docker ps -a --format '{{.Label "com.docker.compose.project"}}|{{.Label "com.docker.compose.project.config_files"}}|{{.Label "com.docker.compose.project.working_dir"}}|{{.State}}|{{.Names}}' 2>/dev/null
echo "===FILES==="
for f in /opt/zentradeck-stacks/*/docker-compose.yml /opt/zentradeck-stacks/*/docker-compose.yaml "$HOME"/zentradeck-stacks/*/docker-compose.yml "$HOME"/zentradeck-stacks/*/docker-compose.yaml; do
  [ -f "$f" ] && echo "$f"
done`

	out, err := a.runSSHCommand(cfg, script)
	if err != nil && strings.TrimSpace(out) == "" {
		return DockerStacksResult{Success: false, Stacks: []DockerStackInfo{}, Error: err.Error()}
	}
	if strings.Contains(out, "__NO_DOCKER__") {
		return DockerStacksResult{Success: false, Stacks: []DockerStackInfo{}, Error: "Docker is not installed on this server"}
	}

	stacks := parseDockerStacksOutput(out)
	return DockerStacksResult{Success: true, Stacks: stacks}
}

func (a *App) ReadDockerStackFile(serverID, configPath string) DockerStackFileResult {
	p, err := validateComposePath(configPath)
	if err != nil {
		return DockerStackFileResult{Success: false, Path: configPath, Error: err.Error()}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DockerStackFileResult{Success: false, Path: p, Error: "server_not_found"}
	}

	if cfg.IsDemo {
		demoStacksMu.Lock()
		defer demoStacksMu.Unlock()
		m := ensureDemoStacksLocked(serverID)
		if st, exists := m[p]; exists {
			return DockerStackFileResult{Success: true, Path: p, Content: st.yaml}
		}
		return DockerStackFileResult{Success: false, Path: p, Error: "compose file not found"}
	}

	cmd := fmt.Sprintf("cat '%s' 2>/dev/null || sudo -n cat '%s' 2>&1", p, p)
	out, err := a.runSSHCommand(cfg, cmd)
	if err != nil {
		msg := strings.TrimSpace(out)
		if msg == "" {
			msg = err.Error()
		}
		return DockerStackFileResult{Success: false, Path: p, Error: msg}
	}
	return DockerStackFileResult{Success: true, Path: p, Content: out}
}

func (a *App) SaveDockerStackFile(serverID, configPath, content string, applyUp bool) ActionResult {
	p, err := validateComposePath(configPath)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	if strings.TrimSpace(content) == "" {
		return ActionResult{Success: false, Message: "compose file content cannot be empty"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoStacksMu.Lock()
		defer demoStacksMu.Unlock()
		m := ensureDemoStacksLocked(serverID)
		if st, exists := m[p]; exists {
			st.yaml = content
			if applyUp {
				st.info.Status = "running"
				if st.info.TotalCount == 0 {
					st.info.TotalCount = 1
				}
				st.info.RunningCount = st.info.TotalCount
				return ActionResult{Success: true, Message: fmt.Sprintf("Saved & applied %s (demo mode)", st.info.Name)}
			}
			return ActionResult{Success: true, Message: fmt.Sprintf("Saved %s (demo mode)", p)}
		}
		return ActionResult{Success: false, Message: "compose file not found"}
	}

	b64 := base64.StdEncoding.EncodeToString([]byte(content))
	applySnippet := ""
	if applyUp {
		applySnippet = fmt.Sprintf(`
%s
if ! $DC -f '%s' config -q >/dev/null 2>&1; then
  ERR=$($DC -f '%s' config 2>&1)
  if [ -f "$BAK" ]; then
    cp "$BAK" '%s' 2>/dev/null || sudo -n cp "$BAK" '%s' 2>/dev/null
  fi
  echo "Invalid Compose YAML (reverted): $ERR" >&2
  exit 1
fi
$DC -f '%s' up -d --remove-orphans 2>&1`, composeCmdShellSnippet, p, p, p, p, p)
	}

	script := fmt.Sprintf(`set -e
TARGET='%s'
BAK="${TARGET}.zentra.bak"
if [ -f "$TARGET" ]; then
  cp "$TARGET" "$BAK" 2>/dev/null || sudo -n cp "$TARGET" "$BAK" 2>/dev/null || true
fi
if [ -w "$TARGET" ] || [ -w "$(dirname "$TARGET")" ]; then
  printf '%%s' '%s' | base64 -d > "$TARGET"
else
  printf '%%s' '%s' | base64 -d | sudo -n tee "$TARGET" >/dev/null
fi%s`, p, b64, b64, applySnippet)

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	if applyUp {
		if msg == "" {
			msg = fmt.Sprintf("Saved and applied %s", path.Base(path.Dir(p)))
		}
		return ActionResult{Success: true, Message: msg}
	}
	return ActionResult{Success: true, Message: fmt.Sprintf("Saved %s", p)}
}

func (a *App) DeployDockerStack(serverID, stackName, yamlContent string) DockerDeployResult {
	name, err := validateStackName(stackName)
	if err != nil {
		return DockerDeployResult{Success: false, Error: err.Error()}
	}
	if strings.TrimSpace(yamlContent) == "" {
		return DockerDeployResult{Success: false, StackName: name, Error: "compose YAML cannot be empty"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DockerDeployResult{Success: false, StackName: name, Error: "server_not_found"}
	}

	if cfg.IsDemo {
		cfgPath := fmt.Sprintf("/opt/zentradeck-stacks/%s/docker-compose.yml", name)
		demoStacksMu.Lock()
		m := ensureDemoStacksLocked(serverID)
		m[cfgPath] = &demoComposeStack{
			info: DockerStackInfo{
				Name:            name,
				ConfigPath:      cfgPath,
				WorkDir:         path.Dir(cfgPath),
				RunningCount:    1,
				TotalCount:      1,
				Containers:      []string{name},
				ManagedByZentra: true,
				Status:          "running",
			},
			yaml: yamlContent,
		}
		demoStacksMu.Unlock()

		// Also surface container in demo state so Containers tab reflects the new deployment
		a.mu.Lock()
		if st, exists := a.demoStates[serverID]; exists {
			found := false
			for _, c := range st.containers {
				if c.Name == name {
					found = true
					break
				}
			}
			if !found {
				img := name + ":latest"
				for _, ln := range strings.Split(yamlContent, "\n") {
					tr := strings.TrimSpace(ln)
					if strings.HasPrefix(tr, "image:") {
						img = strings.Trim(strings.TrimSpace(strings.TrimPrefix(tr, "image:")), "\"'")
						break
					}
				}
				st.containers = append([]DockerContainer{{
					ID:     fmt.Sprintf("demo%08x", len(st.containers)+101),
					Name:   name,
					Image:  img,
					State:  "running",
					Status: "Up Just now",
					Ports:  "deployed via App Store",
				}}, st.containers...)
			}
		}
		a.mu.Unlock()

		return DockerDeployResult{
			Success:    true,
			StackName:  name,
			ConfigPath: cfgPath,
			Output:     fmt.Sprintf("Stack '%s' deployed in demo mode at %s", name, cfgPath),
		}
	}

	b64 := base64.StdEncoding.EncodeToString([]byte(yamlContent))
	script := fmt.Sprintf(`set -e
%s
BASE="/opt/zentradeck-stacks"
if [ -w "/opt" ] || [ -w "$BASE" ]; then
  mkdir -p "$BASE/%s"
  STACK_DIR="$BASE/%s"
  printf '%%s' '%s' | base64 -d > "$STACK_DIR/docker-compose.yml"
elif sudo -n true >/dev/null 2>&1; then
  sudo -n mkdir -p "$BASE/%s"
  STACK_DIR="$BASE/%s"
  printf '%%s' '%s' | base64 -d | sudo -n tee "$STACK_DIR/docker-compose.yml" >/dev/null
else
  STACK_DIR="$HOME/zentradeck-stacks/%s"
  mkdir -p "$STACK_DIR"
  printf '%%s' '%s' | base64 -d > "$STACK_DIR/docker-compose.yml"
fi
CFG="$STACK_DIR/docker-compose.yml"
echo "__STACK_PATH__:$CFG"
$DC -p '%s' -f "$CFG" up -d 2>&1`, composeCmdShellSnippet, name, name, b64, name, name, b64, name, b64, name)

	out, err := a.runSSHCommand(cfg, script)
	cfgPath := ""
	cleanLines := make([]string, 0)
	for _, line := range strings.Split(strings.ReplaceAll(out, "\r\n", "\n"), "\n") {
		if strings.HasPrefix(line, "__STACK_PATH__:") {
			cfgPath = strings.TrimSpace(strings.TrimPrefix(line, "__STACK_PATH__:"))
			continue
		}
		cleanLines = append(cleanLines, line)
	}
	cleanOut := strings.TrimSpace(strings.Join(cleanLines, "\n"))
	if err != nil {
		errMsg := cleanOut
		if errMsg == "" {
			errMsg = err.Error()
		}
		return DockerDeployResult{
			Success:    false,
			StackName:  name,
			ConfigPath: cfgPath,
			Output:     cleanOut,
			Error:      errMsg,
		}
	}
	if cleanOut == "" {
		cleanOut = fmt.Sprintf("Deployed stack %s", name)
	}
	return DockerDeployResult{
		Success:    true,
		StackName:  name,
		ConfigPath: cfgPath,
		Output:     cleanOut,
	}
}

func (a *App) ControlDockerStack(serverID, configPath, action string, removeVolumes bool) ActionResult {
	p, err := validateComposePath(configPath)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	switch action {
	case "up", "pull_recreate", "restart", "stop", "down":
	default:
		return ActionResult{Success: false, Message: "unsupported stack action"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoStacksMu.Lock()
		defer demoStacksMu.Unlock()
		m := ensureDemoStacksLocked(serverID)
		st, exists := m[p]
		if !exists {
			return ActionResult{Success: false, Message: "stack not found"}
		}
		switch action {
		case "up", "pull_recreate", "restart":
			st.info.Status = "running"
			if st.info.TotalCount == 0 {
				st.info.TotalCount = 1
			}
			st.info.RunningCount = st.info.TotalCount
		case "stop", "down":
			st.info.Status = "stopped"
			st.info.RunningCount = 0
		}
		return ActionResult{Success: true, Message: fmt.Sprintf("%s: %s completed (demo mode)", st.info.Name, action)}
	}

	var opCmd string
	switch action {
	case "up":
		opCmd = fmt.Sprintf(`$DC -f '%s' up -d 2>&1`, p)
	case "pull_recreate":
		opCmd = fmt.Sprintf(`$DC -f '%s' pull 2>&1 && $DC -f '%s' up -d --remove-orphans 2>&1`, p, p)
	case "restart":
		opCmd = fmt.Sprintf(`$DC -f '%s' restart 2>&1`, p)
	case "stop":
		opCmd = fmt.Sprintf(`$DC -f '%s' stop 2>&1`, p)
	case "down":
		if removeVolumes {
			opCmd = fmt.Sprintf(`$DC -f '%s' down -v 2>&1`, p)
		} else {
			opCmd = fmt.Sprintf(`$DC -f '%s' down 2>&1`, p)
		}
	}

	script := fmt.Sprintf("set -e\n%s\n%s", composeCmdShellSnippet, opCmd)
	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	if msg == "" {
		msg = fmt.Sprintf("Stack %s completed", action)
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) DeleteDockerStack(serverID, configPath string, removeVolumes bool, removeDir bool) ActionResult {
	p, err := validateComposePath(configPath)
	if err != nil {
		return ActionResult{Success: false, Message: err.Error()}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoStacksMu.Lock()
		m := ensureDemoStacksLocked(serverID)
		st, exists := m[p]
		if !exists {
			demoStacksMu.Unlock()
			return ActionResult{Success: false, Message: "stack not found"}
		}
		name := st.info.Name
		delete(m, p)
		demoStacksMu.Unlock()
		return ActionResult{Success: true, Message: fmt.Sprintf("Removed stack %s (demo mode)", name)}
	}

	volFlag := ""
	if removeVolumes {
		volFlag = " -v"
	}

	rmDirSnippet := ""
	if removeDir && isZentraManagedPath(p) {
		dir := path.Dir(p)
		if strings.HasSuffix(dir, "/zentradeck-stacks") || dir == "/" {
			return ActionResult{Success: false, Message: "refusing to delete root stacks directory"}
		}
		rmDirSnippet = fmt.Sprintf("\nrm -rf '%s' 2>/dev/null || sudo -n rm -rf '%s' 2>&1", dir, dir)
	}

	script := fmt.Sprintf("set -e\n%s\n$DC -f '%s' down%s --remove-orphans 2>&1%s", composeCmdShellSnippet, p, volFlag, rmDirSnippet)
	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	if msg == "" {
		msg = fmt.Sprintf("Removed stack %s", path.Base(path.Dir(p)))
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) InstallDockerEngine(serverID string) ActionResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}
	if cfg.IsDemo {
		return ActionResult{Success: true, Message: "Docker Engine is already active in demo mode"}
	}

	script := `set -e
if command -v docker >/dev/null 2>&1; then
  docker --version
  exit 0
fi
if [ "$(id -u)" -eq 0 ]; then
  curl -fsSL https://get.docker.com | sh 2>&1
  systemctl enable --now docker 2>/dev/null || service docker start 2>/dev/null || true
elif sudo -n true >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo -n sh 2>&1
  sudo -n systemctl enable --now docker 2>/dev/null || sudo -n service docker start 2>/dev/null || true
  sudo -n usermod -aG docker "$USER" 2>/dev/null || true
else
  echo "Root or passwordless sudo is required to install Docker automatically." >&2
  exit 1
fi
docker --version 2>/dev/null || sudo -n docker --version 2>&1`

	out, err := a.runSSHCommand(cfg, script)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	lines := strings.Split(strings.ReplaceAll(msg, "\r\n", "\n"), "\n")
	for i := len(lines) - 1; i >= 0; i-- {
		if strings.TrimSpace(lines[i]) != "" {
			return ActionResult{Success: true, Message: strings.TrimSpace(lines[i])}
		}
	}
	return ActionResult{Success: true, Message: "Docker Engine installed successfully"}
}
