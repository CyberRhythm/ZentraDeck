//go:build darwin

package main

const platformSupportsTray = false

var trayIconBytes []byte

func (a *App) startTray() {}

func (a *App) stopTray() {
	a.trayStopOnce.Do(func() {
		close(a.trayStopCh)
	})
}

func (a *App) updateTrayText(summary string) {}
