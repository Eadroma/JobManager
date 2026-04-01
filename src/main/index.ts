import { app, shell, BrowserWindow, nativeTheme } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { registerProfileHandlers } from './ipc/profiles'
import { registerJobHandlers } from './ipc/jobs'
import { registerApplicationHandlers } from './ipc/applications'
import { registerScraperHandlers } from './ipc/scraper'
import { registerSettingsHandlers } from './ipc/settings'
import { initScheduler } from './scheduler'
import { initDatabase, disconnectDatabase } from './db'
import { store } from './store'

function createWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

app.whenReady().then(async () => {
  await initDatabase(app.getPath('userData'))

  // Applique le thème sauvegardé
  nativeTheme.themeSource = store.get('theme')

  // Injecte les credentials France Travail depuis le store
  const ft = store.get('franceTravail')
  if (ft.clientId) process.env.FRANCE_TRAVAIL_CLIENT_ID = ft.clientId
  if (ft.clientSecret) process.env.FRANCE_TRAVAIL_CLIENT_SECRET = ft.clientSecret

  electronApp.setAppUserModelId('com.jobmanager.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerProfileHandlers()
  registerJobHandlers()
  registerApplicationHandlers()
  registerScraperHandlers()
  registerSettingsHandlers()

  await initScheduler()

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', async () => {
  await disconnectDatabase()
  if (process.platform !== 'darwin') app.quit()
})
