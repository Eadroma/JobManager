import { useState } from 'react'
import { BellIcon } from 'lucide-react'
import { useApplications, useApplicationStats } from '../hooks/useApplications'
import { ApplicationCard } from '../components/applications/ApplicationCard'
import type { AppStatus } from '../types/job'
import { APP_STATUS_LABELS, APP_STATUS_STYLES } from '../types/job'
import { cn } from '../lib/utils'

type TabValue = 'ALL' | AppStatus

const TABS: { value: TabValue; label: string }[] = [
  { value: 'ALL', label: 'Toutes' },
  { value: 'APPLIED', label: 'Postulé' },
  { value: 'INTERVIEW', label: 'Entretien' },
  { value: 'OFFER', label: 'Offre' },
  { value: 'REJECTED', label: 'Refusé' },
  { value: 'IGNORED', label: 'Ignoré' }
]

export function ApplicationsPage(): JSX.Element {
  const [tab, setTab] = useState<TabValue>('ALL')
  const [page, setPage] = useState(1)

  const filters = {
    status: tab === 'ALL' ? undefined : tab,
    page,
    perPage: 15
  }

  const { data, isLoading } = useApplications(filters)
  const { data: stats } = useApplicationStats()

  const byStatus: Record<string, number> = {}
  stats?.byStatus?.forEach((s: { status: string; _count: number }) => {
    byStatus[s.status] = s._count
  })
  const withReminder = stats?.withReminder ?? 0

  function handleTabChange(value: TabValue): void {
    setTab(value)
    setPage(1)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Candidatures</h1>
          {withReminder > 0 && (
            <span className="flex items-center gap-1.5 text-sm px-3 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
              <BellIcon className="h-3.5 w-3.5" />
              {withReminder} relance{withReminder > 1 ? 's' : ''} à faire
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const count = t.value === 'ALL'
              ? Object.values(byStatus).reduce((a, b) => a + b, 0)
              : byStatus[t.value] ?? 0
            return (
              <button
                key={t.value}
                onClick={() => handleTabChange(t.value)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm whitespace-nowrap transition-colors',
                  tab === t.value
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {t.label}
                {count > 0 && (
                  <span className={cn(
                    'text-xs px-1.5 py-0.5 rounded-full font-medium',
                    tab === t.value
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : t.value !== 'ALL'
                        ? APP_STATUS_STYLES[t.value as AppStatus]
                        : 'bg-muted text-muted-foreground'
                  )}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Liste */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            Chargement…
          </div>
        ) : !data?.items?.length ? (
          <div className="flex flex-col items-center justify-center h-48 gap-2 text-muted-foreground">
            <p className="text-sm">
              {tab === 'ALL'
                ? 'Aucune candidature. Change le statut d\'une offre pour commencer.'
                : `Aucune candidature avec le statut "${APP_STATUS_LABELS[tab as AppStatus]}".`}
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-w-3xl">
            {data.items.map((app: Parameters<typeof ApplicationCard>[0]['application']) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6 pb-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm rounded-md border hover:bg-secondary disabled:opacity-40"
            >
              Précédent
            </button>
            <span className="text-sm text-muted-foreground">
              {page} / {data.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              disabled={page === data.totalPages}
              className="px-3 py-1.5 text-sm rounded-md border hover:bg-secondary disabled:opacity-40"
            >
              Suivant
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
