import { BrowserWindow, session } from 'electron'
import type { JobSource, SearchParams, RawJobOffer } from './types'
import { randomDelay } from './browser'

const SESSION_PARTITION = 'persist:linkedin'

export class LinkedInSource implements JobSource {
  readonly name = 'LINKEDIN' as const

  async scrape(params: SearchParams): Promise<RawJobOffer[]> {
    const linkedinSession = session.fromPartition(SESSION_PARTITION)

    // Vérifie si l'utilisateur est connecté (cookie li_at présent)
    const cookies = await linkedinSession.cookies.get({ domain: '.linkedin.com', name: 'li_at' })
    if (cookies.length === 0) {
      console.warn('[LinkedIn] Session non trouvée — utilisez "Se connecter à LinkedIn" dans les paramètres')
      return []
    }

    // Récupère tous les cookies LinkedIn pour les passer dans les requêtes HTTP
    const allCookies = await linkedinSession.cookies.get({ domain: '.linkedin.com' })
    const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join('; ')
    const csrfToken = allCookies.find((c) => c.name === 'JSESSIONID')?.value?.replace(/"/g, '') ?? ''

    console.log('[LinkedIn] Session active, démarrage du scraping via API guest')
    const maxPages = params.maxPages ?? 5
    const offers: RawJobOffer[] = []

    for (let start = 0; start < maxPages * 25; start += 25) {
      try {
        const pageOffers = await fetchLinkedInGuest(params, start, cookieHeader, csrfToken)
        console.log(`[LinkedIn] start=${start} : ${pageOffers.length} offre(s)`)
        offers.push(...pageOffers)
        if (pageOffers.length === 0) break
      } catch (err) {
        console.error(`[LinkedIn] start=${start} erreur :`, (err as Error).message)
        break
      }

      if (start + 25 < maxPages * 25) await randomDelay(1500, 2500)
    }

    return offers
  }
}

async function fetchLinkedInGuest(
  params: SearchParams,
  start: number,
  cookieHeader: string,
  csrfToken: string
): Promise<RawJobOffer[]> {
  const query = new URLSearchParams({
    keywords: [params.jobTitle, ...(params.keywords ?? [])].join(' '),
    location: params.location,
    start: String(start),
    sortBy: 'DD',
    f_TPR: 'r2592000' // dernier mois
  })

  // L'API guest LinkedIn retourne des fragments HTML de cards de jobs
  const url = `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?${query}`
  console.log(`[LinkedIn] GET ${url}`)

  const headers: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9',
    Cookie: cookieHeader
  }
  if (csrfToken) headers['csrf-token'] = csrfToken

  const response = await fetch(url, { headers })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const html = await response.text()
  console.log(`[LinkedIn] Réponse ${html.length} chars`)
  return parseLinkedInGuestHtml(html)
}

function parseLinkedInGuestHtml(html: string): RawJobOffer[] {
  const offers: RawJobOffer[] = []

  // L'API guest retourne des <li> avec des cards de jobs
  const liMatches = html.match(/<li>[\s\S]*?<\/li>/g) ?? []
  console.log(`[LinkedIn] ${liMatches.length} <li> trouvés`)

  for (const li of liMatches) {
    // ID depuis data-entity-urn ou l'URL du lien
    const urnMatch = li.match(/data-entity-urn="urn:li:jobPosting:(\d+)"/)
    const linkMatch = li.match(/href="https:\/\/www\.linkedin\.com\/jobs\/view\/(\d+)/)
    const externalId = urnMatch?.[1] ?? linkMatch?.[1] ?? ''

    const title = extractTag(li, 'base-search-card__title') ?? extractTag(li, 'job-search-card__title') ?? ''
    const company =
      extractTag(li, 'base-search-card__subtitle') ?? extractTag(li, 'job-search-card__subtitle') ?? ''
    const location =
      extractTag(li, 'job-search-card__location') ?? extractTag(li, 'base-search-card__metadata') ?? ''

    if (!externalId || !title) continue

    offers.push({
      externalId,
      sourceUrl: `https://www.linkedin.com/jobs/view/${externalId}`,
      title,
      company,
      location,
      remote:
        location.toLowerCase().includes('remote') || location.toLowerCase().includes('télétravail')
          ? 'Télétravail'
          : undefined,
      salary: undefined,
      contractType: undefined,
      description: ''
    })
  }

  return offers
}

/** Extrait le texte d'un élément HTML identifié par une classe CSS partielle */
function extractTag(html: string, className: string): string | undefined {
  const match = html.match(
    new RegExp(`class="[^"]*${className}[^"]*"[^>]*>([\\s\\S]*?)<\\/`, 'i')
  )
  if (!match) return undefined
  return match[1].replace(/<[^>]+>/g, '').trim() || undefined
}

/**
 * Ouvre une fenêtre LinkedIn visible pour que l'utilisateur se connecte.
 * Les cookies sont sauvegardés dans la session persistante.
 * Appelé via IPC depuis l'UI (bouton "Se connecter à LinkedIn").
 */
export function openLinkedInLoginWindow(): void {
  const win = new BrowserWindow({
    width: 500,
    height: 700,
    title: 'Connexion LinkedIn',
    webPreferences: {
      session: session.fromPartition(SESSION_PARTITION),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Désactive l'API WebAuthn/passkey pour éviter la popup Windows Hello
  win.webContents.on('dom-ready', () => {
    win.webContents.executeJavaScript(`
      try {
        Object.defineProperty(navigator, 'credentials', {
          get: () => ({
            get: () => new Promise(() => {}),
            create: () => new Promise(() => {}),
            preventSilentAccess: () => Promise.resolve(),
            store: () => Promise.resolve()
          }),
          configurable: false
        })
      } catch (_) {}
    `).catch(() => {})
  })

  win.loadURL('https://www.linkedin.com/login')

  // Ferme automatiquement quand l'utilisateur arrive sur le feed (= connecté)
  win.webContents.on('did-navigate', (_, url) => {
    if (url.includes('linkedin.com/feed') || url.includes('linkedin.com/in/')) {
      console.log('[LinkedIn] Connexion réussie, session sauvegardée')
      win.close()
    }
  })
}
