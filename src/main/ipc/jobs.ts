import { ipcMain } from 'electron'
import { prisma } from '../db'

export function registerJobHandlers(): void {
  ipcMain.handle('jobs:list', async (_, filters: {
    profileId?: string
    source?: string
    appStatus?: string
    isNew?: boolean
    search?: string
    location?: string
    page?: number
    perPage?: number
  } = {}) => {
    const { profileId, source, appStatus, isNew, search, location, page = 1, perPage = 20 } = filters

    const where = {
      ...(profileId && { searchProfileId: profileId }),
      ...(source && { source }),
      ...(isNew !== undefined && { isNew }),
      ...(location && { location: { contains: location } }),
      ...(appStatus && { application: { status: appStatus } }),
      ...(appStatus === null && { application: null }),
      ...(search && {
        OR: [
          { title: { contains: search } },
          { company: { contains: search } }
        ]
      })
    }

    const [items, total] = await Promise.all([
      prisma.jobOffer.findMany({
        where,
        include: { application: true },
        orderBy: { scrapedAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage
      }),
      prisma.jobOffer.count({ where })
    ])

    return { items, total, page, perPage, totalPages: Math.ceil(total / perPage) }
  })

  ipcMain.handle('jobs:read', async (_, id: string) => {
    return prisma.jobOffer.update({ where: { id }, data: { isNew: false } })
  })

  ipcMain.handle('jobs:stats', async () => {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const [totalOffers, newThisWeek, bySource] = await Promise.all([
      prisma.jobOffer.count(),
      prisma.jobOffer.count({ where: { scrapedAt: { gte: weekAgo } } }),
      prisma.jobOffer.groupBy({ by: ['source'], _count: true })
    ])

    return { totalOffers, newThisWeek, bySource }
  })
}
