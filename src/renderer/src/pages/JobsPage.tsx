import { useState } from 'react'
import type { JobOffer, JobFilters } from '../types/job'
import { useJobs } from '../hooks/useJobs'
import { JobsFilters } from '../components/jobs/JobsFilters'
import { JobsTable } from '../components/jobs/JobsTable'
import { JobDetailPanel } from '../components/jobs/JobDetailPanel'

const DEFAULT_FILTERS: JobFilters = { page: 1, perPage: 20 }

export function JobsPage(): JSX.Element {
  const [filters, setFilters] = useState<JobFilters>(DEFAULT_FILTERS)
  const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null)

  const { data, isLoading } = useJobs(filters)

  function updateFilters(partial: Partial<JobFilters>): void {
    setFilters((prev) => ({ ...prev, ...partial }))
  }

  function handleSelectJob(job: JobOffer): void {
    setSelectedJob((prev) => (prev?.id === job.id ? null : job))
  }

  const emptyPage = { items: [], total: 0, page: 1, perPage: 20, totalPages: 0 }
  const isPanelOpen = selectedJob !== null

  return (
    // Conteneur pleine hauteur avec overflow caché — le scroll est géré par chaque zone
    <div className="flex h-full min-h-0 gap-0">

      {/* ── Colonne principale ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* En-tête fixe */}
        <div className="shrink-0 pb-4 space-y-3">
          <h1 className="text-2xl font-bold">Offres d'emploi</h1>
          <JobsFilters
            filters={filters}
            onChange={updateFilters}
            totalResults={data?.total ?? 0}
            compact={isPanelOpen}
          />
        </div>

        {/* Zone scrollable — tableau */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <JobsTable
              data={data ?? emptyPage}
              selectedId={selectedJob?.id ?? null}
              compact={isPanelOpen}
              onSelect={handleSelectJob}
              onPageChange={(page) => updateFilters({ page })}
            />
          )}
        </div>
      </div>

      {/* ── Panneau détail ── */}
      {isPanelOpen && (
        <>
          {/* Séparateur */}
          <div className="w-px bg-border shrink-0 -my-6" />

          {/* Panel fixe en hauteur, scroll interne */}
          <div className="w-[380px] xl:w-[420px] shrink-0 -mr-6 -my-6 flex flex-col">
            <JobDetailPanel
              key={selectedJob.id}
              job={selectedJob}
              onClose={() => setSelectedJob(null)}
            />
          </div>
        </>
      )}
    </div>
  )
}

function TableSkeleton(): JSX.Element {
  return (
    <div className="space-y-2 pr-1">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="h-[52px] bg-muted rounded animate-pulse" />
      ))}
    </div>
  )
}
