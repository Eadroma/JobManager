# JobManager — Spécifications du projet

## 1. Vue d'ensemble

**Objectif :** Application desktop permettant de centraliser et monitorer une recherche d'emploi active.
Le système récupère automatiquement les offres depuis plusieurs plateformes selon des paramètres configurés, stocke tout localement, et permet un suivi précis de chaque candidature.

**Approche :** Application **Electron** — tout est local, pas de serveur, pas de base externe, pas de frais d'hébergement.

**Sources supportées :**
| Source | Méthode | Fiabilité |
|---|---|---|
| France Travail (Pôle Emploi) | API officielle REST (Node.js) | Très stable |
| WelcomeToTheJungle | BrowserWindow Electron (headless) | Stable |
| Indeed | BrowserWindow Electron (headless) | Stable (vrai Chromium) |
| LinkedIn Jobs | BrowserWindow Electron (session utilisateur) | Stable |

---

## 2. Pourquoi Electron

| Critère | Web + Extension | Electron |
|---|---|---|
| Anti-bot scraping | Vrai Chromium ✓ | Vrai Chromium ✓ |
| Infrastructure | Vercel + Supabase + Extension | **Rien — tout local** |
| Base de données | PostgreSQL distant | **SQLite local (fichier .db)** |
| Déploiement | Vercel CI/CD + Web Store | **electron-builder (.exe/.dmg/.deb)** |
| Coût | Potentiellement payant | **Gratuit** |
| Accès multi-device | Oui | Non (local — acceptable pour outil perso) |
| Complexité | Élevée (2 codebases) | **Faible (1 codebase)** |

Le scraping dans Electron se fait via des `BrowserWindow` masquées (`show: false`). C'est du vrai Chromium : cookies de session réels, même empreinte qu'un vrai navigateur, bypass naturel de tous les anti-bots.

---

## 3. Stack technique

| Couche | Technologie | Raison |
|---|---|---|
| Shell desktop | Electron 30+ | Chromium embarqué, Node.js, multi-OS |
| Langage | TypeScript | Typage strict |
| UI (renderer) | React 18 + Vite | Rapide, pas besoin de SSR |
| Styles | Tailwind CSS + shadcn/ui | Composants accessibles |
| Data fetching | TanStack Query | Cache, mutations, polling |
| Base de données | SQLite + Prisma | Local, zéro config, migrations |
| Scraping | Electron BrowserWindow | Chromium natif, sessions réelles |
| Scheduler | node-cron | Crons dans le main process |
| IPC | Electron ipcMain / ipcRenderer | Communication main ↔ renderer |
| Packaging | electron-builder | .exe (Windows), .dmg (Mac), .deb (Linux) |

---

## 4. Architecture Electron

```
┌─────────────────────────────────────────────────────────┐
│                    Main Process (Node.js)                 │
│                                                           │
│  ┌──────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │  node-cron   │  │  Scraper    │  │  France Travail  │ │
│  │  Scheduler   │→ │  Orchestr.  │→ │  API (fetch)     │ │
│  └──────────────┘  └──────┬──────┘  └─────────────────┘ │
│                            │                              │
│                    ┌───────▼────────┐                    │
│                    │  BrowserWindow │  (hidden, scraping) │
│                    │  WTTJ / Indeed │                     │
│                    │  LinkedIn      │                     │
│                    └───────┬────────┘                    │
│                            │                              │
│                    ┌───────▼────────┐                    │
│                    │  Prisma/SQLite │                     │
│                    └───────┬────────┘                    │
│                            │ IPC                          │
└────────────────────────────┼────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────┐
│                  Renderer Process (React)                  │
│                                                           │
│   Dashboard / Offres / Candidatures / Profils             │
└─────────────────────────────────────────────────────────┘
```

**Communication Main ↔ Renderer via IPC :**
- Le renderer appelle des handlers exposés via `contextBridge` (pas d'accès direct Node.js)
- Exemple : `window.api.getJobs(filters)`, `window.api.runScrape(profileId)`

---

## 5. Structure du projet

```
jobmanager/
├── electron/                    — Main process
│   ├── main.ts                  — point d'entrée Electron
│   ├── preload.ts               — contextBridge (API exposée au renderer)
│   ├── ipc/                     — handlers IPC
│   │   ├── jobs.ts
│   │   ├── profiles.ts
│   │   ├── applications.ts
│   │   └── scraper.ts
│   ├── sources/                 — adapters sources
│   │   ├── types.ts             — interface JobSource
│   │   ├── france-travail.ts    — API REST
│   │   ├── wttj.ts              — BrowserWindow scraper
│   │   ├── indeed.ts            — BrowserWindow scraper
│   │   └── linkedin.ts          — BrowserWindow scraper
│   ├── scheduler.ts             — node-cron par profil
│   └── db.ts                    — client Prisma singleton
├── src/                         — Renderer process (React + Vite)
│   ├── main.tsx
│   ├── App.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Jobs.tsx
│   │   ├── Applications.tsx
│   │   └── Profiles.tsx
│   ├── components/
│   └── hooks/                   — TanStack Query hooks
├── prisma/
│   └── schema.prisma
├── electron-builder.json
├── vite.config.ts
└── SPECS.md
```

---

## 6. Modèle de données (Prisma Schema SQLite)

### `SearchProfile`
```
id            String     @id @default(cuid())
name          String
jobTitle      String
location      String
radius        Int?       (km)
salaryMin     Int?       (€ brut annuel)
contractTypes String     (JSON array sérialisé)
remote        String     (ON_SITE | HYBRID | REMOTE | ANY)
keywords      String     (JSON array sérialisé)
sources       String     (JSON array : FRANCE_TRAVAIL | WTTJ | INDEED | LINKEDIN)
isActive      Boolean    @default(true)
cronSchedule  String     @default("0 8 * * *")
lastRunAt     DateTime?
createdAt     DateTime   @default(now())
```

> Note : SQLite ne supporte pas les types tableau natifs. Les tableaux sont stockés en JSON et parsés à la lecture.

### `ScrapeRun`
```
id              String   @id @default(cuid())
searchProfileId String
source          String
status          String   (SUCCESS | PARTIAL | FAILED)
offersFound     Int      @default(0)
offersNew       Int      @default(0)
errorMessage    String?
startedAt       DateTime
finishedAt      DateTime?
```

### `JobOffer`
```
id              String    @id @default(cuid())
searchProfileId String
source          String    (FRANCE_TRAVAIL | WTTJ | INDEED | LINKEDIN)
externalId      String
sourceUrl       String
title           String
company         String
location        String
remote          String?
salary          String?
salaryMin       Int?
salaryMax       Int?
contractType    String?
description     String
postedAt        DateTime?
scrapedAt       DateTime  @default(now())
isNew           Boolean   @default(true)

@@unique([source, externalId])
```

### `Application`
```
id           String    @id @default(cuid())
jobOfferId   String
status       String    (NEW | APPLIED | INTERVIEW | OFFER | REJECTED | IGNORED)
appliedAt    DateTime?
notes        String?
nextAction   String?
nextActionAt DateTime?
updatedAt    DateTime  @updatedAt
createdAt    DateTime  @default(now())
```

---

## 7. Scraping via BrowserWindow

```typescript
// electron/sources/wttj.ts (exemple)
import { BrowserWindow } from 'electron'

export async function scrapeWTTJ(params: SearchParams): Promise<RawJobOffer[]> {
  const url = buildWTTJUrl(params)
  const win = new BrowserWindow({
    show: false,
    webPreferences: { javascript: true }
  })

  await win.loadURL(url)
  await win.webContents.executeJavaScript('/* attendre chargement */')

  const offers = await win.webContents.executeJavaScript(`
    Array.from(document.querySelectorAll('[data-testid="job-card"]')).map(card => ({
      title: card.querySelector('h2')?.textContent,
      company: card.querySelector('[data-testid="company-name"]')?.textContent,
      // ...
    }))
  `)

  win.close()
  return offers
}
```

**Points clés :**
- `show: false` → window invisible pour l'utilisateur
- Partage la même session Chromium que le navigateur Electron → LinkedIn/Indeed reconnaissent l'utilisateur si connecté
- Délai entre requêtes : 1–3s aléatoire
- Timeout par page : 15s max, sinon skip + log erreur

---

## 8. Scheduler

```typescript
// electron/scheduler.ts
import cron from 'node-cron'
import { prisma } from './db'
import { runProfile } from './sources/runner'

const activeCrons = new Map<string, cron.ScheduledTask>()

export async function initScheduler() {
  const profiles = await prisma.searchProfile.findMany({ where: { isActive: true } })
  for (const profile of profiles) {
    scheduleProfile(profile)
  }
}

export function scheduleProfile(profile: SearchProfile) {
  activeCrons.get(profile.id)?.stop()
  const task = cron.schedule(profile.cronSchedule, () => runProfile(profile.id))
  activeCrons.set(profile.id, task)
}
```

Le scheduler s'initialise dans `main.ts` au démarrage de l'app.

---

## 9. Interface IPC (preload → renderer)

```typescript
// electron/preload.ts
contextBridge.exposeInMainWorld('api', {
  // Profils
  getProfiles: () => ipcRenderer.invoke('profiles:list'),
  createProfile: (data) => ipcRenderer.invoke('profiles:create', data),
  updateProfile: (id, data) => ipcRenderer.invoke('profiles:update', id, data),
  deleteProfile: (id) => ipcRenderer.invoke('profiles:delete', id),
  runProfile: (id) => ipcRenderer.invoke('profiles:run', id),

  // Offres
  getJobs: (filters) => ipcRenderer.invoke('jobs:list', filters),
  markJobRead: (id) => ipcRenderer.invoke('jobs:read', id),

  // Candidatures
  getApplications: (filters) => ipcRenderer.invoke('applications:list', filters),
  upsertApplication: (data) => ipcRenderer.invoke('applications:upsert', data),

  // Events scraping (renderer écoute la progression)
  onScrapeProgress: (cb) => ipcRenderer.on('scrape:progress', cb),
})
```

---

## 10. Fonctionnalités UI

### Dashboard principal
- Compteurs : offres scrapées (semaine), candidatures envoyées, taux de réponse, rappels en attente
- Dernières offres nouvelles (5)
- Statut des sources (dernier run, nb offres, succès/erreur)
- Indicateur scraping en cours (spinner + source active)

### Tableau des offres
- Colonnes : Badge Nouveau, Titre, Entreprise, Lieu/Remote, Salaire, Contrat, Source (logo), Date, Statut candidature
- Filtres : profil, source, statut, contrat, remote, date, salaire renseigné
- Tri multi-colonnes, pagination (20/page)
- Clic → panneau latéral avec description complète + bouton "Postuler" (ouvre URL dans navigateur système)

### Suivi candidatures
- Vue liste par statut + changement inline
- Notes libres et prochaine action avec date
- Vue Kanban (v2)

### Profils de recherche
- Formulaire complet (titre, lieu, rayon, salaire, contrat, remote, mots-clés)
- Sélection des sources avec indication fiabilité
- Configuration fréquence (sélecteur simple ou cron expression)
- Historique des runs avec détail par source

---

## 11. Phases de développement

### Phase 1 — Fondations Electron
- [ ] Scaffold Electron + React + Vite + TypeScript (electron-vite)
- [ ] Setup Prisma + SQLite (db locale dans `userData`)
- [ ] Layout React (sidebar, navigation)
- [ ] Bridge IPC de base

### Phase 2 — Profils de recherche
- [ ] CRUD SearchProfile (UI + IPC handlers)
- [ ] Formulaire complet avec validation (react-hook-form + zod)

### Phase 3 — Sources de données
- [ ] Interface `JobSource` + runner
- [ ] France Travail API (fetch Node.js, OAuth2)
- [ ] WelcomeToTheJungle (BrowserWindow)
- [ ] Indeed (BrowserWindow)
- [ ] LinkedIn (BrowserWindow)
- [ ] Déduplication + ScrapeRun

### Phase 4 — Scheduler
- [ ] node-cron par profil (init au démarrage)
- [ ] Déclenchement manuel depuis l'UI
- [ ] Événements IPC de progression vers le renderer

### Phase 5 — Dashboard offres
- [ ] Tableau offres avec filtres/tri/pagination
- [ ] Panneau détail offre + marquage "lu"

### Phase 6 — Suivi candidatures
- [ ] CRUD Application + changement statut
- [ ] Notes et actions à faire
- [ ] Stats dashboard

### Phase 7 — Polish & distribution
- [ ] Vue Kanban candidatures
- [ ] Export CSV
- [ ] Notifications système (`Notification` API / `node-notifier`)
- [ ] Tests (Vitest + Playwright E2E Electron)
- [ ] electron-builder : packaging .exe (Windows), .dmg (Mac), .deb (Linux)
- [ ] Auto-updater (electron-updater + GitHub Releases)

---

## 12. Variables d'environnement / Configuration

Pas de `.env` côté production. La configuration sensible est stockée dans `electron-store` (chiffré dans `userData`) :

```typescript
// Stocké via electron-store
{
  franceTravailClientId: string,
  franceTravailClientSecret: string,
  // Pas d'autres secrets — pas de backend distant
}
```

Pour le développement local uniquement :
```env
# .env.development
FRANCE_TRAVAIL_CLIENT_ID=...
FRANCE_TRAVAIL_CLIENT_SECRET=...
```

---

## 13. Considérations scraping

| Source | Risque ban | Notes |
|---|---|---|
| France Travail | Aucun (API officielle) | Quota 3 req/s, 500/jour |
| WTTJ | Faible | Délai 1-2s, pas d'auth requise |
| Indeed | Modéré | Délai aléatoire 1-3s, mieux si connecté |
| LinkedIn | Faible avec session | L'utilisateur doit être connecté à LinkedIn dans l'app |

**Règle :** minimum 30 min entre deux runs d'un même profil sur une même source.
**Timeout par page :** 15s, puis skip avec log.
**Pagination max :** configurable par profil (défaut : 5 pages).
