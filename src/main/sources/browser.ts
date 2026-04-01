import { BrowserWindow } from 'electron'

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'

/**
 * Ouvre une BrowserWindow cachée, charge l'URL, attend que le contenu soit
 * rendu (polling sur un sélecteur CSS cible), exécute du JS et retourne le résultat.
 *
 * @param url          URL à charger
 * @param waitSelector Sélecteur CSS à attendre avant d'exécuter le script
 * @param script       JS à exécuter dans le contexte de la page
 * @param timeoutMs    Délai max d'attente du sélecteur (défaut 15s)
 */
export async function scrapeWithBrowser<T>(
  url: string,
  waitSelector: string,
  script: string,
  timeoutMs = 15_000
): Promise<T> {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      javascript: true,
      images: false,        // pas d'images → plus rapide
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  try {
    await win.loadURL(url, { userAgent: USER_AGENT })

    // Attente du sélecteur cible avec timeout
    await waitForSelector(win, waitSelector, timeoutMs)

    const result = await win.webContents.executeJavaScript(script)
    return result as T
  } catch (err) {
    // Log le titre et un extrait du HTML pour aider au debug
    try {
      const title = win.webContents.getTitle()
      const snippet = await win.webContents.executeJavaScript(
        'document.body?.innerText?.slice(0, 300) ?? ""'
      )
      console.error(`[Browser] Erreur sur ${url}`)
      console.error(`[Browser] Titre de page : "${title}"`)
      console.error(`[Browser] Contenu (300 chars) : ${snippet}`)
    } catch { /* ignore */ }
    throw err
  } finally {
    win.destroy()
  }
}

/**
 * Attend qu'un sélecteur CSS soit présent dans le DOM via polling.
 * Lève une erreur si le timeout est dépassé.
 */
async function waitForSelector(win: BrowserWindow, selector: string, timeoutMs: number): Promise<void> {
  const interval = 500
  const maxAttempts = Math.ceil(timeoutMs / interval)

  for (let i = 0; i < maxAttempts; i++) {
    const found = await win.webContents.executeJavaScript(
      `!!document.querySelector(${JSON.stringify(selector)})`
    )
    if (found) return
    await sleep(interval)
  }

  throw new Error(`Sélecteur "${selector}" introuvable après ${timeoutMs}ms`)
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function randomDelay(min: number, max: number): Promise<void> {
  return sleep(Math.floor(Math.random() * (max - min + 1)) + min)
}
