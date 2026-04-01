import { useEffect, useState } from 'react'
import { XIcon, ExternalLinkIcon, BuildingIcon, MapPinIcon, BanknoteIcon, CalendarIcon } from 'lucide-react'
import type { JobOffer, AppStatus } from '../../types/job'
import { APP_STATUS_LABELS, APP_STATUS_STYLES, SOURCE_COLORS } from '../../types/job'
import { SOURCE_LABELS } from '../../types/profile'
import { useMarkJobRead } from '../../hooks/useJobs'
import { useUpsertApplication } from '../../hooks/useApplications'
import { cn } from '../../lib/utils'

const ALL_STATUSES: AppStatus[] = ['NEW', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'IGNORED']

interface JobDetailPanelProps {
  job: JobOffer
  onClose: () => void
}

export function JobDetailPanel({ job, onClose }: JobDetailPanelProps): JSX.Element {
  const markRead = useMarkJobRead()
  const upsertApplication = useUpsertApplication()
  const [notes, setNotes] = useState(job.application?.notes ?? '')
  const [nextAction, setNextAction] = useState(job.application?.nextAction ?? '')
  const [nextActionAt, setNextActionAt] = useState(
    job.application?.nextActionAt ? job.application.nextActionAt.slice(0, 10) : ''
  )

  // Sync notes when job changes
  useEffect(() => {
    setNotes(job.application?.notes ?? '')
    setNextAction(job.application?.nextAction ?? '')
    setNextActionAt(job.application?.nextActionAt ? job.application.nextActionAt.slice(0, 10) : '')
  }, [job.id])

  // Marquer comme lu à l'ouverture
  useEffect(() => {
    if (job.isNew) markRead.mutate(job.id)
  }, [job.id])

  function handleStatusChange(status: AppStatus): void {
    upsertApplication.mutate({
      jobOfferId: job.id,
      status,
      notes: notes || undefined,
      nextAction: nextAction || undefined,
      nextActionAt: nextActionAt || undefined,
      appliedAt: status === 'APPLIED' ? new Date().toISOString() : job.application?.appliedAt ?? undefined
    })
  }

  function handleSaveNotes(): void {
    if (!job.application) return
    upsertApplication.mutate({
      jobOfferId: job.id,
      status: job.application.status as AppStatus,
      notes: notes || undefined,
      nextAction: nextAction || undefined,
      nextActionAt: nextActionAt || undefined,
      appliedAt: job.application.appliedAt ?? undefined
    })
  }

  const currentStatus = job.application?.status ?? null
  const postedAt = job.postedAt
    ? new Date(job.postedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
    : null

  return (
    <div className="flex flex-col h-full bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4 border-b">
        <div className="min-w-0">
          <h2 className="font-semibold text-base leading-tight">{job.title}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{job.company}</p>
        </div>
        <button onClick={onClose} className="shrink-0 p-1 rounded hover:bg-secondary">
          <XIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Meta */}
      <div className="p-4 border-b space-y-2">
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {job.location && (
            <MetaItem icon={MapPinIcon}>
              {job.location}{job.remote ? ` · ${job.remote}` : ''}
            </MetaItem>
          )}
          {job.salary && (
            <MetaItem icon={BanknoteIcon}>{job.salary}</MetaItem>
          )}
          {postedAt && (
            <MetaItem icon={CalendarIcon}>Publié le {postedAt}</MetaItem>
          )}
          <MetaItem icon={BuildingIcon}>
            <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', SOURCE_COLORS[job.source])}>
              {SOURCE_LABELS[job.source]}
            </span>
          </MetaItem>
        </div>

        <a
          onClick={() => window.open(job.sourceUrl)}
          className="flex items-center gap-1.5 text-xs text-primary hover:underline cursor-pointer w-fit"
        >
          <ExternalLinkIcon className="h-3 w-3" />
          Voir l'offre originale
        </a>
      </div>

      {/* Statut candidature */}
      <div className="p-4 border-b">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
          Statut de ma candidature
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              disabled={upsertApplication.isPending}
              className={cn(
                'text-xs px-2.5 py-1 rounded-full border transition-colors',
                currentStatus === s
                  ? APP_STATUS_STYLES[s] + ' border-transparent font-medium'
                  : 'bg-background border-border hover:bg-secondary'
              )}
            >
              {APP_STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {/* Notes — visibles uniquement si une candidature existe */}
      {currentStatus && currentStatus !== 'NEW' && (
        <div className="p-4 border-b space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Notes & suivi
          </p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes, impressions, contacts…"
            rows={3}
            className="w-full text-sm rounded-md border bg-background px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <div className="flex gap-2">
            <input
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              placeholder="Prochaine action…"
              className="flex-1 text-sm rounded-md border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="date"
              value={nextActionAt}
              onChange={(e) => setNextActionAt(e.target.value)}
              className="text-sm rounded-md border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleSaveNotes}
              disabled={upsertApplication.isPending}
              className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              Enregistrer
            </button>
          </div>
        </div>
      )}

      {/* Description */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Description du poste
        </p>
        {job.description ? (
          <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {job.description}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            Description non disponible. Consultez l'offre originale.
          </p>
        )}
      </div>
    </div>
  )
}

function MetaItem({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }): JSX.Element {
  return (
    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {children}
    </span>
  )
}
