import { ipcMain, BrowserWindow } from 'electron'
import { openLinkedInLoginWindow } from '../sources/linkedin'

export function registerScraperHandlers(): void {
  ipcMain.handle('scraper:status', async () => {
    return { isRunning: false }
  })

  ipcMain.handle('linkedin:login', () => {
    openLinkedInLoginWindow()
  })
}

export function broadcastScrapeProgress(event: {
  profileId: string
  source: string
  status: 'started' | 'progress' | 'done' | 'error'
  message?: string
  offersFound?: number
  offersNew?: number
}): void {
  BrowserWindow.getAllWindows().forEach((win) => {
    if (!win.isDestroyed()) win.webContents.send('scrape:progress', event)
  })
}
