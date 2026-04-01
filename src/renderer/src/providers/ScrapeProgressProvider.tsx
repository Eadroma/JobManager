import { createContext, useContext, useEffect, useState } from 'react'
import { useToast } from './ToastProvider'

export interface ScrapeEvent {
  profileId: string
  source: string
  status: 'started' | 'progress' | 'done' | 'error'
  message?: string
  offersFound?: number
  offersNew?: number
}

const SOURCE_LABELS: Record<string, string> = {
  FRANCE_TRAVAIL: 'France Travail',
  WTTJ: 'Welcome to the Jungle',
  LINKEDIN: 'LinkedIn'
}

interface ScrapeProgressContextValue {
  isRunning: boolean
  lastEvent: ScrapeEvent | null
  events: ScrapeEvent[]
}

const ScrapeProgressContext = createContext<ScrapeProgressContextValue>({
  isRunning: false,
  lastEvent: null,
  events: []
})

export function ScrapeProgressProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [events, setEvents] = useState<ScrapeEvent[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const unsubscribe = window.api.scraper.onProgress((raw) => {
      const event = raw as ScrapeEvent
      setEvents((prev) => [event, ...prev].slice(0, 50))

      const label = SOURCE_LABELS[event.source] ?? event.source

      if (event.status === 'started') {
        toast(`${label} — scraping démarré`, 'info')
      } else if (event.status === 'done') {
        const n = event.offersNew ?? 0
        const msg = n > 0
          ? `${label} — ${n} nouvelle${n !== 1 ? 's' : ''} offre${n !== 1 ? 's' : ''} trouvée${n !== 1 ? 's' : ''}`
          : `${label} — aucune nouvelle offre`
        toast(msg, n > 0 ? 'success' : 'info')
      } else if (event.status === 'error') {
        toast(`${label} — erreur${event.message ? ' : ' + event.message : ''}`, 'error')
      }
    })

    return unsubscribe
  }, [toast])

  const lastEvent = events[0] ?? null
  const isRunning = lastEvent?.status === 'started' || lastEvent?.status === 'progress'

  return (
    <ScrapeProgressContext.Provider value={{ isRunning, lastEvent, events }}>
      {children}
    </ScrapeProgressContext.Provider>
  )
}

export const useScrapeProgress = (): ScrapeProgressContextValue =>
  useContext(ScrapeProgressContext)
