import { cn } from '../../lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  sub?: string
  accent?: 'blue' | 'green' | 'purple' | 'orange' | 'default'
}

const ACCENT_STYLES = {
  blue: 'bg-blue-50 border-blue-100 text-blue-700',
  green: 'bg-green-50 border-green-100 text-green-700',
  purple: 'bg-purple-50 border-purple-100 text-purple-700',
  orange: 'bg-orange-50 border-orange-100 text-orange-700',
  default: 'bg-card border-border text-foreground'
}

export function StatCard({ label, value, sub, accent = 'default' }: StatCardProps): JSX.Element {
  return (
    <div className={cn('rounded-lg border p-4', ACCENT_STYLES[accent])}>
      <p className="text-sm font-medium opacity-75">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {sub && <p className="text-xs mt-1 opacity-60">{sub}</p>}
    </div>
  )
}
