import { useScrapeProgress } from '../../providers/ScrapeProgressProvider'

const SOURCE_LABELS: Record<string, string> = {
  FRANCE_TRAVAIL: 'France Travail',
  WTTJ: 'Welcome to the Jungle',
  LINKEDIN: 'LinkedIn'
}

export function ScrapeProgressBar(): JSX.Element | null {
  const { isRunning, lastEvent } = useScrapeProgress()

  if (!isRunning || !lastEvent) return null

  return (
    <div className="px-6 py-2 bg-primary/10 border-b border-primary/20 flex items-center gap-3 text-sm">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
      </span>
      <span className="text-primary font-medium">
        Scraping {SOURCE_LABELS[lastEvent.source] ?? lastEvent.source}
        {lastEvent.message ? ` — ${lastEvent.message}` : '…'}
      </span>
    </div>
  )
}
