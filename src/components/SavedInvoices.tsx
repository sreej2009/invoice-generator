import { useEffect, useState } from 'react'
import { Copy, FolderOpen, Search, Trash2, X } from 'lucide-react'
import type { SavedInvoice } from '../types/invoice'
import { formatCurrency, formatDate } from '../utils/format'

interface Props {
  open: boolean
  invoices: SavedInvoice[]
  currentId: string
  onClose: () => void
  onOpen: (s: SavedInvoice) => void
  onDuplicate: (s: SavedInvoice) => void
  onDelete: (s: SavedInvoice) => void
}

export function SavedInvoices({ open, invoices, currentId, onClose, onOpen, onDuplicate, onDelete }: Props) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const q = query.trim().toLowerCase()
  const filtered = q
    ? invoices.filter(
        (s) =>
          s.invoice.meta.number.toLowerCase().includes(q) || s.invoice.customer.name.toLowerCase().includes(q),
      )
    : invoices

  return (
    <div className="app-chrome fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 p-3 sm:p-8" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-title"
        className="flex max-h-full w-full max-w-2xl flex-col rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <h2 id="saved-title" className="text-base font-semibold">
            Saved Invoices <span className="font-normal text-slate-500">({invoices.length})</span>
          </h2>
          <button type="button" className="btn btn-ghost ml-auto px-2" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </button>
        </div>

        {invoices.length > 0 && (
          <div className="border-b border-slate-100 px-4 py-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                className="field-input pl-8"
                placeholder="Search by invoice number or customer"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {invoices.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No saved invoices yet. Click <b>Save Invoice</b> to store the current one in this browser.
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">No invoices match “{query}”.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const inv = s.invoice
                const current = inv.id === currentId
                return (
                  <li key={inv.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{inv.meta.number}</span>
                        {current && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 uppercase">
                            Open
                          </span>
                        )}
                      </div>
                      <div className="truncate text-sm text-slate-600">{inv.customer.name || '—'}</div>
                      <div className="text-xs text-slate-400">
                        {formatDate(inv.meta.date)} · saved {new Date(s.savedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="text-right font-semibold tabular-nums">{formatCurrency(s.total)}</div>
                    <div className="flex w-full gap-1 sm:w-auto">
                      <button type="button" className="btn btn-secondary flex-1 sm:flex-none" onClick={() => onOpen(s)}>
                        <FolderOpen className="size-3.5" /> Open
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary flex-1 sm:flex-none"
                        onClick={() => onDuplicate(s)}
                      >
                        <Copy className="size-3.5" /> Duplicate
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost px-2 text-slate-400 hover:text-red-600"
                        onClick={() => onDelete(s)}
                        aria-label={`Delete ${inv.meta.number}`}
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
