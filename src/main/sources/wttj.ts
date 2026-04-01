import type { JobSource, SearchParams, RawJobOffer } from './types'
import { randomDelay } from './browser'
import { BrowserWindow } from 'electron'

export class WTTJSource implements JobSource {
  readonly name = 'WTTJ' as const

  async scrape(params: SearchParams): Promise<RawJobOffer[]> {
    const maxPages = params.maxPages ?? 5
    const offers: RawJobOffer[] = []

    for (let page = 1; page <= maxPages; page++) {
      const url = buildUrl(params, page)
      console.log(`[WTTJ] Page ${page} : ${url}`)

      try {
        const pageOffers = await scrapePage(url)
        console.log(`[WTTJ] Page ${page} : ${pageOffers.length} offre(s)`)
        offers.push(...pageOffers)
        if (pageOffers.length === 0) break
      } catch (err) {
        console.error(`[WTTJ] Page ${page} erreur :`, (err as Error).message)
        break
      }

      if (page < maxPages) await randomDelay(1500, 3000)
    }

    return offers
  }
}

function buildUrl(params: SearchParams, page: number): string {
  const query = new URLSearchParams()
  query.set('query', [params.jobTitle, ...(params.keywords ?? [])].join(' '))
  query.set('aroundQuery', params.location)
  if (params.radius) query.set('aroundRadius', String(params.radius))
  if (page > 1) query.set('page', String(page))
  return `https://www.welcometothejungle.com/fr/jobs?${query}`
}

async function scrapePage(url: string): Promise<RawJobOffer[]> {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      javascript: true,
      images: false,
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  try {
    // Attendre le chargement complet de la page
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Timeout chargement page')), 20_000)
      win.webContents.once('did-finish-load', () => {
        clearTimeout(timeout)
        resolve()
      })
      win.loadURL(url, {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
      }).catch(reject)
    })

    // Attendre le rendu React (WTTJ est une SPA)
    await new Promise((r) => setTimeout(r, 3000))

    // Extraction : WTTJ utilise des URLs /companies/{company}/jobs/{slug}
    const offers = await win.webContents.executeJavaScript(`
      (() => {
        // Sélectionne les liens d'offres WTTJ : /companies/xxx/jobs/yyy
        const jobLinks = Array.from(document.querySelectorAll('a[href*="/companies/"][href*="/jobs/"]'))
          .filter(a => {
            const href = a.getAttribute('href') ?? ''
            return /\\/companies\\/[^\\/]+\\/jobs\\/[^\\/\\?#]+/.test(href)
          })

        // Déduplique par href
        const seen = new Set()
        const unique = jobLinks.filter(a => {
          const href = a.getAttribute('href') ?? ''
          if (seen.has(href)) return false
          seen.add(href)
          return true
        })

        return unique.map(link => {
          const href = link.getAttribute('href') ?? ''
          // externalId = "{company-slug}_{job-slug}" pour garantir l'unicité
          const parts = href.split('/').filter(Boolean)
          const companySlug = parts[parts.indexOf('companies') + 1] ?? ''
          const jobSlug = parts[parts.indexOf('jobs') + 1]?.split('?')[0] ?? ''
          const externalId = companySlug + '__' + jobSlug

          // Remonte vers le container de la card pour extraire les métadonnées
          const card = link.closest('li, article, [class*="card"], [class*="Card"]') ?? link.parentElement
          const allTexts = card
            ? Array.from(card.querySelectorAll('h2, h3, h4, span, p'))
                .map(el => el.textContent?.trim())
                .filter(t => t && t.length > 1 && t.length < 120)
            : []

          const title = link.querySelector('h2, h3, h4, span')?.textContent?.trim()
            || link.textContent?.trim()
            || allTexts[0] || ''

          // Extrait la ville depuis le slug URL (source la plus fiable sur WTTJ)
          // Format : "{titre-job}_{ville}" ou "{titre-job}_{ville}_{code-entreprise}_{hash}"
          // ex : "developpeur-front-end_marseille" → "marseille"
          // ex : "senior-frontend-developer_paris_OODRI_q3OMYeJ" → "paris"
          const slugParts = jobSlug.split('_')
          const cityFromSlug = slugParts.length >= 2 ? slugParts[1].replace(/-/g, ' ') : ''

          return {
            externalId,
            sourceUrl: 'https://www.welcometothejungle.com' + href.split('?')[0],
            title,
            company: companySlug.replace(/-/g, ' '),
            location: cityFromSlug,
            contractType: allTexts.find(t => t && ['CDI','CDD','Freelance','Alternance','Stage','Interim'].some(c => t.includes(c))) || undefined,
            salary: allTexts.find(t => t && (t.includes('€') || t.includes('K€') || t.includes('k€'))) || undefined,
            description: '',
            remote: allTexts.some(t => t && t.toLowerCase().includes('remote')) ? 'Remote' : undefined
          }
        }).filter(o => o.externalId && o.title)
      })()
    `)

    return offers as RawJobOffer[]
  } finally {
    win.destroy()
  }
}
