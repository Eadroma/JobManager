import type { Route } from '../../providers/RouterProvider'
import { Sidebar } from './Sidebar'
import { ScrapeProgressBar } from './ScrapeProgressBar'

interface AppLayoutProps {
  currentRoute: Route
  onNavigate: (route: Route) => void
  children: React.ReactNode
}

export function AppLayout({ currentRoute, onNavigate, children }: AppLayoutProps): JSX.Element {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar currentRoute={currentRoute} onNavigate={onNavigate} />

      <div className="flex-1 flex flex-col min-w-0">
        <ScrapeProgressBar />
        <main className="flex-1 min-h-0 overflow-hidden p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
