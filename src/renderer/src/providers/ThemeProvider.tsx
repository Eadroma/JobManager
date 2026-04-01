import { useEffect } from 'react'
import { useSettings, applyTheme } from '../hooks/useSettings'

export function ThemeProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const { data: settings } = useSettings()

  useEffect(() => {
    if (settings?.theme) applyTheme(settings.theme)
  }, [settings?.theme])

  return <>{children}</>
}
