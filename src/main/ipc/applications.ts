import { ipcMain } from 'electron'
import { prisma } from '../db'

export function registerApplicationHandlers(): void {
  ipcMain.handle('applications:list', async (_, filters: {
    status?: string
    overdueOnly?: boolean
    page?: number
    perPage?: number
  } = {}) => {
    const { status, overdueOnly, page = 1, perPage = 20 } = filters
    const where = {
      ...(status && { status }),
      ...(overdueOnly && {
        nextActionAt: { lte: new Date() },
        status: { not: 'IGNORED' }
      })
    }

    const [items, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: { jobOffer: true },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage
      }),
      prisma.application.count({ where })
    ])

    return { items, total, page, perPage, totalPages: Math.ceil(total / perPage) }
  })

  ipcMain.handle('applications:upsert', async (_, data: {
    jobOfferId: string
    status: string
    appliedAt?: string
    notes?: string
    nextAction?: string
    nextActionAt?: string
  }) => {
    return prisma.application.upsert({
      where: { jobOfferId: data.jobOfferId },
      create: {
        ...data,
        appliedAt: data.appliedAt ? new Date(data.appliedAt) : undefined,
        nextActionAt: data.nextActionAt ? new Date(data.nextActionAt) : undefined
      },
      update: {
        ...data,
        appliedAt: data.appliedAt ? new Date(data.appliedAt) : undefined,
        nextActionAt: data.nextActionAt ? new Date(data.nextActionAt) : undefined
      }
    })
  })

  ipcMain.handle('applications:stats', async () => {
    const [byStatus, withReminder] = await Promise.all([
      prisma.application.groupBy({ by: ['status'], _count: true }),
      prisma.application.count({
        where: { nextActionAt: { lte: new Date() }, status: { not: 'IGNORED' } }
      })
    ])

    return { byStatus, withReminder }
  })
}
