import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const KEY = 'settings'

export function useSettings() {
  return useQuery({
    queryKey: [KEY],
    queryFn: () => window.api.settings.get()
  })
}

export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (patch: unknown) => window.api.settings.set(patch),
    onSuccess: (data) => {
      qc.setQueryData([KEY], data)
      // Applique le thème immédiatement dans le renderer
      const theme = (data as { theme?: string })?.theme
      if (theme) applyTheme(theme)
    }
  })
}

export function useLinkedInStatus() {
  return useQuery({
    queryKey: [KEY, 'linkedin'],
    queryFn: () => window.api.settings.linkedinStatus(),
    refetchInterval: 5000
  })
}

export function useLinkedInLogout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => window.api.settings.linkedinLogout(),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY, 'linkedin'] })
  })
}

export function applyTheme(theme: string): void {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else if (theme === 'light') {
    root.classList.remove('dark')
  } else {
    // system
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', prefersDark)
  }
}
