import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'

interface SectionProps {
  title: string
  icon: LucideIcon
  children: ReactNode
  defaultOpen?: boolean
  hasError?: boolean
  aside?: ReactNode
}

/** Collapsible editor section. Content stays mounted while collapsed so fields keep their values. */
export function Section({ title, icon: Icon, children, defaultOpen = true, hasError, aside }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  useEffect(() => {
    if (hasError) setOpen(true)
  }, [hasError])

  return (
    <section className={`rounded-lg border bg-white ${hasError ? 'border-red-300' : 'border-slate-200'}`}>
      <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
          aria-expanded={open}
        >
          <Icon className="size-4 shrink-0 text-slate-500" />
          <span className="truncate text-xs font-semibold tracking-wider text-slate-800 uppercase">{title}</span>
          {hasError && <span className="size-1.5 shrink-0 rounded-full bg-red-500" aria-label="has errors" />}
          <ChevronDown className={`ml-auto size-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {aside}
      </div>
      <div hidden={!open} className="border-t border-slate-100 px-3 pt-3 pb-4 sm:px-4">
        {children}
      </div>
    </section>
  )
}
