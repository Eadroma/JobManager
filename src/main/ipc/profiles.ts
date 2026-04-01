import { ipcMain } from 'electron'
import { prisma } from '../db'
import { runProfile } from '../sources/runner'
import { scheduleProfile, unscheduleProfile } from '../scheduler'

export function registerProfileHandlers(): void {
  ipcMain.handle('profiles:list', async () => {
    return prisma.searchProfile.findMany({ orderBy: { createdAt: 'desc' } })
  })

  ipcMain.handle('profiles:create', async (_, data) => {
    const profile = await prisma.searchProfile.create({
      data: {
        ...data,
        contractTypes: JSON.stringify(data.contractTypes ?? []),
        keywords: JSON.stringify(data.keywords ?? []),
        sources: JSON.stringify(data.sources ?? [])
      }
    })
    if (profile.isActive) scheduleProfile(profile.id, profile.cronSchedule)
    return profile
  })

  ipcMain.handle('profiles:update', async (_, id: string, data) => {
    const profile = await prisma.searchProfile.update({
      where: { id },
      data: {
        ...data,
        ...(data.contractTypes && { contractTypes: JSON.stringify(data.contractTypes) }),
        ...(data.keywords && { keywords: JSON.stringify(data.keywords) }),
        ...(data.sources && { sources: JSON.stringify(data.sources) })
      }
    })
    if (profile.isActive) {
      scheduleProfile(profile.id, profile.cronSchedule)
    } else {
      unscheduleProfile(profile.id)
    }
    return profile
  })

  ipcMain.handle('profiles:delete', async (_, id: string) => {
    unscheduleProfile(id)
    await prisma.searchProfile.delete({ where: { id } })
    return { success: true }
  })

  ipcMain.handle('profiles:run', async (_, id: string) => {
    runProfile(id).catch(console.error) // fire-and-forget, progress via events
    return { started: true }
  })

  ipcMain.handle('profiles:runs', async (_, id: string) => {
    return prisma.scrapeRun.findMany({
      where: { searchProfileId: id },
      orderBy: { startedAt: 'desc' },
      take: 20
    })
  })
}
