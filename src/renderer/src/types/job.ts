import type { Source } from './profile'

export type AppStatus = 'NEW' | 'APPLIED' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'IGNORED'

export interface JobOffer {
  id: string
  searchProfileId: string
  source: Source
  externalId: string
  sourceUrl: string
  title: string
  company: string
  location: string
  remote: string | null
  salary: string | null
  salaryMin: number | null
  salaryMax: number | null
  contractType: string | null
  description: string
  postedAt: string | null
  scrapedAt: string
  isNew: boolean
  application?: Application | null
}

export interface Application {
  id: string
  jobOfferId: string
  status: AppStatus
  appliedAt: string | null
  notes: string | null
  nextAction: string | null
  nextActionAt: string | null
  updatedAt: string
  createdAt: string
}

export interface JobsPage {
  items: JobOffer[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

export interface JobFilters {
  profileId?: string
  source?: Source
  appStatus?: AppStatus
  isNew?: boolean
  search?: string
  location?: string
  page: number
  perPage: number
}

export const APP_STATUS_LABELS: Record<AppStatus, string> = {
  NEW: 'Nouvelle',
  APPLIED: 'Postulé',
  INTERVIEW: 'Entretien',
  OFFER: 'Offre reçue',
  REJECTED: 'Refusé',
  IGNORED: 'Ignoré'
}

export const APP_STATUS_STYLES: Record<AppStatus, string> = {
  NEW: 'bg-blue-100 text-blue-700',
  APPLIED: 'bg-yellow-100 text-yellow-700',
  INTERVIEW: 'bg-purple-100 text-purple-700',
  OFFER: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  IGNORED: 'bg-muted text-muted-foreground'
}

export const SOURCE_COLORS: Record<Source, string> = {
  FRANCE_TRAVAIL: 'bg-blue-100 text-blue-800',
  WTTJ: 'bg-emerald-100 text-emerald-800',
  LINKEDIN: 'bg-sky-100 text-sky-800'
}
