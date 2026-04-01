import Store from 'electron-store'

export interface AppSettings {
  franceTravail: {
    clientId: string
    clientSecret: string
  }
  scraping: {
    maxPages: number
    delayMs: number
  }
  theme: 'light' | 'dark' | 'system'
}

const defaults: AppSettings = {
  franceTravail: {
    clientId: process.env.FRANCE_TRAVAIL_CLIENT_ID ?? '',
    clientSecret: process.env.FRANCE_TRAVAIL_CLIENT_SECRET ?? ''
  },
  scraping: {
    maxPages: 5,
    delayMs: 2000
  },
  theme: 'system'
}

export const store = new Store<AppSettings>({ defaults })
