import { PrismaClient } from '@prisma/client'
import { join } from 'path'

let _prisma: PrismaClient | null = null

export async function initDatabase(userDataPath: string): Promise<void> {
  const isDev = process.env.NODE_ENV !== 'production'

  const dbPath = isDev
    ? join(process.cwd(), 'dev.db')
    : join(userDataPath, 'jobmanager.db')

  process.env.DATABASE_URL = `file:${dbPath}`
  console.log(`[DB] Chemin : ${dbPath}`)

  await ensureSchema()
  console.log('[DB] Schema OK')
}

async function ensureSchema(): Promise<void> {
  const client = getPrisma()

  // Crée les tables si elles n'existent pas — idempotent (IF NOT EXISTS)
  await client.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "SearchProfile" (
      "id"            TEXT NOT NULL PRIMARY KEY,
      "name"          TEXT NOT NULL,
      "jobTitle"      TEXT NOT NULL,
      "location"      TEXT NOT NULL,
      "radius"        INTEGER,
      "salaryMin"     INTEGER,
      "contractTypes" TEXT NOT NULL DEFAULT '[]',
      "remote"        TEXT NOT NULL DEFAULT 'ANY',
      "keywords"      TEXT NOT NULL DEFAULT '[]',
      "sources"       TEXT NOT NULL DEFAULT '[]',
      "isActive"      INTEGER NOT NULL DEFAULT 1,
      "cronSchedule"  TEXT NOT NULL DEFAULT '0 8 * * *',
      "lastRunAt"     DATETIME,
      "createdAt"     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await client.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "ScrapeRun" (
      "id"              TEXT NOT NULL PRIMARY KEY,
      "searchProfileId" TEXT NOT NULL,
      "source"          TEXT NOT NULL,
      "status"          TEXT NOT NULL DEFAULT 'RUNNING',
      "offersFound"     INTEGER NOT NULL DEFAULT 0,
      "offersNew"       INTEGER NOT NULL DEFAULT 0,
      "errorMessage"    TEXT,
      "startedAt"       DATETIME NOT NULL,
      "finishedAt"      DATETIME,
      FOREIGN KEY ("searchProfileId") REFERENCES "SearchProfile"("id") ON DELETE CASCADE
    )
  `)

  await client.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "JobOffer" (
      "id"              TEXT NOT NULL PRIMARY KEY,
      "searchProfileId" TEXT NOT NULL,
      "source"          TEXT NOT NULL,
      "externalId"      TEXT NOT NULL,
      "sourceUrl"       TEXT NOT NULL,
      "title"           TEXT NOT NULL,
      "company"         TEXT NOT NULL,
      "location"        TEXT NOT NULL,
      "remote"          TEXT,
      "salary"          TEXT,
      "salaryMin"       INTEGER,
      "salaryMax"       INTEGER,
      "contractType"    TEXT,
      "description"     TEXT NOT NULL DEFAULT '',
      "postedAt"        DATETIME,
      "scrapedAt"       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "isNew"           INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY ("searchProfileId") REFERENCES "SearchProfile"("id") ON DELETE CASCADE,
      CONSTRAINT "JobOffer_source_externalId_key" UNIQUE ("source", "externalId")
    )
  `)

  await client.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Application" (
      "id"           TEXT NOT NULL PRIMARY KEY,
      "jobOfferId"   TEXT NOT NULL UNIQUE,
      "status"       TEXT NOT NULL DEFAULT 'NEW',
      "appliedAt"    DATETIME,
      "notes"        TEXT,
      "nextAction"   TEXT,
      "nextActionAt" DATETIME,
      "updatedAt"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "createdAt"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY ("jobOfferId") REFERENCES "JobOffer"("id") ON DELETE CASCADE
    )
  `)
}

export function getPrisma(): PrismaClient {
  if (!_prisma) {
    if (!process.env.DATABASE_URL) {
      throw new Error('initDatabase() doit être appelé avant getPrisma()')
    }
    _prisma = new PrismaClient()
  }
  return _prisma
}

export async function disconnectDatabase(): Promise<void> {
  await _prisma?.$disconnect()
  _prisma = null
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_, prop) {
    return getPrisma()[prop as keyof PrismaClient]
  }
})
