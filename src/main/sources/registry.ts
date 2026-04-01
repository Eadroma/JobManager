import type { JobSource, Source } from './types'
import { FranceTravailSource } from './france-travail'
import { WTTJSource } from './wttj'
import { LinkedInSource } from './linkedin'

export const registry = new Map<Source, JobSource>([
  ['FRANCE_TRAVAIL', new FranceTravailSource()],
  ['WTTJ', new WTTJSource()],
  ['LINKEDIN', new LinkedInSource()]
])
