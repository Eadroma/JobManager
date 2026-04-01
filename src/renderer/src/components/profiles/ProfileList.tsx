import { PlusIcon } from 'lucide-react'
import type { SearchProfile } from '../../types/profile'
import { ProfileCard } from './ProfileCard'

interface ProfileListProps {
  profiles: SearchProfile[]
  onEdit: (profile: SearchProfile) => void
  onNew: () => void
}

export function ProfileList({ profiles, onEdit, onNew }: ProfileListProps): JSX.Element {
  if (profiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <p className="text-muted-foreground">Aucun profil de recherche.</p>
        <button
          onClick={onNew}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <PlusIcon className="h-4 w-4" />
          Créer mon premier profil
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
      {profiles.map((profile) => (
        <ProfileCard key={profile.id} profile={profile} onEdit={onEdit} />
      ))}
    </div>
  )
}
