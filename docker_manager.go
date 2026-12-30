package main

import (
	"fmt"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

type DockerImage struct {
	ID           string   `json:"id"`
	ShortID      string   `json:"shortId"`
	Repository   string   `json:"repository"`
	Tag          string   `json:"tag"`
	Size         string   `json:"size"`
	CreatedSince string   `json:"createdSince"`
	InUse        bool     `json:"inUse"`
	Dangling     bool     `json:"dangling"`
	Containers   []string `json:"containers"`
}

type DockerImagesResult struct {
	Success         bool              `json:"success"`
	Images          []DockerImage     `json:"images"`
	ContainerStacks map[string]string `json:"containerStacks"`
	TotalCount      int               `json:"totalCount"`
	InUseCount      int               `json:"inUseCount"`
	UnusedCount     int               `json:"unusedCount"`
	DanglingCount   int               `json:"danglingCount"`
	Error           string            `json:"error"`
}

var (
	validDockerImageID  = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._/:@-]{0,255}$`)
	validDockerImageRef = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._/:@-]{0,255}$`)

	demoDockerMu     sync.Mutex
	demoDockerImages = map[string][]DockerImage{}
)

func seedDemoDockerImages() []DockerImage {
	return []DockerImage{
		{
			ID:           "sha256:a1b2c3d4e5f60123456789abcdef0123456789abcdef0123456789abcdef0123",
			ShortID:      "a1b2c3d4e5f6",
			Repository:   "nginx",
			Tag:          "1.27-alpine",
			Size:         "43.2MB",
			CreatedSince: "2 weeks ago",
		},
		{
			ID:           "sha256:b2c3d4e5f6a10123456789abcdef0123456789abcdef0123456789abcdef0124",
			ShortID:      "b2c3d4e5f6a1",
			Repository:   "postgres",
			Tag:          "16-alpine",
			Size:         "248MB",
			CreatedSince: "3 weeks ago",
		},
		{
			ID:           "sha256:c3d4e5f6a1b20123456789abcdef0123456789abcdef0123456789abcdef0125",
			ShortID:      "c3d4e5f6a1b2",
			Repository:   "redis",
			Tag:          "7-alpine",
			Size:         "41.5MB",
			CreatedSince: "1 month ago",
		},
		{
			ID:           "sha256:d4e5f6a1b2c30123456789abcdef0123456789abcdef0123456789abcdef0126",
			ShortID:      "d4e5f6a1b2c3",
			Repository:   "grafana/grafana",
			Tag:          "11.2.0",
			Size:         "412MB",
			CreatedSince: "5 weeks ago",
		},
		{
			ID:           "sha256:e5f6a1b2c3d40123456789abcdef0123456789abcdef0123456789abcdef0127",
			ShortID:      "e5f6a1b2c3d4",
			Repository:   "louislam/uptime-kuma",
			Tag:          "1",
			Size:         "486MB",
			CreatedSince: "2 months ago",
		},
		{
			ID:           "sha256:f6a1b2c3d4e50123456789abcdef0123456789abcdef0123456789abcdef0128",
			ShortID:      "f6a1b2c3d4e5",
			Repository:   "<none>",
			Tag:          "<none>",
			Size:         "184MB",
			CreatedSince: "3 months ago",
			Dangling:     true,
		},
	}
}

func shortDockerID(raw string) string {
	s := strings.TrimSpace(raw)
	s = strings.TrimPrefix(s, "sha256:")
	if len(s) > 12 {
		return s[:12]
	}
	return s
}

func normalizeImageNameForMatch(ref string) string {
	s := strings.TrimSpace(strings.ToLower(ref))
	s = strings.TrimPrefix(s, "docker.io/library/")
	s = strings.TrimPrefix(s, "docker.io/")
	s = strings.TrimPrefix(s, "library/")
	return s
}

func imageMatchesContainerRef(img DockerImage, containerImageRef string) bool {
	ref := strings.TrimSpace(containerImageRef)
	if ref == "" {
		return false
	}

	imgHex := strings.TrimPrefix(strings.ToLower(img.ID), "sha256:")
	refHex := strings.TrimPrefix(strings.ToLower(ref), "sha256:")
	if imgHex != "" && refHex != "" && len(refHex) >= 12 {
		if strings.HasPrefix(imgHex, refHex) || strings.HasPrefix(refHex, imgHex) {
			return true
		}
	}

	if img.Repository == "" || img.Repository == "<none>" {
		return false
	}
	repoNorm := normalizeImageNameForMatch(img.Repository)
	refNorm := normalizeImageNameForMatch(ref)

	if img.Tag != "" && img.Tag != "<none>" {
		if refNorm == repoNorm+":"+strings.ToLower(img.Tag) {
			return true
		}
		if strings.ToLower(img.Tag) == "latest" && refNorm == repoNorm {
			return true
		}
	} else if refNorm == repoNorm {
		return true
	}

	return false
}

func parseDockerImagesOutput(raw string) ([]DockerImage, map[string]string) {
	sections := map[string][]string{}
	cur := ""
	for _, line := range strings.Split(strings.ReplaceAll(raw, "\r\n", "\n"), "\n") {
		trimmed := strings.TrimSpace(line)
		switch trimmed {
		case "===PS===", "===INSPECT===", "===IMAGES===":
			cur = trimmed
			continue
		}
		if cur != "" && trimmed != "" {
			sections[cur] = append(sections[cur], trimmed)
		}
	}

	type psInfo struct {
		fullID string
		name   string
		image  string
	}
	psByFullID := map[string]psInfo{}
	psList := make([]psInfo, 0, len(sections["===PS==="]))
	stacks := map[string]string{}

	for _, line := range sections["===PS==="] {
		parts := strings.SplitN(line, "|", 4)
		if len(parts) < 3 {
			continue
		}
		fullID := strings.TrimSpace(parts[0])
		name := strings.TrimSpace(parts[1])
		imgRef := strings.TrimSpace(parts[2])
		stack := ""
		if len(parts) >= 4 {
			stack = strings.TrimSpace(parts[3])
		}
		info := psInfo{fullID: fullID, name: name, image: imgRef}
		psList = append(psList, info)
		if fullID != "" {
			psByFullID[fullID] = info
		}
		if stack != "" {
			if fullID != "" {
				stacks[fullID] = stack
				stacks[shortDockerID(fullID)] = stack
			}
			if name != "" {
				stacks[name] = stack
			}
		}
	}

	// Exact imageID -> container names map from docker inspect
	usedByImgID := map[string][]string{}
	for _, line := range sections["===INSPECT==="] {
		parts := strings.SplitN(line, "|", 2)
		if len(parts) != 2 {
			continue
		}
		cid := strings.TrimSpace(parts[0])
		imgID := strings.TrimSpace(parts[1])
		if imgID == "" {
			continue
		}
		cname := shortDockerID(cid)
		if info, ok := psByFullID[cid]; ok && info.name != "" {
			cname = info.name
		}
		usedByImgID[imgID] = append(usedByImgID[imgID], cname)
	}

	seen := map[string]bool{}
	images := make([]DockerImage, 0, len(sections["===IMAGES==="]))

	for _, line := range sections["===IMAGES==="] {
		parts := strings.SplitN(line, "|", 5)
		if len(parts) < 5 {
			continue
		}
		id := strings.TrimSpace(parts[0])
		repo := strings.TrimSpace(parts[1])
		tag := strings.TrimSpace(parts[2])
		size := strings.TrimSpace(parts[3])
		created := strings.TrimSpace(parts[4])

		dedupeKey := id + "|" + repo + "|" + tag
		if seen[dedupeKey] {
			continue
		}
		seen[dedupeKey] = true

		img := DockerImage{
			ID:           id,
			ShortID:      shortDockerID(id),
			Repository:   repo,
			Tag:          tag,
			Size:         size,
			CreatedSince: created,
			Dangling:     (repo == "<none>" && tag == "<none>") || repo == "",
			Containers:   []string{},
		}

		cSet := map[string]bool{}
		for _, cname := range usedByImgID[id] {
			if !cSet[cname] {
				cSet[cname] = true
				img.Containers = append(img.Containers, cname)
			}
		}
		// Fallback match by repo:tag or image ID prefix
		if len(img.Containers) == 0 {
			for _, ps := range psList {
				if imageMatchesContainerRef(img, ps.image) {
					cname := ps.name
					if cname == "" {
						cname = shortDockerID(ps.fullID)
					}
					if !cSet[cname] {
						cSet[cname] = true
						img.Containers = append(img.Containers, cname)
					}
				}
			}
		}
		sort.Strings(img.Containers)
		img.InUse = len(img.Containers) > 0
		images = append(images, img)
	}

	return images, stacks
}

func summarizeDockerImages(images []DockerImage, stacks map[string]string) DockerImagesResult {
	if images == nil {
		images = []DockerImage{}
	}
	if stacks == nil {
		stacks = map[string]string{}
	}
	res := DockerImagesResult{
		Success:         true,
		Images:          images,
		ContainerStacks: stacks,
		TotalCount:      len(images),
	}
	for _, img := range images {
		if img.InUse {
			res.InUseCount++
		} else {
			res.UnusedCount++
		}
		if img.Dangling {
			res.DanglingCount++
		}
	}
	return res
}

func (a *App) ensureDemoImagesLocked(serverID string) []DockerImage {
	list, ok := demoDockerImages[serverID]
	if !ok {
		list = seedDemoDockerImages()
		demoDockerImages[serverID] = list
	}
	return list
}

func (a *App) GetDockerImages(serverID string) DockerImagesResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DockerImagesResult{
			Success:         false,
			Images:          []DockerImage{},
			ContainerStacks: map[string]string{},
			Error:           "server_not_found",
		}
	}

	if cfg.IsDemo {
		var demoContainers []DockerContainer
		a.mu.Lock()
		if st, exists := a.demoStates[serverID]; exists {
			demoContainers = append(demoContainers, st.containers...)
		}
		a.mu.Unlock()

		demoDockerMu.Lock()
		base := a.ensureDemoImagesLocked(serverID)
		cloned := make([]DockerImage, len(base))
		copy(cloned, base)
		demoDockerMu.Unlock()

		stacks := map[string]string{}
		for _, c := range demoContainers {
			lower := strings.ToLower(c.Name + " " + c.Image)
			switch {
			case strings.Contains(lower, "nginx") || strings.Contains(lower, "caddy") || strings.Contains(lower, "traefik"):
				stacks[c.ID] = "edge-proxy"
				stacks[c.Name] = "edge-proxy"
			case strings.Contains(lower, "postgres") || strings.Contains(lower, "redis") || strings.Contains(lower, "mysql"):
				stacks[c.ID] = "core-data"
				stacks[c.Name] = "core-data"
			}
		}

		for i := range cloned {
			cloned[i].Containers = []string{}
			for _, c := range demoContainers {
				if imageMatchesContainerRef(cloned[i], c.Image) {
					cloned[i].Containers = append(cloned[i].Containers, c.Name)
				}
			}
			cloned[i].InUse = len(cloned[i].Containers) > 0
		}
		return summarizeDockerImages(cloned, stacks)
	}

	script := `if ! command -v docker >/dev/null 2>&1; then echo "__NO_DOCKER__"; exit 0; fi
echo "===PS==="
docker ps -a --no-trunc --format '{{.ID}}|{{.Names}}|{{.Image}}|{{.Label "com.docker.compose.project"}}' 2>/dev/null || sudo -n docker ps -a --no-trunc --format '{{.ID}}|{{.Names}}|{{.Image}}|{{.Label "com.docker.compose.project"}}' 2>/dev/null
echo "===INSPECT==="
CIDS=$(docker ps -aq 2>/dev/null || sudo -n docker ps -aq 2>/dev/null)
if [ -n "$CIDS" ]; then docker inspect --format '{{.Id}}|{{.Image}}' $CIDS 2>/dev/null || sudo -n docker inspect --format '{{.Id}}|{{.Image}}' $CIDS 2>/dev/null; fi
echo "===IMAGES==="
docker images --no-trunc --format '{{.ID}}|{{.Repository}}|{{.Tag}}|{{.Size}}|{{.CreatedSince}}' 2>/dev/null || sudo -n docker images --no-trunc --format '{{.ID}}|{{.Repository}}|{{.Tag}}|{{.Size}}|{{.CreatedSince}}' 2>/dev/null`

	out, err := a.runSSHCommand(cfg, script)
	if err != nil && strings.TrimSpace(out) == "" {
		return DockerImagesResult{
			Success:         false,
			Images:          []DockerImage{},
			ContainerStacks: map[string]string{},
			Error:           err.Error(),
		}
	}
	if strings.Contains(out, "__NO_DOCKER__") {
		return DockerImagesResult{
			Success:         false,
			Images:          []DockerImage{},
			ContainerStacks: map[string]string{},
			Error:           "Docker is not installed on this server",
		}
	}

	images, stacks := parseDockerImagesOutput(out)
	return summarizeDockerImages(images, stacks)
}

func (a *App) RemoveDockerImage(serverID, imageID string, force bool) ActionResult {
	target := strings.TrimSpace(imageID)
	if !validDockerImageID.MatchString(target) {
		return ActionResult{Success: false, Message: "invalid docker image id"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		demoDockerMu.Lock()
		defer demoDockerMu.Unlock()
		list := a.ensureDemoImagesLocked(serverID)
		filtered := make([]DockerImage, 0, len(list))
		removed := false
		for _, img := range list {
			if img.ID == target || img.ShortID == target || (img.Repository+":"+img.Tag) == target {
				removed = true
				continue
			}
			filtered = append(filtered, img)
		}
		if !removed {
			return ActionResult{Success: false, Message: "image not found"}
		}
		demoDockerImages[serverID] = filtered
		return ActionResult{Success: true, Message: fmt.Sprintf("Removed image %s", shortDockerID(target))}
	}

	flag := ""
	if force {
		flag = "-f "
	}
	cmd := fmt.Sprintf("docker rmi %s'%s' 2>&1 || sudo -n docker rmi %s'%s' 2>&1", flag, target, flag, target)
	out, err := a.runSSHCommand(cfg, cmd)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	if msg == "" {
		msg = fmt.Sprintf("Removed %s", shortDockerID(target))
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) PruneDockerImages(serverID string, allUnused bool) ActionResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		var demoContainers []DockerContainer
		a.mu.Lock()
		if st, exists := a.demoStates[serverID]; exists {
			demoContainers = append(demoContainers, st.containers...)
		}
		a.mu.Unlock()

		demoDockerMu.Lock()
		defer demoDockerMu.Unlock()
		list := a.ensureDemoImagesLocked(serverID)
		kept := make([]DockerImage, 0, len(list))
		removed := 0
		for _, img := range list {
			inUse := false
			for _, c := range demoContainers {
				if imageMatchesContainerRef(img, c.Image) {
					inUse = true
					break
				}
			}
			shouldDrop := (!inUse && allUnused) || (!inUse && img.Dangling)
			if shouldDrop {
				removed++
				continue
			}
			kept = append(kept, img)
		}
		demoDockerImages[serverID] = kept
		return ActionResult{Success: true, Message: fmt.Sprintf("Pruned %d image(s) (demo mode)", removed)}
	}

	args := "image prune -f"
	if allUnused {
		args = "image prune -a -f"
	}
	cmd := fmt.Sprintf("docker %s 2>&1 || sudo -n docker %s 2>&1", args, args)
	out, err := a.runSSHCommand(cfg, cmd)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	// Extract summary line (e.g. "Total reclaimed space: 1.2GB") if available
	for _, line := range strings.Split(strings.ReplaceAll(msg, "\r\n", "\n"), "\n") {
		if strings.Contains(strings.ToLower(line), "reclaimed space") {
			return ActionResult{Success: true, Message: strings.TrimSpace(line)}
		}
	}
	if msg == "" {
		msg = "Prune completed"
	}
	return ActionResult{Success: true, Message: msg}
}

func (a *App) PullDockerImage(serverID, imageRef string) ActionResult {
	ref := strings.TrimSpace(imageRef)
	if !validDockerImageRef.MatchString(ref) {
		return ActionResult{Success: false, Message: "invalid docker image reference"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		repo := ref
		tag := "latest"
		if idx := strings.LastIndex(ref, ":"); idx > strings.LastIndex(ref, "/") {
			repo = ref[:idx]
			tag = ref[idx+1:]
		}
		demoDockerMu.Lock()
		defer demoDockerMu.Unlock()
		list := a.ensureDemoImagesLocked(serverID)
		id := fmt.Sprintf("sha256:99%010x0000000000000000000000000000000000000000000000000000", len(list)+17)
		list = append([]DockerImage{{
			ID:           id,
			ShortID:      shortDockerID(id),
			Repository:   repo,
			Tag:          tag,
			Size:         "68.4MB",
			CreatedSince: "Just now",
			Containers:   []string{},
		}}, list...)
		demoDockerImages[serverID] = list
		return ActionResult{Success: true, Message: fmt.Sprintf("Pulled %s:%s", repo, tag)}
	}

	cmd := fmt.Sprintf("docker pull '%s' 2>&1 || sudo -n docker pull '%s' 2>&1", ref, ref)
	out, err := a.runSSHCommand(cfg, cmd)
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
	return ActionResult{Success: true, Message: fmt.Sprintf("Pulled %s", ref)}
}

func (a *App) RemoveDockerContainer(serverID, containerID string, force bool, removeVolumes bool) ActionResult {
	cid := strings.TrimSpace(containerID)
	if !validContainerID.MatchString(cid) {
		return ActionResult{Success: false, Message: "invalid container id"}
	}
	cfg, ok := a.findServer(serverID)
	if !ok {
		return ActionResult{Success: false, Message: "server_not_found"}
	}

	if cfg.IsDemo {
		a.mu.Lock()
		defer a.mu.Unlock()
		if st, exists := a.demoStates[serverID]; exists {
			filtered := make([]DockerContainer, 0, len(st.containers))
			removedName := ""
			for _, c := range st.containers {
				if c.ID == cid || c.Name == cid {
					if c.State == "running" && !force {
						return ActionResult{Success: false, Message: "container is running; stop it first or enable Force remove"}
					}
					removedName = c.Name
					continue
				}
				filtered = append(filtered, c)
			}
			if removedName == "" {
				return ActionResult{Success: false, Message: "container not found"}
			}
			st.containers = filtered
			return ActionResult{Success: true, Message: fmt.Sprintf("Removed container %s", removedName)}
		}
		return ActionResult{Success: false, Message: "container not found"}
	}

	var flags []string
	if force {
		flags = append(flags, "-f")
	}
	if removeVolumes {
		flags = append(flags, "-v")
	}
	flagStr := ""
	if len(flags) > 0 {
		flagStr = strings.Join(flags, " ") + " "
	}
	cmd := fmt.Sprintf("docker rm %s'%s' 2>&1 || sudo -n docker rm %s'%s' 2>&1", flagStr, cid, flagStr, cid)
	out, err := a.runSSHCommand(cfg, cmd)
	msg := strings.TrimSpace(out)
	if err != nil {
		if msg == "" {
			msg = err.Error()
		}
		return ActionResult{Success: false, Message: msg}
	}
	if msg == "" {
		msg = fmt.Sprintf("Removed container %s", cid)
	}
	return ActionResult{Success: true, Message: msg}
}

type DockerContainerStat struct {
	ID         string  `json:"id"`
	Name       string  `json:"name"`
	CPUPercent float64 `json:"cpuPercent"`
	MemUsage   string  `json:"memUsage"`
	MemPercent float64 `json:"memPercent"`
}

type DockerStatsResult struct {
	Success   bool                  `json:"success"`
	Stats     []DockerContainerStat `json:"stats"`
	Timestamp string                `json:"timestamp"`
	Error     string                `json:"error"`
}

func parsePercentValue(raw string) float64 {
	s := strings.TrimSpace(strings.TrimSuffix(raw, "%"))
	s = strings.TrimSpace(strings.ReplaceAll(s, ",", "."))
	v, err := strconv.ParseFloat(s, 64)
	if err != nil || v < 0 {
		return 0
	}
	if v > 100 {
		return 100
	}
	return float64(int(v*10+0.5)) / 10
}

func parseDockerStatsOutput(raw string) []DockerContainerStat {
	var out []DockerContainerStat
	for _, line := range strings.Split(raw, "\n") {
		line = strings.TrimSpace(line)
		if line == "" {
			continue
		}
		parts := strings.Split(line, "|")
		if len(parts) < 5 {
			continue
		}
		id := strings.TrimSpace(parts[0])
		name := strings.TrimSpace(parts[1])
		cpu := parsePercentValue(parts[2])
		memUsage := strings.TrimSpace(parts[3])
		memPct := parsePercentValue(parts[4])
		out = append(out, DockerContainerStat{
			ID:         id,
			Name:       name,
			CPUPercent: cpu,
			MemUsage:   memUsage,
			MemPercent: memPct,
		})
	}
	return out
}

func (a *App) GetDockerStats(serverID string) DockerStatsResult {
	cfg, ok := a.findServer(serverID)
	if !ok {
		return DockerStatsResult{Success: false, Stats: []DockerContainerStat{}, Error: "server_not_found"}
	}

	nowStr := time.Now().Format("15:04:05")

	if cfg.IsDemo {
		var containers []DockerContainer
		a.mu.Lock()
		if st, exists := a.demoStates[serverID]; exists {
			containers = append(containers, st.containers...)
		}
		a.mu.Unlock()

		stats := make([]DockerContainerStat, 0, len(containers))
		for i, c := range containers {
			if c.State != "running" {
				continue
			}
			baseCPU := 1.4 + float64((i*3+2)%7)*0.9
			baseMemPct := 14.0 + float64((i*11+5)%38)
			memTotalMB := 512 + (i%4)*512
			memUsedMB := int(float64(memTotalMB) * (baseMemPct / 100.0))
			if memUsedMB < 18 {
				memUsedMB = 18
			}
			stats = append(stats, DockerContainerStat{
				ID:         c.ID,
				Name:       c.Name,
				CPUPercent: float64(int(baseCPU*10+0.5)) / 10,
				MemUsage:   fmt.Sprintf("%dMiB / %dMiB", memUsedMB, memTotalMB),
				MemPercent: float64(int(baseMemPct*10+0.5)) / 10,
			})
		}
		return DockerStatsResult{
			Success:   true,
			Stats:     stats,
			Timestamp: nowStr,
		}
	}

	cmd := `if command -v docker >/dev/null 2>&1; then docker stats --no-stream --format '{{.ID}}|{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.MemPerc}}' 2>/dev/null || sudo -n docker stats --no-stream --format '{{.ID}}|{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.MemPerc}}' 2>/dev/null; fi`
	out, err := a.runSSHCommand(cfg, cmd)
	if err != nil && strings.TrimSpace(out) == "" {
		return DockerStatsResult{Success: false, Stats: []DockerContainerStat{}, Timestamp: nowStr, Error: err.Error()}
	}
	return DockerStatsResult{
		Success:   true,
		Stats:     parseDockerStatsOutput(out),
		Timestamp: nowStr,
	}
}
