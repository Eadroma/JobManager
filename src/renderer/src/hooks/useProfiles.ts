import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export const PROFILES_KEY = ['profiles']

export function useProfiles() {
  return useQuery({
    queryKey: PROFILES_KEY,
    queryFn: () => api.profiles.list()
  })
}

export function useCreateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: unknown) => api.profiles.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROFILES_KEY })
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: unknown }) => api.profiles.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROFILES_KEY })
  })
}

export function useDeleteProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.profiles.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROFILES_KEY })
  })
}

export function useRunProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.profiles.run(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROFILES_KEY })
  })
}
