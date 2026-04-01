import { ExternalLinkIcon } from 'lucide-react'
import type { JobOffer } from '../../types/job'
import { APP_STATUS_LABELS, APP_STATUS_STYLES, SOURCE_COLORS } from '../../types/job'
import { SOURCE_LABELS } from '../../types/profile'
import { cn } from '../../lib/utils'

interface JobRowProps {
  job: JobOffer
  isSelected: boolean
  compact: boolean
  onClick: () => void
}

export function JobRow({ job, isSelected, compact, onClick }: JobRowProps): JSX.Element {
  const status = job.application?.status
  const date = job.postedAt
    ? new Date(job.postedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
    : new Date(job.scrapedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })

  return (
    <tr
      onClick={onClick}
      className={cn(
        'border-b cursor-pointer transition-colors hover:bg-muted/50 group',
        isSelected && 'bg-primary/5 hover:bg-primary/5'
      )}
    >
      {/* Badge nouveau */}
      <td className="pl-3 pr-1 py-3 w-4 shrink-0">
        {job.isNew && (
          <span className="block h-2 w-2 rounded-full bg-primary shrink-0" title="Nouvelle offre" />
        )}
      </td>

      {/* Titre + entreprise — toujours visible, s'adapte à l'espace disponible */}
      <td className="px-2 py-3 min-w-0 max-w-0 w-full">
        <p className="font-medium text-sm truncate leading-snug">{job.title}</p>
        <p className="text-xs text-muted-foreground truncate leading-snug">{job.company}</p>
      </td>

      {/* Lieu — masqué en mode compact */}
      {!compact && (
        <td className="px-2 py-3 text-sm text-muted-foreground whitespace-nowrap hidden md:table-cell max-w-[160px]">
          <p className="truncate">
            {job.location}
            {job.remote && <span className="ml-1 text-xs text-primary">· {job.remote}</span>}
          </p>
        </td>
      )}

      {/* Salaire — masqué en mode compact */}
      {!compact && (
        <td className="px-2 py-3 text-sm whitespace-nowrap hidden lg:table-cell">
          {job.salary
            ? <span className="truncate max-w-[120px] block">{job.salary}</span>
            : <span className="text-muted-foreground">—</span>
          }
        </td>
      )}

      {/* Source */}
      <td className="px-2 py-3 whitespace-nowrap">
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', SOURCE_COLORS[job.source])}>
          {compact ? SOURCE_LABELS[job.source].split(' ')[0] : SOURCE_LABELS[job.source]}
        </span>
      </td>

      {/* Date — masquée en mode compact */}
      {!compact && (
        <td className="px-2 py-3 text-xs text-muted-foreground whitespace-nowrap hidden xl:table-cell">
          {date}
        </td>
      )}

      {/* Statut candidature */}
      <td className="px-2 py-3 whitespace-nowrap">
        {status ? (
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', APP_STATUS_STYLES[status])}>
            {compact ? status.charAt(0) + status.slice(1).toLowerCase() : APP_STATUS_LABELS[status]}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>

      {/* Lien externe */}
      <td className="pl-1 pr-3 py-3 w-7">
        <button
          onClick={(e) => { e.stopPropagation(); window.open(job.sourceUrl) }}
          className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
          title="Ouvrir l'offre"
        >
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  )
}
