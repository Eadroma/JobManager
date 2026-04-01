import { ipcMain, session, nativeTheme } from 'electron'
import { store, type AppSettings } from '../store'

export function registerSettingsHandlers(): void {
  ipcMain.handle('settings:get', () => {
    return store.store
  })

  ipcMain.handle('settings:set', (_, patch: Partial<AppSettings>) => {
    if (patch.franceTravail) {
      store.set('franceTravail', { ...store.get('franceTravail'), ...patch.franceTravail })
      // Met à jour les variables d'env pour France Travail (tokenCache sera vidé au prochain scrape)
      if (patch.franceTravail.clientId) process.env.FRANCE_TRAVAIL_CLIENT_ID = patch.franceTravail.clientId
      if (patch.franceTravail.clientSecret) process.env.FRANCE_TRAVAIL_CLIENT_SECRET = patch.franceTravail.clientSecret
    }
    if (patch.scraping) {
      store.set('scraping', { ...store.get('scraping'), ...patch.scraping })
    }
    if (patch.theme) {
      store.set('theme', patch.theme)
      nativeTheme.themeSource = patch.theme
    }
    return store.store
  })

  ipcMain.handle('settings:linkedin-status', async () => {
    const linkedinSession = session.fromPartition('persist:linkedin')
    const cookies = await linkedinSession.cookies.get({ domain: '.linkedin.com', name: 'li_at' })
    return { connected: cookies.length > 0 }
  })

  ipcMain.handle('settings:linkedin-logout', async () => {
    const linkedinSession = session.fromPartition('persist:linkedin')
    await linkedinSession.clearStorageData({ storages: ['cookies'] })
    return { connected: false }
  })
}
