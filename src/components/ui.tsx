import type { ReactNode, InputHTMLAttributes, ButtonHTMLAttributes } from 'react'

/* ─── Chhote shared building blocks ───
   Har jagah same spacing, same radius, same tap size. */

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card p-4 ${className}`}>{children}</div>
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between px-1">
      <h2 className="text-xs font-bold uppercase tracking-wide text-ink-3">{children}</h2>
      {action}
    </div>
  )
}

export function Stat({
  label,
  value,
  unit,
  tone = 'plain',
  size = 'md',
}: {
  label: string
  value: string
  unit?: string
  tone?: 'plain' | 'brand' | 'good' | 'bad' | 'cool'
  size?: 'md' | 'lg'
}) {
  const color =
    tone === 'brand' ? 'text-brand' : tone === 'good' ? 'text-good' : tone === 'bad' ? 'text-bad' : tone === 'cool' ? 'text-cool' : 'text-ink'
  return (
    <div className="card-2 p-3 text-center">
      <p className="text-xs text-ink-2">{label}</p>
      <p className={`${size === 'lg' ? 'text-2xl' : 'text-lg'} font-extrabold ${color} tabular-nums`}>
        {value}
        {unit ? <span className="ml-1 text-xs font-semibold text-ink-2">{unit}</span> : null}
      </p>
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string; icon?: ReactNode; tone?: 'brand' | 'cool' }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((o) => {
        const on = o.value === value
        const onCls = o.tone === 'cool' ? 'bg-cool text-surface border-cool' : 'bg-brand text-brand-ink border-brand'
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={on}
            className={`btn ${on ? onCls : 'btn-secondary'}`}
          >
            {o.icon}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-ink-2">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink-3">{hint}</span> : null}
    </label>
  )
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`ctl ${props.className || ''}`} />
}

export function Btn({
  variant = 'primary',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return (
    <button {...rest} className={`btn btn-${variant} ${rest.className || ''}`}>
      {children}
    </button>
  )
}

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint?: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 p-6 text-center">
      <div className="text-ink-3">{icon}</div>
      <p className="text-base font-semibold text-ink">{title}</p>
      {hint ? <p className="max-w-[28ch] text-sm text-ink-2">{hint}</p> : null}
    </div>
  )
}

/** Entry / deduction ki ek row */
export function Row({
  icon,
  title,
  sub,
  value,
  subValue,
  valueTone = 'brand',
  actions,
}: {
  icon?: ReactNode
  title: string
  sub?: string
  value?: string
  subValue?: string
  valueTone?: 'brand' | 'good' | 'bad'
  actions?: ReactNode
}) {
  const tone = valueTone === 'good' ? 'text-good' : valueTone === 'bad' ? 'text-bad' : 'text-brand'
  return (
    <div className="card-2 flex items-center gap-3 p-3">
      {icon ? <div className="shrink-0 text-lg">{icon}</div> : null}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{title}</p>
        {sub ? <p className="truncate text-xs text-ink-2">{sub}</p> : null}
      </div>
      {value ? (
        <div className="shrink-0 text-right">
          <p className={`text-sm font-extrabold tabular-nums ${tone}`}>{value}</p>
          {subValue ? <p className="text-xs text-ink-2 tabular-nums">{subValue}</p> : null}
        </div>
      ) : null}
      {actions}
    </div>
  )
}
