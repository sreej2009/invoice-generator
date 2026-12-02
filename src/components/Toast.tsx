import { CheckCircle2, AlertCircle } from 'lucide-react'

export interface ToastState {
  id: number
  message: string
  kind: 'success' | 'error'
}

export function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null
  const Icon = toast.kind === 'success' ? CheckCircle2 : AlertCircle
  return (
    <div className="toast pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <div
        key={toast.id}
        className={`flex max-w-md items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
          toast.kind === 'success' ? 'bg-slate-900' : 'bg-red-600'
        }`}
      >
        <Icon className="size-4 shrink-0" />
        {toast.message}
      </div>
    </div>
  )
}
