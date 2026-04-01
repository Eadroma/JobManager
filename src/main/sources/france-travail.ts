import type { JobSource, SearchParams, RawJobOffer } from './types'

interface FTToken {
  access_token: string
  expiresAt: number
}

let tokenCache: FTToken | null = null

async function getToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.access_token
  }

  const clientId = process.env.FRANCE_TRAVAIL_CLIENT_ID
  const clientSecret = process.env.FRANCE_TRAVAIL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error('Credentials France Travail manquants (FRANCE_TRAVAIL_CLIENT_ID / FRANCE_TRAVAIL_CLIENT_SECRET)')
  }

  const res = await fetch('https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'api_offresdemploiv2 o2dsoffre'
    })
  })

  if (!res.ok) throw new Error(`France Travail auth failed: ${res.status}`)

  const data = await res.json()
  tokenCache = {
    access_token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000
  }

  return tokenCache.access_token
}

// Cache du code commune pour éviter des appels répétés au référentiel
const communeCodeCache = new Map<string, string | null>()

/**
 * Résout le code INSEE d'une commune depuis son nom, via le référentiel France Travail.
 * Retourne null si la commune n'est pas trouvée (l'API filtrera globalement).
 */
async function resolveCommuneCode(cityName: string, token: string): Promise<string | null> {
  const key = cityName.toLowerCase().trim()
  if (communeCodeCache.has(key)) return communeCodeCache.get(key)!

  try {
    // Table rapide pour les grandes villes françaises (évite un appel réseau)
    const FAST_LOOKUP: Record<string, string> = {
      marseille: '13055', paris: '75056', lyon: '69123', toulouse: '31555',
      nice: '06088', nantes: '44109', strasbourg: '67482', montpellier: '34172',
      bordeaux: '33063', lille: '59350', rennes: '35238', reims: '51454',
      toulon: '83137', grenoble: '38185', dijon: '21231', angers: '49007',
      nimes: '30189', 'aix-en-provence': '13001', 'aix en provence': '13001',
      'le mans': '72181', 'clermont-ferrand': '63113', brest: '29019',
      tours: '37261', amiens: '80021', limoges: '87085', perpignan: '66136',
      metz: '57463', nancy: '54395', rouen: '76540', caen: '14118',
      avignon: '84007', cannes: '06029', pau: '64445', 'la rochelle': '17300',
      poitiers: '86194', saint_etienne: '42218', 'saint-etienne': '42218',
      mulhouse: '68224', besancon: '25056', orleans: '45234'
    }

    const normalized = key
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-_]/g, ' ')

    if (FAST_LOOKUP[normalized]) {
      communeCodeCache.set(key, FAST_LOOKUP[normalized])
      return FAST_LOOKUP[normalized]
    }

    // Sinon, interroge le référentiel France Travail
    const res = await fetch(
      `https://api.francetravail.io/partenaire/offresdemploi/v2/referentiel/communes`,
      { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } }
    )
    if (!res.ok) {
      communeCodeCache.set(key, null)
      return null
    }

    const communes: Array<{ code: string; libelle: string }> = await res.json()
    const match = communes.find(
      (c) =>
        c.libelle
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[-_]/g, ' ')
          .startsWith(normalized)
    )
    const code = match?.code ?? null
    communeCodeCache.set(key, code)
    return code
  } catch {
    communeCodeCache.set(key, null)
    return null
  }
}

export class FranceTravailSource implements JobSource {
  readonly name = 'FRANCE_TRAVAIL' as const

  async scrape(params: SearchParams): Promise<RawJobOffer[]> {
    const token = await getToken()

    const query = new URLSearchParams({
      motsCles: [params.jobTitle, ...(params.keywords ?? [])].join(' '),
      range: '0-149'
    })

    // L'API France Travail filtre par département (2 chiffres), pas par nom de ville.
    // On résout d'abord le code INSEE de la commune pour en extraire le département.
    const communeCode = await resolveCommuneCode(params.location, token)
    if (communeCode) {
      // Code département : 2 premiers chiffres (ou 3 pour DOM : 971-976)
      const deptCode = communeCode.length === 5 && parseInt(communeCode) >= 97000
        ? communeCode.substring(0, 3)
        : communeCode.substring(0, 2)
      console.log(`[FranceTravail] Département résolu : ${params.location} → ${deptCode}`)
      query.set('departement', deptCode)
    } else {
      console.warn(`[FranceTravail] Département introuvable pour "${params.location}", filtre post-scrape uniquement`)
    }

    if (params.salaryMin) {
      query.set('salaireMin', String(params.salaryMin))
    }

    const res = await fetch(`https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search?${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    })

    if (!res.ok) throw new Error(`France Travail API error: ${res.status}`)

    const data = await res.json()
    const offres = data.resultats ?? []

    return offres.map((o: Record<string, unknown>) => ({
      externalId: String(o.id),
      sourceUrl: String(o.origineOffre?.urlOrigine ?? `https://candidat.francetravail.fr/offres/recherche/detail/${o.id}`),
      title: String(o.intitule ?? ''),
      company: String((o.entreprise as Record<string, unknown>)?.nom ?? 'Non renseigné'),
      location: String((o.lieuTravail as Record<string, unknown>)?.libelle ?? params.location),
      remote: o.typeContratLibelle ? undefined : undefined,
      salary: (o.salaire as Record<string, unknown>)?.libelle ? String((o.salaire as Record<string, unknown>).libelle) : undefined,
      contractType: String(o.typeContrat ?? ''),
      description: String(o.description ?? ''),
      postedAt: o.dateCreation ? new Date(String(o.dateCreation)) : undefined
    }))
  }
}
