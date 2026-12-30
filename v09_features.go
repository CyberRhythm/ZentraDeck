package main

import (
	"bytes"
	_ "embed"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/draw"
	"image/png"
	"math"
	"net/http"
	"runtime"
	"strconv"
	"strings"
	"time"
)

//go:embed frontend/src/assets/images/zentradeck-logo.png
var embeddedLogoPNG []byte

const (
	AppCurrentVersion  = "0.9.0"
	seasonalStartYear  = 2026
	seasonalStartMonth = time.December
	seasonalStartDay   = 30
	seasonalWindowDays = 30
)

type SeasonalIconState struct {
	Active        bool   `json:"active"`
	Variant       string `json:"variant"`
	Mode          string `json:"mode"`
	LaunchCount   int    `json:"launchCount"`
	DaysRemaining int    `json:"daysRemaining"`
	EndsAt        string `json:"endsAt"`
}

type UpdateCheckResult struct {
	Checked        bool   `json:"checked"`
	CurrentVersion string `json:"currentVersion"`
	LatestVersion  string `json:"latestVersion"`
	HasUpdate      bool   `json:"hasUpdate"`
	ReleaseURL     string `json:"releaseUrl"`
	PublishedAt    string `json:"publishedAt"`
	Error          string `json:"error"`
}

func computeSeasonalIconState(now time.Time, mode string, launchCount int) SeasonalIconState {
	mode = normalizeSeasonalMode(mode)
	start := time.Date(seasonalStartYear, seasonalStartMonth, seasonalStartDay, 0, 0, 0, 0, now.Location())
	end := start.AddDate(0, 0, seasonalWindowDays)

	inWindow := !now.Before(start) && now.Before(end)
	daysRem := 0
	if inWindow {
		remHours := end.Sub(now).Hours()
		daysRem = int(math.Ceil(remHours / 24.0))
		if daysRem < 1 {
			daysRem = 1
		}
	}

	variant := "normal"
	switch mode {
	case "santa":
		variant = "santa"
	case "snowy":
		variant = "snowy"
	case "normal":
		variant = "normal"
	default:
		if inWindow {
			if launchCount%2 == 1 {
				variant = "santa"
			} else {
				variant = "snowy"
			}
		}
	}

	return SeasonalIconState{
		Active:        inWindow,
		Variant:       variant,
		Mode:          mode,
		LaunchCount:   launchCount,
		DaysRemaining: daysRem,
		EndsAt:        end.Format("2006-01-02"),
	}
}

func normalizeSeasonalMode(raw string) string {
	switch strings.ToLower(strings.TrimSpace(raw)) {
	case "auto", "santa", "snowy", "normal":
		return strings.ToLower(strings.TrimSpace(raw))
	default:
		return "auto"
	}
}

func (a *App) GetSeasonalIconState() SeasonalIconState {
	a.mu.Lock()
	mode := a.settings.SeasonalIconMode
	count := a.settings.SeasonalLaunchCount
	a.mu.Unlock()
	return computeSeasonalIconState(time.Now(), mode, count)
}

func (a *App) bumpSeasonalLaunchCount() {
	a.mu.Lock()
	s := a.settings
	s.SeasonalLaunchCount++
	if s.SeasonalLaunchCount < 1 {
		s.SeasonalLaunchCount = 1
	}
	a.settings = s
	a.mu.Unlock()
	_, _ = a.SaveSettings(s)
}

func (a *App) currentTrayIconBytes(fallback []byte) []byte {
	st := a.GetSeasonalIconState()
	if st.Variant == "normal" {
		return fallback
	}
	iconBytes, err := renderSeasonalTrayIcon(st.Variant, runtime.GOOS == "windows")
	if err != nil || len(iconBytes) == 0 {
		return fallback
	}
	return iconBytes
}

func (a *App) refreshTrayIcon(fallback []byte) {
	a.trayMu.Lock()
	fn := a.trayIconFn
	a.trayMu.Unlock()
	if fn != nil {
		fn(a.currentTrayIconBytes(fallback))
	}
}

func renderSeasonalTrayIcon(variant string, asICO bool) ([]byte, error) {
	srcImg, err := png.Decode(bytes.NewReader(embeddedLogoPNG))
	if err != nil {
		return nil, err
	}
	const size = 64
	dst := image.NewRGBA(image.Rect(0, 0, size, size))

	b := srcImg.Bounds()
	topOffset := 6
	if variant == "santa" {
		topOffset = 12
	}
	logoSize := size - topOffset - 2
	leftOffset := (size - logoSize) / 2

	for y := 0; y < logoSize; y++ {
		sy := b.Min.Y + (y*b.Dy())/logoSize
		for x := 0; x < logoSize; x++ {
			sx := b.Min.X + (x*b.Dx())/logoSize
			dst.Set(leftOffset+x, topOffset+y, srcImg.At(sx, sy))
		}
	}

	fillCircle := func(cx, cy, r float64, c color.RGBA) {
		minX := int(math.Max(0, math.Floor(cx-r)))
		maxX := int(math.Min(float64(size-1), math.Ceil(cx+r)))
		minY := int(math.Max(0, math.Floor(cy-r)))
		maxY := int(math.Min(float64(size-1), math.Ceil(cy+r)))
		r2 := r * r
		for y := minY; y <= maxY; y++ {
			dy := float64(y) - cy
			for x := minX; x <= maxX; x++ {
				dx := float64(x) - cx
				if dx*dx+dy*dy <= r2 {
					dst.SetRGBA(x, y, c)
				}
			}
		}
	}

	if variant == "santa" {
		red := color.RGBA{225, 29, 72, 255}
		darkRed := color.RGBA{190, 18, 60, 255}
		white := color.RGBA{248, 250, 252, 255}
		for y := 4; y <= 24; y++ {
			t := float64(y-4) / 20.0
			left := 26.0 - t*16.0
			right := 34.0 + t*15.0
			for x := int(left); x <= int(right); x++ {
				if x >= 0 && x < size {
					col := red
					if float64(x) > right-5 {
						col = darkRed
					}
					dst.SetRGBA(x, y, col)
				}
			}
		}
		for y := 6; y <= 17; y++ {
			t := float64(y-6) / 11.0
			cx := 34.0 + t*17.0
			fillCircle(cx, float64(y), 4.2-t*1.2, red)
		}
		for x := 10; x <= 48; x += 4 {
			fillCircle(float64(x), 22.5, 4.2, white)
		}
		fillCircle(53, 17, 5.2, white)
	} else if variant == "snowy" {
		ice := color.RGBA{224, 242, 254, 245}
		snow := color.RGBA{255, 255, 255, 255}
		for x := leftOffset + 2; x <= leftOffset+logoSize-3; x += 4 {
			r := 4.0 + float64((x*7)%3)
			fillCircle(float64(x), float64(topOffset+2), r, snow)
		}
		flakes := [][3]float64{
			{10, 10, 3.2},
			{53, 12, 3.5},
			{9, 44, 2.6},
			{55, 48, 2.8},
			{32, 6, 2.6},
		}
		for _, f := range flakes {
			fillCircle(f[0], f[1], f[2], ice)
			fillCircle(f[0], f[1], f[2]*0.55, snow)
		}
	} else {
		draw.Draw(dst, dst.Bounds(), dst, image.Point{}, draw.Src)
	}

	var pngBuf bytes.Buffer
	if err := png.Encode(&pngBuf, dst); err != nil {
		return nil, err
	}
	if !asICO {
		return pngBuf.Bytes(), nil
	}
	return wrapPNGAsICO(pngBuf.Bytes(), size, size), nil
}

func wrapPNGAsICO(pngData []byte, width, height int) []byte {
	var buf bytes.Buffer
	_ = binary.Write(&buf, binary.LittleEndian, uint16(0))
	_ = binary.Write(&buf, binary.LittleEndian, uint16(1))
	_ = binary.Write(&buf, binary.LittleEndian, uint16(1))
	wByte := byte(width)
	if width >= 256 {
		wByte = 0
	}
	hByte := byte(height)
	if height >= 256 {
		hByte = 0
	}
	buf.WriteByte(wByte)
	buf.WriteByte(hByte)
	buf.WriteByte(0)
	buf.WriteByte(0)
	_ = binary.Write(&buf, binary.LittleEndian, uint16(1))
	_ = binary.Write(&buf, binary.LittleEndian, uint16(32))
	_ = binary.Write(&buf, binary.LittleEndian, uint32(len(pngData)))
	_ = binary.Write(&buf, binary.LittleEndian, uint32(6+16))
	buf.Write(pngData)
	return buf.Bytes()
}

func (a *App) ReorderServers(orderedIDs []string) ([]ServerConfig, error) {
	a.mu.Lock()
	defer a.mu.Unlock()

	if len(a.servers) == 0 {
		return []ServerConfig{}, nil
	}
	byID := make(map[string]ServerConfig, len(a.servers))
	for _, srv := range a.servers {
		byID[srv.ID] = srv
	}

	reordered := make([]ServerConfig, 0, len(a.servers))
	seen := make(map[string]bool, len(a.servers))
	for _, id := range orderedIDs {
		id = strings.TrimSpace(id)
		if id == "" || seen[id] {
			continue
		}
		if srv, ok := byID[id]; ok {
			reordered = append(reordered, srv)
			seen[id] = true
		}
	}
	for _, srv := range a.servers {
		if !seen[srv.ID] {
			reordered = append(reordered, srv)
		}
	}

	a.servers = reordered
	if err := a.saveServersLocked(); err != nil {
		return nil, err
	}

	out := make([]ServerConfig, len(a.servers))
	for i, s := range a.servers {
		out[i] = sanitizeServer(s)
	}
	return out, nil
}

func parseSemverParts(v string) [3]int {
	v = strings.TrimSpace(v)
	v = strings.TrimPrefix(v, "v")
	v = strings.TrimPrefix(v, "V")
	if idx := strings.IndexAny(v, "-+"); idx >= 0 {
		v = v[:idx]
	}
	parts := strings.Split(v, ".")
	var out [3]int
	for i := 0; i < 3 && i < len(parts); i++ {
		n, err := strconv.Atoi(strings.TrimSpace(parts[i]))
		if err == nil && n >= 0 {
			out[i] = n
		}
	}
	return out
}

func isNewerSemver(latest, current string) bool {
	l := parseSemverParts(latest)
	c := parseSemverParts(current)
	for i := 0; i < 3; i++ {
		if l[i] != c[i] {
			return l[i] > c[i]
		}
	}
	return false
}

// CheckForUpdates is strictly manual (never runs automatically in background)
// and sends zero user, machine, or server data.
func (a *App) CheckForUpdates() UpdateCheckResult {
	res := UpdateCheckResult{
		Checked:        true,
		CurrentVersion: AppCurrentVersion,
		ReleaseURL:     "https://github.com/CyberRhythm/ZentraDeck/releases",
	}

	client := &http.Client{Timeout: 8 * time.Second}
	req, err := http.NewRequest(http.MethodGet, "https://api.github.com/repos/CyberRhythm/ZentraDeck/releases/latest", nil)
	if err != nil {
		res.Error = "request_init_failed"
		return res
	}
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", "ZentraDeck-UpdateCheck")

	resp, err := client.Do(req)
	if err != nil {
		res.Error = "network_error"
		return res
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		res.Error = fmt.Sprintf("github_http_%d", resp.StatusCode)
		return res
	}

	var payload struct {
		TagName     string `json:"tag_name"`
		HTMLURL     string `json:"html_url"`
		PublishedAt string `json:"published_at"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		res.Error = "invalid_response"
		return res
	}

	latest := strings.TrimPrefix(strings.TrimSpace(payload.TagName), "v")
	if latest == "" {
		res.Error = "empty_release_tag"
		return res
	}
	res.LatestVersion = latest
	res.PublishedAt = payload.PublishedAt
	if strings.HasPrefix(payload.HTMLURL, "https://github.com/CyberRhythm/ZentraDeck/") {
		res.ReleaseURL = payload.HTMLURL
	}
	res.HasUpdate = isNewerSemver(latest, AppCurrentVersion)
	return res
}
