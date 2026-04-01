import { useState } from 'react'
import { PlusIcon } from 'lucide-react'
import { useProfiles } from '../hooks/useProfiles'
import { ProfileList } from '../components/profiles/ProfileList'
import { ProfileForm } from '../components/profiles/ProfileForm'
import type { SearchProfile } from '../types/profile'

export function ProfilesPage(): JSX.Element {
  const { data: profiles = [], isLoading } = useProfiles()
  const [editingProfile, setEditingProfile] = useState<SearchProfile | null>(null)
  const [isCreating, setIsCreating] = useState(false)

  if (isLoading) {
    return <PageSkeleton />
  }

  return (
    // overflow-y-auto pour que cette page scrolle dans le layout
    <div className="h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Profils de recherche</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
          Nouveau profil
        </button>
      </div>

      <ProfileList
        profiles={profiles}
        onEdit={setEditingProfile}
        onNew={() => setIsCreating(true)}
      />

      {isCreating && (
        <ProfileForm onClose={() => setIsCreating(false)} />
      )}

      {editingProfile && (
        <ProfileForm
          profile={editingProfile}
          onClose={() => setEditingProfile(null)}
        />
      )}
    </div>
  )
}

function PageSkeleton(): JSX.Element {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 bg-muted rounded animate-pulse" />
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  )
}
