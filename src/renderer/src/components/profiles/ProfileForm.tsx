import { useState } from 'react'
import { XIcon } from 'lucide-react'
import type { SearchProfile, ProfileFormValues, Source, ContractType, RemoteType } from '../../types/profile'
import {
  SOURCE_LABELS, SOURCE_RELIABILITY,
  CONTRACT_LABELS, REMOTE_LABELS, CRON_PRESETS
} from '../../types/profile'
import { useCreateProfile, useUpdateProfile } from '../../hooks/useProfiles'
import { cn } from '../../lib/utils'

const ALL_SOURCES: Source[] = ['FRANCE_TRAVAIL', 'WTTJ', 'LINKEDIN']
const ALL_CONTRACTS: ContractType[] = ['CDI', 'CDD', 'FREELANCE', 'ALTERNANCE', 'INTERIM']
const ALL_REMOTES: RemoteType[] = ['ANY', 'ON_SITE', 'HYBRID', 'REMOTE']

const RELIABILITY_STYLES = {
  stable: 'bg-green-100 text-green-700',
  moderate: 'bg-yellow-100 text-yellow-700',
  fragile: 'bg-red-100 text-red-700'
}

function getDefaultValues(profile?: SearchProfile): ProfileFormValues {
  if (!profile) {
    return {
      name: '', jobTitle: '', location: '',
      radius: 30, salaryMin: null,
      contractTypes: ['CDI'],
      remote: 'ANY',
      keywords: [],
      sources: ['FRANCE_TRAVAIL', 'WTTJ'],
      cronSchedule: '0 8 * * *'
    }
  }
  return {
    name: profile.name,
    jobTitle: profile.jobTitle,
    location: profile.location,
    radius: profile.radius,
    salaryMin: profile.salaryMin,
    contractTypes: JSON.parse(profile.contractTypes),
    remote: profile.remote,
    keywords: JSON.parse(profile.keywords),
    sources: JSON.parse(profile.sources),
    cronSchedule: profile.cronSchedule
  }
}

interface ProfileFormProps {
  profile?: SearchProfile
  onClose: () => void
}

export function ProfileForm({ profile, onClose }: ProfileFormProps): JSX.Element {
  const [values, setValues] = useState<ProfileFormValues>(getDefaultValues(profile))
  const [keywordInput, setKeywordInput] = useState('')
  const [cronPreset, setCronPreset] = useState(() => {
    const preset = CRON_PRESETS.find((p) => p.value === values.cronSchedule)
    return preset ? preset.value : 'custom'
  })

  const createProfile = useCreateProfile()
  const updateProfile = useUpdateProfile()
  const isPending = createProfile.isPending || updateProfile.isPending

  function set<K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]): void {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function toggleArray<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item]
  }

  function addKeyword(): void {
    const kw = keywordInput.trim()
    if (kw && !values.keywords.includes(kw)) {
      set('keywords', [...values.keywords, kw])
    }
    setKeywordInput('')
  }

  function handleCronPreset(value: string): void {
    setCronPreset(value)
    if (value !== 'custom') set('cronSchedule', value)
  }

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    if (profile) {
      await updateProfile.mutateAsync({ id: profile.id, data: values })
    } else {
      await createProfile.mutateAsync(values)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card rounded-lg shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-semibold text-lg">
            {profile ? 'Modifier le profil' : 'Nouveau profil de recherche'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-secondary">
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Nom du profil */}
          <Field label="Nom du profil" required>
            <input
              className={inputClass}
              placeholder="ex : Dev Full Stack Paris"
              value={values.name}
              onChange={(e) => set('name', e.target.value)}
              required
            />
          </Field>

          {/* Intitulé du poste */}
          <Field label="Intitulé du poste" required>
            <input
              className={inputClass}
              placeholder="ex : Développeur Full Stack"
              value={values.jobTitle}
              onChange={(e) => set('jobTitle', e.target.value)}
              required
            />
          </Field>

          {/* Localisation + rayon */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Field label="Localisation" required>
                <input
                  className={inputClass}
                  placeholder="ex : Paris"
                  value={values.location}
                  onChange={(e) => set('location', e.target.value)}
                  required
                />
              </Field>
            </div>
            <Field label="Rayon (km)">
              <input
                type="number"
                className={inputClass}
                placeholder="30"
                min={0}
                max={200}
                value={values.radius ?? ''}
                onChange={(e) => set('radius', e.target.value ? Number(e.target.value) : null)}
              />
            </Field>
          </div>

          {/* Salaire minimum */}
          <Field label="Salaire minimum brut annuel (€)">
            <input
              type="number"
              className={inputClass}
              placeholder="ex : 45000"
              min={0}
              step={1000}
              value={values.salaryMin ?? ''}
              onChange={(e) => set('salaryMin', e.target.value ? Number(e.target.value) : null)}
            />
          </Field>

          {/* Types de contrat */}
          <Field label="Types de contrat">
            <div className="flex flex-wrap gap-2">
              {ALL_CONTRACTS.map((ct) => (
                <ToggleChip
                  key={ct}
                  label={CONTRACT_LABELS[ct]}
                  active={values.contractTypes.includes(ct)}
                  onClick={() => set('contractTypes', toggleArray(values.contractTypes, ct))}
                />
              ))}
            </div>
          </Field>

          {/* Télétravail */}
          <Field label="Télétravail">
            <div className="flex flex-wrap gap-2">
              {ALL_REMOTES.map((r) => (
                <ToggleChip
                  key={r}
                  label={REMOTE_LABELS[r]}
                  active={values.remote === r}
                  onClick={() => set('remote', r)}
                />
              ))}
            </div>
          </Field>

          {/* Mots-clés */}
          <Field label="Mots-clés additionnels">
            <div className="flex gap-2 mb-2">
              <input
                className={cn(inputClass, 'flex-1')}
                placeholder="ex : React, Node.js..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword() } }}
              />
              <button type="button" onClick={addKeyword} className="px-3 py-1.5 bg-secondary rounded-md text-sm hover:bg-secondary/80">
                Ajouter
              </button>
            </div>
            {values.keywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {values.keywords.map((kw) => (
                  <span key={kw} className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {kw}
                    <button type="button" onClick={() => set('keywords', values.keywords.filter((k) => k !== kw))}>
                      <XIcon className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Field>

          {/* Sources */}
          <Field label="Sources">
            <div className="space-y-2">
              {ALL_SOURCES.map((s) => (
                <label key={s} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded"
                    checked={values.sources.includes(s)}
                    onChange={() => set('sources', toggleArray(values.sources, s))}
                  />
                  <span className="text-sm flex-1">{SOURCE_LABELS[s]}</span>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', RELIABILITY_STYLES[SOURCE_RELIABILITY[s]])}>
                    {SOURCE_RELIABILITY[s] === 'stable' ? 'Stable' : SOURCE_RELIABILITY[s] === 'moderate' ? 'Modéré' : 'Fragile'}
                  </span>
                </label>
              ))}
            </div>
          </Field>

          {/* Fréquence */}
          <Field label="Fréquence de scraping">
            <select
              className={inputClass}
              value={cronPreset}
              onChange={(e) => handleCronPreset(e.target.value)}
            >
              {CRON_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            {cronPreset === 'custom' && (
              <input
                className={cn(inputClass, 'mt-2')}
                placeholder="Expression cron (ex: 0 8 * * *)"
                value={values.cronSchedule}
                onChange={(e) => set('cronSchedule', e.target.value)}
              />
            )}
          </Field>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-md border hover:bg-secondary transition-colors">
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending || values.sources.length === 0}
            className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isPending ? 'Enregistrement…' : profile ? 'Mettre à jour' : 'Créer le profil'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Sous-composants internes

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }): JSX.Element {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  )
}

function ToggleChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'text-sm px-3 py-1 rounded-full border transition-colors',
        active
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-background text-foreground border-border hover:bg-secondary'
      )}
    >
      {label}
    </button>
  )
}

const inputClass = 'w-full px-3 py-1.5 text-sm border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring'
