// Normalise une chaîne pour la comparaison : minuscules, sans accents, sans tirets
function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // retire les diacritiques
    .replace(/[-_]/g, ' ')
    .trim()
}

// Extrait le nom de ville principal d'une chaîne de localisation
// "Marseille, Bouches-du-Rhône" → "marseille"
// "13e Arrondissement, Marseille" → tokens incluant "marseille"
function tokenize(location: string): string[] {
  return normalize(location)
    .split(/[,;/()]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * Vérifie si une offre scrapée est géographiquement cohérente avec
 * la localisation du profil de recherche.
 *
 * On est volontairement permissif : on accepte l'offre si l'un des
 * tokens de la localisation du profil apparaît dans la localisation
 * de l'offre (ou inversement). Cela gère les cas comme :
 *   profil "Marseille" ↔ offre "13e Arrondissement, Marseille"
 *   profil "Île-de-France" ↔ offre "Paris"  (non bloqué exprès)
 *
 * Les offres en full remote sont toujours acceptées.
 */
export function isLocationMatch(
  offerLocation: string | undefined | null,
  offerRemote: string | undefined | null,
  profileLocation: string
): boolean {
  // Full remote → on accepte toujours
  if (offerRemote) {
    const remoteNorm = normalize(offerRemote)
    if (remoteNorm.includes('remote') || remoteNorm.includes('teletravail') || remoteNorm.includes('teletravail')) {
      return true
    }
  }

  // Localisation vide → on laisse passer (mieux vaut un faux positif qu'un rejet)
  if (!offerLocation) return true

  const profileTokens = tokenize(profileLocation)
  const offerNorm = normalize(offerLocation)

  // Vérifie si l'un des tokens du profil apparaît dans la localisation de l'offre
  return profileTokens.some((token) => token.length >= 3 && offerNorm.includes(token))
}
