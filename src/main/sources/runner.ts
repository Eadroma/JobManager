import { prisma } from '../db'
import { registry } from './registry'
import { isLocationMatch } from './location'
import { broadcastScrapeProgress } from '../ipc/scraper'
import type { SearchParams, Source, ContractType, RemoteType } from './types'

let isRunning = false

export async function runProfile(profileId: string): Promise<void> {
  if (isRunning) {
    console.log('[Runner] Un run est déjà en cours, skip')
    broadcastScrapeProgress({ profileId, source: '', status: 'error', message: 'Un run est déjà en cours' })
    return
  }

  isRunning = true

  try {
    const profile = await prisma.searchProfile.findUnique({ where: { id: profileId } })
    if (!profile) return

    const sources = JSON.parse(profile.sources) as Source[]
    console.log(`[Runner] Démarrage profil "${profile.name}" — sources : ${sources.join(', ')}`)

    const params: SearchParams = {
      jobTitle: profile.jobTitle,
      location: profile.location,
      radius: profile.radius ?? undefined,
      salaryMin: profile.salaryMin ?? undefined,
      contractTypes: JSON.parse(profile.contractTypes) as ContractType[],
      remote: profile.remote as RemoteType,
      keywords: JSON.parse(profile.keywords) as string[],
      maxPages: 5
    }

    for (const sourceName of sources) {
      const source = registry.get(sourceName)
      if (!source) {
        console.warn(`[Runner] Source inconnue : ${sourceName}`)
        continue
      }

      console.log(`[Runner] ▶ ${sourceName} — démarrage`)
      broadcastScrapeProgress({ profileId, source: sourceName, status: 'started', message: 'Scraping en cours…' })

      const run = await prisma.scrapeRun.create({
        data: { searchProfileId: profileId, source: sourceName, status: 'RUNNING', startedAt: new Date() }
      })

      try {
        const rawOffers = await source.scrape(params)
        console.log(`[Runner] ${sourceName} — ${rawOffers.length} offre(s) brute(s) récupérée(s)`)

        const filteredOffers = rawOffers.filter((offer) =>
          isLocationMatch(offer.location, offer.remote, profile.location)
        )

        const skipped = rawOffers.length - filteredOffers.length
        if (skipped > 0) {
          console.log(`[Runner] ${sourceName} — ${skipped} offre(s) hors zone "${profile.location}" ignorée(s)`)
        }

        let newCount = 0
        for (const offer of filteredOffers) {
          const existing = await prisma.jobOffer.findUnique({
            where: { source_externalId: { source: sourceName, externalId: offer.externalId } }
          })
          if (!existing) {
            await prisma.jobOffer.create({
              data: {
                searchProfileId: profileId,
                source: sourceName,
                externalId: offer.externalId,
                sourceUrl: offer.sourceUrl,
                title: offer.title,
                company: offer.company,
                location: offer.location,
                remote: offer.remote,
                salary: offer.salary,
                contractType: offer.contractType,
                description: offer.description,
                postedAt: offer.postedAt,
                isNew: true
              }
            })
            newCount++
          }
        }

        console.log(`[Runner] ✓ ${sourceName} — ${newCount} nouvelle(s) offre(s) sauvegardée(s) sur ${filteredOffers.length}`)
        broadcastScrapeProgress({
          profileId, source: sourceName, status: 'done',
          message: `${newCount} nouvelle${newCount !== 1 ? 's' : ''} offre${newCount !== 1 ? 's' : ''}`,
          offersFound: filteredOffers.length,
          offersNew: newCount
        })

        await prisma.scrapeRun.update({
          where: { id: run.id },
          data: { status: 'SUCCESS', offersFound: filteredOffers.length, offersNew: newCount, finishedAt: new Date() }
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        console.error(`[Runner] ✗ ${sourceName} — erreur :`, message)
        broadcastScrapeProgress({ profileId, source: sourceName, status: 'error', message })

        await prisma.scrapeRun.update({
          where: { id: run.id },
          data: { status: 'FAILED', errorMessage: message, finishedAt: new Date() }
        })
      }
    }

    console.log(`[Runner] Profil "${profile.name}" terminé`)
    await prisma.searchProfile.update({ where: { id: profileId }, data: { lastRunAt: new Date() } })
  } finally {
    isRunning = false
  }
}
