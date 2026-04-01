import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { JobFilters } from '../types/job'

export const JOBS_KEY = 'jobs'

export function useJobs(filters: JobFilters) {
  return useQuery({
    queryKey: [JOBS_KEY, filters],
    queryFn: () => api.jobs.list(filters),
    placeholderData: (prev) => prev
  })
}

export function useJobStats() {
  return useQuery({
    queryKey: [JOBS_KEY, 'stats'],
    queryFn: () => api.jobs.stats()
  })
}

export function useMarkJobRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.jobs.read(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [JOBS_KEY] })
  })
}
