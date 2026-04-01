import { PlayIcon, PencilIcon, TrashIcon, ClockIcon } from 'lucide-react'
import type { SearchProfile } from '../../types/profile'
import { SOURCE_LABELS, REMOTE_LABELS } from '../../types/profile'
import { useDeleteProfile, useRunProfile } from '../../hooks/useProfiles'
import { useScrapeProgress } from '../../providers/ScrapeProgressProvider'
import { cn } from '../../lib/utils'

interface ProfileCardProps {
  profile: SearchProfile
  onEdit: (profile: SearchProfile) => void
}

export function ProfileCard({ profile, onEdit }: ProfileCardProps): JSX.Element {
  const deleteProfile = useDeleteProfile()
  const runProfile = useRunProfile()
  const { isRunning } = useScrapeProgress()

  const sources: string[] = JSON.parse(profile.sources)
  const keywords: string[] = JSON.parse(profile.keywords)

  const lastRun = profile.lastRunAt
    ? new Date(profile.lastRunAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : 'Jamais'

  function handleDelete(): void {
    if (confirm(`Supprimer le profil "${profile.name}" ?`)) {
      deleteProfile.mutate(profile.id)
    }
  }

  const hasLinkedIn = sources.includes('LINKEDIN')

  return (
    <div className={cn(
      'rounded-lg border bg-card p-4 flex flex-col gap-3',
      !profile.isActive && 'opacity-60'
    )}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold truncate">{profile.name}</h3>
          <p className="text-sm text-muted-foreground truncate">{profile.jobTitle} — {profile.location}</p>
        </div>
        <span className={cn(
          'shrink-0 text-xs px-2 py-0.5 rounded-full font-medium',
          profile.isActive ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'
        )}>
          {profile.isActive ? 'Actif' : 'Inactif'}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {sources.map((s) => (
          <span key={s} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
            {SOURCE_LABELS[s as keyof typeof SOURCE_LABELS] ?? s}
          </span>
        ))}
        <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
          {REMOTE_LABELS[profile.remote as keyof typeof REMOTE_LABELS]}
        </span>
        {profile.salaryMin && (
          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
            ≥ {profile.salaryMin.toLocaleString('fr-FR')} €
          </span>
        )}
      </div>

      {keywords.length > 0 && (
        <p className="text-xs text-muted-foreground truncate">
          Mots-clés : {keywords.join(', ')}
        </p>
      )}

      <div className="flex items-center justify-between pt-1 border-t">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <ClockIcon className="h-3 w-3" />
          Dernier run : {lastRun}
        </span>

        <div className="flex gap-1">
          {hasLinkedIn && (
            <button
              onClick={() => window.api.scraper.linkedinLogin()}
              className="p-1.5 rounded hover:bg-sky-100 text-sky-600 transition-colors text-xs font-medium px-2"
              title="Se connecter à LinkedIn"
            >
              in
            </button>
          )}
          <button
            onClick={() => runProfile.mutate(profile.id)}
            disabled={isRunning || runProfile.isPending}
            className="p-1.5 rounded hover:bg-primary/10 text-primary disabled:opacity-40 transition-colors"
            title="Lancer maintenant"
          >
            <PlayIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEdit(profile)}
            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            title="Modifier"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleteProfile.isPending}
            className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            title="Supprimer"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
