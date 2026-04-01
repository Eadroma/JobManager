import { useState, useEffect } from 'react'
import { CheckIcon, EyeIcon, EyeOffIcon, LogOutIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { useSettings, useUpdateSettings, useLinkedInStatus, useLinkedInLogout } from '../hooks/useSettings'
import { cn } from '../lib/utils'

export function SettingsPage(): JSX.Element {
  const { data: settings } = useSettings()
  const update = useUpdateSettings()
  const { data: li } = useLinkedInStatus()
  const logout = useLinkedInLogout()

  // France Travail
  const [ftId, setFtId] = useState('')
  const [ftSecret, setFtSecret] = useState('')
  const [showSecret, setShowSecret] = useState(false)
  const [ftSaved, setFtSaved] = useState(false)

  // Scraping
  const [maxPages, setMaxPages] = useState(5)
  const [delayMs, setDelayMs] = useState(2000)
  const [scrapingSaved, setScrapingSaved] = useState(false)

  useEffect(() => {
    if (!settings) return
    setFtId(settings.franceTravail?.clientId ?? '')
    setFtSecret(settings.franceTravail?.clientSecret ?? '')
    setMaxPages(settings.scraping?.maxPages ?? 5)
    setDelayMs(settings.scraping?.delayMs ?? 2000)
  }, [settings])

  function saveFranceTravail(): void {
    update.mutate(
      { franceTravail: { clientId: ftId, clientSecret: ftSecret } },
      {
        onSuccess: () => {
          setFtSaved(true)
          setTimeout(() => setFtSaved(false), 2000)
        }
      }
    )
  }

  function saveScraping(): void {
    update.mutate(
      { scraping: { maxPages, delayMs } },
      {
        onSuccess: () => {
          setScrapingSaved(true)
          setTimeout(() => setScrapingSaved(false), 2000)
        }
      }
    )
  }

  function setTheme(theme: 'light' | 'dark' | 'system'): void {
    update.mutate({ theme })
  }

  const currentTheme = settings?.theme ?? 'system'

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-6 pt-6 pb-10 space-y-8 max-w-2xl">
        <h1 className="text-2xl font-bold">Paramètres</h1>

        {/* Apparence */}
        <Section title="Apparence">
          <div className="flex gap-2">
            {(
              [
                { value: 'light', label: 'Clair', icon: SunIcon },
                { value: 'dark', label: 'Sombre', icon: MoonIcon },
                { value: 'system', label: 'Système', icon: MonitorIcon }
              ] as const
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-colors',
                  currentTheme === value
                    ? 'bg-primary text-primary-foreground border-primary font-medium'
                    : 'bg-background hover:bg-secondary border-border'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </Section>

        {/* France Travail */}
        <Section title="France Travail API">
          <p className="text-sm text-muted-foreground mb-4">
            Obtenez vos credentials sur{' '}
            <span
              onClick={() => window.open('https://francetravail.io/data/api/offres-emploi')}
              className="text-primary underline cursor-pointer"
            >
              francetravail.io
            </span>{' '}
            → Mes applications → Créer une application.
          </p>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium block mb-1">Client ID</label>
              <input
                value={ftId}
                onChange={(e) => setFtId(e.target.value)}
                placeholder="PAR_jobmanager_xxxxxxxx"
                className="w-full text-sm rounded-md border bg-background px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary font-mono"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Client Secret</label>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={ftSecret}
                  onChange={(e) => setFtSecret(e.target.value)}
                  placeholder="••••••••••••••••••••"
                  className="w-full text-sm rounded-md border bg-background px-3 py-2 pr-10 focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                />
                <button
                  onClick={() => setShowSecret((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                >
                  {showSecret ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <SaveButton onClick={saveFranceTravail} saved={ftSaved} disabled={update.isPending} />
          </div>
        </Section>

        {/* LinkedIn */}
        <Section title="LinkedIn">
          <div className="flex items-center justify-between p-4 rounded-lg border bg-background">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'w-2.5 h-2.5 rounded-full',
                  li?.connected ? 'bg-green-500' : 'bg-muted-foreground'
                )}
              />
              <div>
                <p className="text-sm font-medium">
                  {li?.connected ? 'Connecté' : 'Non connecté'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {li?.connected
                    ? 'Session active — le scraping LinkedIn est opérationnel'
                    : 'Connectez-vous pour activer le scraping LinkedIn'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {li?.connected ? (
                <button
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border hover:bg-destructive/10 hover:text-destructive hover:border-destructive transition-colors"
                >
                  <LogOutIcon className="h-3.5 w-3.5" />
                  Déconnecter
                </button>
              ) : (
                <button
                  onClick={() => window.api.scraper.linkedinLogin()}
                  className="text-sm px-3 py-1.5 rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors"
                >
                  Se connecter
                </button>
              )}
            </div>
          </div>
        </Section>

        {/* Scraping */}
        <Section title="Préférences de scraping">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1">
                Pages max par source
                <span className="ml-2 text-muted-foreground font-normal">({maxPages} pages)</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={maxPages}
                onChange={(e) => setMaxPages(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-0.5">
                <span>1 (rapide)</span>
                <span>10 (exhaustif)</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">
                Délai entre les pages
                <span className="ml-2 text-muted-foreground font-normal">
                  ({(delayMs / 1000).toFixed(1)}s)
                </span>
              </label>
              <input
                type="range"
                min={500}
                max={5000}
                step={500}
                value={delayMs}
                onChange={(e) => setDelayMs(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-0.5">
                <span>0.5s (risqué)</span>
                <span>5s (prudent)</span>
              </div>
            </div>
            <SaveButton onClick={saveScraping} saved={scrapingSaved} disabled={update.isPending} />
          </div>
        </Section>

        {/* Infos app */}
        <Section title="À propos">
          <div className="text-sm text-muted-foreground space-y-1">
            <p>JobManager v{__APP_VERSION__}</p>
            <p>Electron + React + SQLite — données 100% locales</p>
          </div>
        </Section>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }): JSX.Element {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="rounded-lg border bg-card p-4">{children}</div>
    </section>
  )
}

function SaveButton({
  onClick,
  saved,
  disabled
}: {
  onClick: () => void
  saved: boolean
  disabled: boolean
}): JSX.Element {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-md transition-colors disabled:opacity-50',
        saved
          ? 'bg-green-100 text-green-700'
          : 'bg-primary text-primary-foreground hover:bg-primary/90'
      )}
    >
      {saved && <CheckIcon className="h-3.5 w-3.5" />}
      {saved ? 'Enregistré' : 'Enregistrer'}
    </button>
  )
}
