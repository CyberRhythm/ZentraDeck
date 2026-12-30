//go:build windows || linux

package main

import (
	"runtime"

	"fyne.io/systray"
)

const platformSupportsTray = true

func (a *App) startTray() {
	go func() {
		runtime.LockOSThread()
		defer runtime.UnlockOSThread()

		systray.Run(func() {
			initialIcon := a.currentTrayIconBytes(trayIconBytes)
			if len(initialIcon) > 0 {
				systray.SetIcon(initialIcon)
			}
			systray.SetTooltip("ZentraDeck - Server Command Center")

			systray.SetOnTapped(func() { a.showMainWindow() })

			mStatus := systray.AddMenuItem("ZentraDeck: Monitoring", "Fleet status")
			mStatus.Disable()
			systray.AddSeparator()
			mShow := systray.AddMenuItem("Open ZentraDeck", "Show main window")
			mQuit := systray.AddMenuItem("Quit ZentraDeck", "Exit completely")

			a.trayMu.Lock()
			a.trayUpdateFn = func(summary string) {
				systray.SetTooltip(summary)
				mStatus.SetTitle(summary)
			}
			a.trayIconFn = func(icon []byte) {
				if len(icon) == 0 {
					icon = a.currentTrayIconBytes(trayIconBytes)
				}
				if len(icon) > 0 {
					systray.SetIcon(icon)
				}
			}
			a.trayMu.Unlock()
			go func() {
				for {
					select {
					case <-mShow.ClickedCh:
						a.showMainWindow()
					case <-mQuit.ClickedCh:
						a.QuitApp()
						return
					case <-a.trayStopCh:
						return
					}
				}
			}()
		}, func() {})
	}()
}

func (a *App) stopTray() {
	a.trayStopOnce.Do(func() {
		close(a.trayStopCh)
		systray.Quit()
	})
}

func (a *App) updateTrayText(summary string) {
	a.trayMu.Lock()
	fn := a.trayUpdateFn
	a.trayIconFn = func(icon []byte) {
		if len(icon) == 0 {
			icon = a.currentTrayIconBytes(trayIconBytes)
		}
		if len(icon) > 0 {
			systray.SetIcon(icon)
		}
	}
	a.trayMu.Unlock()
	if fn != nil {
		fn(summary)
	}
}
