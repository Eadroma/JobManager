export type Source = 'FRANCE_TRAVAIL' | 'WTTJ' | 'LINKEDIN'
export type RemoteType = 'ON_SITE' | 'HYBRID' | 'REMOTE' | 'ANY'
export type ContractType = 'CDI' | 'CDD' | 'FREELANCE' | 'ALTERNANCE' | 'INTERIM'

export interface SearchProfile {
  id: string
  name: string
  jobTitle: string
  location: string
  radius: number | null
  salaryMin: number | null
  contractTypes: string // JSON
  remote: RemoteType
  keywords: string // JSON
  sources: string // JSON
  isActive: boolean
  cronSchedule: string
  lastRunAt: string | null
  createdAt: string
}

export interface ProfileFormValues {
  name: string
  jobTitle: string
  location: string
  radius: number | null
  salaryMin: number | null
  contractTypes: ContractType[]
  remote: RemoteType
  keywords: string[]
  sources: Source[]
  cronSchedule: string
}

export const SOURCE_LABELS: Record<Source, string> = {
  FRANCE_TRAVAIL: 'France Travail',
  WTTJ: 'Welcome to the Jungle',
  LINKEDIN: 'LinkedIn'
}

export const SOURCE_RELIABILITY: Record<Source, 'stable' | 'moderate' | 'fragile'> = {
  FRANCE_TRAVAIL: 'stable',
  WTTJ: 'stable',
  LINKEDIN: 'moderate'
}

export const CONTRACT_LABELS: Record<ContractType, string> = {
  CDI: 'CDI',
  CDD: 'CDD',
  FREELANCE: 'Freelance',
  ALTERNANCE: 'Alternance',
  INTERIM: 'Intérim'
}

export const REMOTE_LABELS: Record<RemoteType, string> = {
  ON_SITE: 'Sur site',
  HYBRID: 'Hybride',
  REMOTE: 'Full remote',
  ANY: 'Indifférent'
}

export const CRON_PRESETS = [
  { label: 'Toutes les heures', value: '0 * * * *' },
  { label: 'Matin (8h)', value: '0 8 * * *' },
  { label: 'Matin et soir (8h et 18h)', value: '0 8,18 * * *' },
  { label: 'Une fois par jour (12h)', value: '0 12 * * *' },
  { label: 'Personnalisé', value: 'custom' }
]
