import { SearchIcon, MapPinIcon, XIcon } from 'lucide-react'
import type { JobFilters, AppStatus } from '../../types/job'
import { APP_STATUS_LABELS } from '../../types/job'
import type { Source } from '../../types/profile'
import { SOURCE_LABELS } from '../../types/profile'
import { cn } from '../../lib/utils'

const SOURCES: Source[] = ['FRANCE_TRAVAIL', 'WTTJ', 'LINKEDIN']

const SOURCE_LABELS_SHORT: Record<Source, string> = {
  FRANCE_TRAVAIL: 'FT',
  WTTJ: 'WTTJ',
  LINKEDIN: 'LI'
}

const APP_STATUSES: AppStatus[] = ['APPLIED', 'INTERVIEW', 'OFFER']

interface JobsFiltersProps {
  filters: JobFilters
  onChange: (filters: Partial<JobFilters>) => void
  totalResults: number
  compact?: boolean
}

export function JobsFilters({ filters, onChange, totalResults, compact = false }: JobsFiltersProps): JSX.Element {
  const hasActiveFilters = !!(filters.source || filters.isNew !== undefined || filters.search || filters.location || filters.appStatus)

  function reset(): void {
    onChange({ source: undefined, isNew: undefined, search: undefined, location: undefined, appStatus: undefined, page: 1 })
  }

  return (
    <div className="space-y-2">
      {/* Barres de recherche */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            className="w-full pl-9 pr-4 py-1.5 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder={compact ? 'Rechercher…' : 'Titre, entreprise…'}
            value={filters.search ?? ''}
            onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
          />
        </div>
        <div className="relative w-36 shrink-0">
          <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Ville…"
            value={filters.location ?? ''}
            onChange={(e) => onChange({ location: e.target.value || undefined, page: 1 })}
          />
        </div>
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {totalResults.toLocaleString('fr-FR')}
        </span>
      </div>

      {/* Chips de filtres */}
      <div className="flex flex-wrap items-center gap-1.5">
        <FilterChip
          label="Nouvelles"
          active={filters.isNew === true}
          onClick={() => onChange({ isNew: filters.isNew === true ? undefined : true, page: 1 })}
        />

        {SOURCES.map((s) => (
          <FilterChip
            key={s}
            label={compact ? SOURCE_LABELS_SHORT[s] : SOURCE_LABELS[s]}
            active={filters.source === s}
            onClick={() => onChange({ source: filters.source === s ? undefined : s, page: 1 })}
          />
        ))}

        {!compact && APP_STATUSES.map((s) => (
          <FilterChip
            key={s}
            label={APP_STATUS_LABELS[s]}
            active={filters.appStatus === s}
            onClick={() => onChange({ appStatus: filters.appStatus === s ? undefined : s, page: 1 })}
          />
        ))}

        {hasActiveFilters && (
          <button
            onClick={reset}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <XIcon className="h-3 w-3" />
            {!compact && 'Réinitialiser'}
          </button>
        )}
      </div>
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }): JSX.Element {
  return (
    <button
      onClick={onClick}
      className={cn(
        'text-xs px-2.5 py-0.5 rounded-full border transition-colors whitespace-nowrap',
        active
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-background hover:bg-secondary border-border'
      )}
    >
      {label}
    </button>
  )
}
