import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Profils de recherche
  profiles: {
    list: () => ipcRenderer.invoke('profiles:list'),
    create: (data: unknown) => ipcRenderer.invoke('profiles:create', data),
    update: (id: string, data: unknown) => ipcRenderer.invoke('profiles:update', id, data),
    delete: (id: string) => ipcRenderer.invoke('profiles:delete', id),
    run: (id: string) => ipcRenderer.invoke('profiles:run', id),
    runs: (id: string) => ipcRenderer.invoke('profiles:runs', id)
  },

  // Offres d'emploi
  jobs: {
    list: (filters?: unknown) => ipcRenderer.invoke('jobs:list', filters),
    read: (id: string) => ipcRenderer.invoke('jobs:read', id),
    stats: () => ipcRenderer.invoke('jobs:stats')
  },

  // Candidatures
  applications: {
    list: (filters?: unknown) => ipcRenderer.invoke('applications:list', filters),
    upsert: (data: unknown) => ipcRenderer.invoke('applications:upsert', data),
    stats: () => ipcRenderer.invoke('applications:stats')
  },

  // Scraper — événements en temps réel
  scraper: {
    status: () => ipcRenderer.invoke('scraper:status'),
    linkedinLogin: () => ipcRenderer.invoke('linkedin:login'),
    onProgress: (callback: (event: unknown) => void) => {
      ipcRenderer.on('scrape:progress', (_, data) => callback(data))
      return () => ipcRenderer.removeAllListeners('scrape:progress')
    }
  },

  // Paramètres
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    set: (patch: unknown) => ipcRenderer.invoke('settings:set', patch),
    linkedinStatus: () => ipcRenderer.invoke('settings:linkedin-status'),
    linkedinLogout: () => ipcRenderer.invoke('settings:linkedin-logout')
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
