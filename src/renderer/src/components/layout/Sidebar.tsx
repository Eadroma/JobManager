import type { Route } from '../../providers/RouterProvider'
import { BriefcaseIcon, LayoutDashboardIcon, ListChecksIcon, SearchIcon, SettingsIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

interface NavItem {
  route: Route
  label: string
  icon: React.ComponentType<{ className?: string }>
  bottom?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboardIcon },
  { route: 'jobs', label: 'Offres', icon: BriefcaseIcon },
  { route: 'applications', label: 'Candidatures', icon: ListChecksIcon },
  { route: 'profiles', label: 'Recherches', icon: SearchIcon },
  { route: 'settings', label: 'Paramètres', icon: SettingsIcon, bottom: true }
]

interface SidebarProps {
  currentRoute: Route
  onNavigate: (route: Route) => void
}

export function Sidebar({ currentRoute, onNavigate }: SidebarProps): JSX.Element {
  return (
    <aside className="w-56 flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
      <div className="px-4 py-5 border-b border-sidebar-border">
        <span className="text-lg font-semibold tracking-tight">JobManager</span>
      </div>

      <nav className="flex-1 px-2 py-4 flex flex-col">
        <div className="space-y-1 flex-1">
          {NAV_ITEMS.filter((i) => !i.bottom).map(({ route, label, icon: Icon }) => (
            <SidebarNavItem
              key={route}
              label={label}
              icon={Icon}
              isActive={currentRoute === route}
              onClick={() => onNavigate(route)}
            />
          ))}
        </div>
        <div className="space-y-1 border-t border-sidebar-border pt-2">
          {NAV_ITEMS.filter((i) => i.bottom).map(({ route, label, icon: Icon }) => (
            <SidebarNavItem
              key={route}
              label={label}
              icon={Icon}
              isActive={currentRoute === route}
              onClick={() => onNavigate(route)}
            />
          ))}
        </div>
      </nav>
    </aside>
  )
}

interface SidebarNavItemProps {
  label: string
  icon: React.ComponentType<{ className?: string }>
  isActive: boolean
  onClick: () => void
}

function SidebarNavItem({ label, icon: Icon, isActive, onClick }: SidebarNavItemProps): JSX.Element {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
        isActive
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </button>
  )
}
