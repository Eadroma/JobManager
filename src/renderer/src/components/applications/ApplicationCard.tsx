import { useState } from 'react'
import { ExternalLinkIcon, BuildingIcon, MapPinIcon, CalendarIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import type { Application, AppStatus } from '../../types/job'
import { APP_STATUS_LABELS, APP_STATUS_STYLES, SOURCE_COLORS } from '../../types/job'
import { SOURCE_LABELS } from '../../types/profile'
import { useUpsertApplication } from '../../hooks/useApplications'
import { cn } from '../../lib/utils'

interface ApplicationCardProps {
  application: Application & {
    jobOffer: {
      id: string
      title: string
      company: string
      location: string
      source: string
      sourceUrl: string
      postedAt: string | null
    }
  }
}

const ALL_STATUSES: AppStatus[] = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'IGNORED']

export function ApplicationCard({ application }: ApplicationCardProps): JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(application.notes ?? '')
  const [nextAction, setNextAction] = useState(application.nextAction ?? '')
  const [nextActionAt, setNextActionAt] = useState(
    application.nextActionAt ? application.nextActionAt.slice(0, 10) : ''
  )
  const upsert = useUpsertApplication()
  const job = application.jobOffer

  function handleStatusChange(status: AppStatus): void {
    upsert.mutate({
      jobOfferId: job.id,
      status,
      notes,
      nextAction: nextAction || undefined,
      nextActionAt: nextActionAt || undefined,
      appliedAt:
        status === 'APPLIED' && !application.appliedAt
          ? new Date().toISOString()
          : application.appliedAt ?? undefined
    })
  }

  function handleSaveNotes(): void {
    upsert.mutate({
      jobOfferId: job.id,
      status: application.status as AppStatus,
      notes,
      nextAction: nextAction || undefined,
      nextActionAt: nextActionAt || undefined,
      appliedAt: application.appliedAt ?? undefined
    })
  }

  const isOverdue =
    application.nextActionAt && new Date(application.nextActionAt) <= new Date()
  const appliedAt = application.appliedAt
    ? new Date(application.appliedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
    : null
  const sourceKey = job.source as keyof typeof SOURCE_COLORS
  const statusStyle = APP_STATUS_STYLES[application.status as AppStatus]

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusStyle)}>
              {APP_STATUS_LABELS[application.status as AppStatus]}
            </span>
            <span className={cn('text-xs px-2 py-0.5 rounded-full', SOURCE_COLORS[sourceKey])}>
              {SOURCE_LABELS[sourceKey as keyof typeof SOURCE_LABELS] ?? job.source}
            </span>
            {isOverdue && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">
                ⚡ Relance
              </span>
            )}
          </div>
          <h3 className="font-semibold mt-1.5 leading-tight">{job.title}</h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <BuildingIcon className="h-3 w-3" />
              {job.company}
            </span>
            {job.location && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPinIcon className="h-3 w-3" />
                {job.location}
              </span>
            )}
            {appliedAt && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <CalendarIcon className="h-3 w-3" />
                Postulé le {appliedAt}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => window.open(job.sourceUrl)}
            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
            title="Voir l'offre"
          >
            <ExternalLinkIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
          >
            {expanded ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t px-4 py-3 space-y-4 bg-muted/30">
          {/* Changer le statut */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Mettre à jour le statut
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={upsert.isPending}
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-full border transition-colors',
                    application.status === s
                      ? APP_STATUS_STYLES[s] + ' border-transparent font-medium'
                      : 'bg-background border-border hover:bg-secondary'
                  )}
                >
                  {APP_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
              Notes
            </p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ajoute tes notes, impressions, contacts…"
              rows={3}
              className="w-full text-sm rounded-md border bg-background px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Prochaine action */}
          <div className="flex gap-3">
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                Prochaine action
              </p>
              <input
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="ex : Relancer RH, Préparer entretien…"
                className="w-full text-sm rounded-md border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                Date
              </p>
              <input
                type="date"
                value={nextActionAt}
                onChange={(e) => setNextActionAt(e.target.value)}
                className="text-sm rounded-md border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSaveNotes}
              disabled={upsert.isPending}
              className="text-sm px-4 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              Enregistrer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
