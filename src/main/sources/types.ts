export type Source = 'FRANCE_TRAVAIL' | 'WTTJ' | 'LINKEDIN'
export type RemoteType = 'ON_SITE' | 'HYBRID' | 'REMOTE' | 'ANY'
export type ContractType = 'CDI' | 'CDD' | 'FREELANCE' | 'ALTERNANCE' | 'INTERIM'

export interface SearchParams {
  jobTitle: string
  location: string
  radius?: number
  salaryMin?: number
  contractTypes?: ContractType[]
  remote?: RemoteType
  keywords?: string[]
  maxPages?: number
}

export interface RawJobOffer {
  externalId: string
  sourceUrl: string
  title: string
  company: string
  location: string
  remote?: string
  salary?: string
  contractType?: string
  description: string
  postedAt?: Date
}

export interface JobSource {
  readonly name: Source
  scrape(params: SearchParams): Promise<RawJobOffer[]>
}
