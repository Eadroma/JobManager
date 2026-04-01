# JobManager

> Application desktop de suivi de recherche d'emploi — 100% locale, sans backend, sans abonnement.

Agrège automatiquement les offres d'emploi de **France Travail**, **Welcome to the Jungle** et **LinkedIn**, les stocke dans une base SQLite locale, et vous permet de suivre vos candidatures depuis un dashboard unifié.

![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![SQLite](https://img.shields.io/badge/SQLite-Prisma-003B57?logo=sqlite)

## Fonctionnalités

- **Scraping multi-sources** — France Travail (API officielle), WTTJ (BrowserWindow), LinkedIn (API guest)
- **Profils de recherche** — Plusieurs profils avec critères différents, planification automatique (cron)
- **Filtrage géographique** — Normalisation des accents, matching par ville/département
- **Suivi des candidatures** — Statuts (Postulé → Entretien → Offre), notes, rappels
- **Dashboard** — Stats, nouvelles offres non lues, relances en retard
- **Thème clair/sombre** — Synchronisé avec les préférences système
- **100% local** — Aucune donnée ne quitte votre machine

## Installation

### Utiliser l'installeur (recommandé)

Téléchargez la dernière version depuis les [Releases GitHub](../../releases/latest) :
- **Windows** : `JobManager-Setup-x.x.x.exe`

### Développement

```bash
# Prérequis : Node.js 20+, npm

git clone https://github.com/VOTRE_USERNAME/jobmanager.git
cd jobmanager

npm install

# Configurer les credentials France Travail
cp .env.example .env
# Éditez .env avec vos credentials France Travail

npm run dev
```

### Configuration France Travail

1. Créez un compte sur [francetravail.io](https://francetravail.io/data/api/offres-emploi)
2. Créez une application avec le scope `api_offresdemploiv2 o2dsoffre`
3. Renseignez `Client ID` et `Client Secret` dans **Paramètres → France Travail API**

> Les credentials peuvent aussi être définis dans `.env` pour le développement (voir `.env.example`).

### Configuration LinkedIn

Dans l'app : **Recherches → bouton "in"** (ou **Paramètres → LinkedIn**) → une fenêtre de connexion LinkedIn s'ouvre → connectez-vous → la session est sauvegardée localement.

## Build

```bash
# Build + installeur Windows (.exe)
npm run package

# Autres plateformes
npm run package:mac
npm run package:linux
```

L'installeur est généré dans `dist/`.

> **Icônes** : placez `build/icon.ico` (Windows), `build/icon.icns` (macOS), `build/icon.png` (Linux) avant de packager. Voir `build/README.md`.

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Desktop | Electron 31 |
| UI | React 19 + Vite + Tailwind CSS |
| Base de données | SQLite via Prisma |
| Scraping | BrowserWindow Electron (WTTJ) + API HTTP (France Travail, LinkedIn guest) |
| Planification | node-cron |
| Settings | electron-store |

## Licence

MIT
