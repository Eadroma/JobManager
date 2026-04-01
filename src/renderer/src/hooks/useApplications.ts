import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { AppStatus } from '../types/job'

export const APPLICATIONS_KEY = 'applications'

export function useApplications(filters: { status?: AppStatus; page?: number; perPage?: number } = {}) {
  return useQuery({
    queryKey: [APPLICATIONS_KEY, filters],
    queryFn: () => api.applications.list(filters)
  })
}

export function useApplicationStats() {
  return useQuery({
    queryKey: [APPLICATIONS_KEY, 'stats'],
    queryFn: () => api.applications.stats()
  })
}

export function useUpsertApplication() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      jobOfferId: string
      status: AppStatus
      appliedAt?: string
      notes?: string
      nextAction?: string
      nextActionAt?: string
    }) => api.applications.upsert(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [APPLICATIONS_KEY] })
      qc.invalidateQueries({ queryKey: ['jobs'] })
    }
  })
}
