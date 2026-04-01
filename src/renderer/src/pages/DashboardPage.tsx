import { BellIcon, ExternalLinkIcon } from 'lucide-react'
import { useJobStats, useJobs } from '../hooks/useJobs'
import { useApplicationStats, useApplications } from '../hooks/useApplications'
import { StatCard } from '../components/dashboard/StatCard'
import { SOURCE_COLORS } from '../types/job'
import { SOURCE_LABELS } from '../types/profile'
import { cn } from '../lib/utils'

export function DashboardPage(): JSX.Element {
  const { data: jobStats } = useJobStats()
  const { data: appStats } = useApplicationStats()
  const { data: newJobs } = useJobs({ page: 1, perPage: 8, isNew: true })
  const { data: reminders } = useApplications({ status: undefined, page: 1, perPage: 5 })

  const byStatus: Record<string, number> = {}
  appStats?.byStatus?.forEach((s: { status: string; _count: number }) => {
    byStatus[s.status] = s._count
  })

  const totalApplied = byStatus['APPLIED'] ?? 0
  const totalInterview = byStatus['INTERVIEW'] ?? 0
  const withReminder = appStats?.withReminder ?? 0

  const bySource: Record<string, number> = {}
  jobStats?.bySource?.forEach((s: { source: string; _count: number }) => {
    bySource[s.source] = s._count
  })

  // Filtre les relances en retard
  const overdueReminders = reminders?.items?.filter(
    (a: { nextActionAt: string | null; status: string }) =>
      a.nextActionAt && new Date(a.nextActionAt) <= new Date() && a.status !== 'IGNORED'
  ) ?? []

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-6 pt-6 pb-8 space-y-8 max-w-5xl">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        {/* Stats principales */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Offres totales"
            value={jobStats?.totalOffers ?? '—'}
            sub={jobStats?.newThisWeek ? `+${jobStats.newThisWeek} cette semaine` : undefined}
            accent="blue"
          />
          <StatCard
            label="Candidatures"
            value={totalApplied + totalInterview}
            sub={totalInterview > 0 ? `dont ${totalInterview} entretien${totalInterview > 1 ? 's' : ''}` : undefined}
            accent="green"
          />
          <StatCard
            label="Entretiens"
            value={totalInterview}
            accent="purple"
          />
          <StatCard
            label="Relances"
            value={withReminder}
            sub={withReminder > 0 ? 'actions en attente' : 'aucune action requise'}
            accent={withReminder > 0 ? 'orange' : 'default'}
          />
        </div>

        {/* Par source */}
        {Object.keys(bySource).length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Offres par source
            </h2>
            <div className="flex flex-wrap gap-3">
              {Object.entries(bySource).map(([source, count]) => (
                <div
                  key={source}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm',
                    SOURCE_COLORS[source as keyof typeof SOURCE_COLORS] ?? 'bg-muted text-muted-foreground'
                  )}
                >
                  <span className="font-medium">
                    {SOURCE_LABELS[source as keyof typeof SOURCE_LABELS] ?? source}
                  </span>
                  <span className="font-bold">{count}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Nouvelles offres */}
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Nouvelles offres non lues
            </h2>
            {!newJobs?.items?.length ? (
              <p className="text-sm text-muted-foreground">Aucune nouvelle offre.</p>
            ) : (
              <div className="space-y-2">
                {newJobs.items.map((job: {
                  id: string
                  title: string
                  company: string
                  source: string
                  sourceUrl: string
                  location: string
                }) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border bg-card hover:bg-secondary/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{job.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {job.company}
                        {job.location ? ` · ${job.location}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        SOURCE_COLORS[job.source as keyof typeof SOURCE_COLORS]
                      )}>
                        {SOURCE_LABELS[job.source as keyof typeof SOURCE_LABELS] ?? job.source}
                      </span>
                      <button
                        onClick={() => window.open(job.sourceUrl)}
                        className="p-1 rounded hover:bg-secondary text-muted-foreground"
                      >
                        <ExternalLinkIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {(newJobs.total ?? 0) > 8 && (
                  <p className="text-xs text-muted-foreground text-center pt-1">
                    +{newJobs.total - 8} autres — voir la page Offres
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Relances */}
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Actions à faire
            </h2>
            {overdueReminders.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune action en attente. 🎉</p>
            ) : (
              <div className="space-y-2">
                {overdueReminders.map((app: {
                  id: string
                  nextAction: string | null
                  nextActionAt: string | null
                  status: string
                  jobOffer: { title: string; company: string }
                }) => (
                  <div
                    key={app.id}
                    className="flex items-start gap-3 p-3 rounded-lg border bg-orange-50 border-orange-100"
                  >
                    <BellIcon className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{app.jobOffer.title}</p>
                      <p className="text-xs text-muted-foreground">{app.jobOffer.company}</p>
                      {app.nextAction && (
                        <p className="text-xs text-orange-700 mt-0.5 font-medium">
                          → {app.nextAction}
                        </p>
                      )}
                      {app.nextActionAt && (
                        <p className="text-xs text-orange-600">
                          {new Date(app.nextActionAt).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
