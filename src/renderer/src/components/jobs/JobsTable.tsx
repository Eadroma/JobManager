import type { JobOffer, JobsPage } from '../../types/job'
import { JobRow } from './JobRow'
import { Pagination } from '../ui/Pagination'

interface JobsTableProps {
  data: JobsPage
  selectedId: string | null
  compact: boolean
  onSelect: (job: JobOffer) => void
  onPageChange: (page: number) => void
}

export function JobsTable({ data, selectedId, compact, onSelect, onPageChange }: JobsTableProps): JSX.Element {
  if (data.items.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">
        Aucune offre trouvée. Lancez un scraping depuis vos profils de recherche.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 pb-4 pr-1">
      <div className="rounded-md border overflow-hidden">
        {/* Le tableau scroll horizontalement si vraiment trop étroit */}
        <div className="overflow-x-auto">
          <table className="w-full text-left table-fixed">
            <colgroup>
              <col className="w-4" />
              {/* Titre — prend tout l'espace disponible */}
              <col className="min-w-0" />
              {/* Colonnes optionnelles */}
              {!compact && <col className="w-[160px] hidden md:table-column" />}
              {!compact && <col className="w-[130px] hidden lg:table-column" />}
              {/* Source */}
              <col className="w-[100px]" />
              {!compact && <col className="w-[60px] hidden xl:table-column" />}
              {/* Statut */}
              <col className="w-[90px]" />
              {/* Lien */}
              <col className="w-7" />
            </colgroup>
            <thead>
              <tr className="bg-muted/50 border-b text-xs text-muted-foreground uppercase tracking-wide">
                <th className="pl-3 pr-1 py-2 w-4" />
                <th className="px-2 py-2 text-left">Poste</th>
                {!compact && <th className="px-2 py-2 text-left hidden md:table-cell">Lieu</th>}
                {!compact && <th className="px-2 py-2 text-left hidden lg:table-cell">Salaire</th>}
                <th className="px-2 py-2 text-left">Source</th>
                {!compact && <th className="px-2 py-2 text-left hidden xl:table-cell">Date</th>}
                <th className="px-2 py-2 text-left">Statut</th>
                <th className="pl-1 pr-3 py-2 w-7" />
              </tr>
            </thead>
            <tbody>
              {data.items.map((job) => (
                <JobRow
                  key={job.id}
                  job={job}
                  isSelected={job.id === selectedId}
                  compact={compact}
                  onClick={() => onSelect(job)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        currentPage={data.page}
        totalPages={data.totalPages}
        onPageChange={onPageChange}
      />
    </div>
  )
}
