import cron from 'node-cron'
import { prisma } from './db'
import { runProfile } from './sources/runner'

const activeCrons = new Map<string, cron.ScheduledTask>()

export async function initScheduler(): Promise<void> {
  const profiles = await prisma.searchProfile.findMany({ where: { isActive: true } })
  for (const profile of profiles) {
    scheduleProfile(profile.id, profile.cronSchedule)
  }
  console.log(`[Scheduler] ${profiles.length} profil(s) planifié(s)`)
}

export function scheduleProfile(profileId: string, cronExpression: string): void {
  activeCrons.get(profileId)?.stop()

  if (!cron.validate(cronExpression)) {
    console.error(`[Scheduler] Expression cron invalide pour profil ${profileId}: ${cronExpression}`)
    return
  }

  const task = cron.schedule(cronExpression, async () => {
    console.log(`[Scheduler] Déclenchement profil ${profileId}`)
    await runProfile(profileId)
  })

  activeCrons.set(profileId, task)
}

export function unscheduleProfile(profileId: string): void {
  activeCrons.get(profileId)?.stop()
  activeCrons.delete(profileId)
}
