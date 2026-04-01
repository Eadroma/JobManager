import { useState } from 'react'
import { AppLayout } from '../components/layout/AppLayout'
import { DashboardPage } from '../pages/DashboardPage'
import { JobsPage } from '../pages/JobsPage'
import { ApplicationsPage } from '../pages/ApplicationsPage'
import { ProfilesPage } from '../pages/ProfilesPage'
import { SettingsPage } from '../pages/SettingsPage'

export type Route = 'dashboard' | 'jobs' | 'applications' | 'profiles' | 'settings'

export function RouterProvider(): JSX.Element {
  const [route, setRoute] = useState<Route>('dashboard')

  const page = {
    dashboard: <DashboardPage />,
    jobs: <JobsPage />,
    applications: <ApplicationsPage />,
    profiles: <ProfilesPage />,
    settings: <SettingsPage />
  }[route]

  return (
    <AppLayout currentRoute={route} onNavigate={setRoute}>
      {page}
    </AppLayout>
  )
}
