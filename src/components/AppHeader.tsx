import { Copy, Download, FilePlus2, FolderOpen, Loader2, Printer, ReceiptText, Save } from 'lucide-react'

interface Props {
  invoiceNumber: string
  savedCount: number
  dirty: boolean
  pdfBusy: boolean
  onNew: () => void
  onOpenSaved: () => void
  onDuplicate: () => void
  onSave: () => void
  onDownload: () => void
  onPrint: () => void
}

export function AppHeader(p: Props) {
  return (
    <header className="app-chrome sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <ReceiptText className="size-5 shrink-0 text-slate-900" />
          <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">Invoice Generator</h1>
          <span className="hidden rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 sm:inline">
            {p.invoiceNumber || 'Untitled'}
            {p.dirty && <span className="ml-1 text-amber-600" title="Unsaved changes">•</span>}
          </span>
        </div>

        <nav className="ml-auto flex w-full flex-wrap items-center gap-1.5 sm:w-auto" aria-label="Invoice actions">
          <button type="button" className="btn btn-ghost" onClick={p.onNew} title="New Invoice">
            <FilePlus2 className="size-4" />
            <span>New</span>
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.onOpenSaved} title="Saved Invoices">
            <FolderOpen className="size-4" />
            <span>Saved{p.savedCount ? ` (${p.savedCount})` : ''}</span>
          </button>
          <button type="button" className="btn btn-ghost" onClick={p.onDuplicate} title="Duplicate Invoice">
            <Copy className="size-4" />
            <span>Duplicate</span>
          </button>
          <span className="mx-1 hidden h-6 w-px bg-slate-200 lg:block" />
          <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto">
            <button type="button" className="btn btn-secondary" onClick={p.onPrint}>
              <Printer className="size-4" />
              Print
            </button>
            <button type="button" className="btn btn-secondary" onClick={p.onDownload} disabled={p.pdfBusy}>
              {p.pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              <span className="sm:hidden">PDF</span>
              <span className="hidden sm:inline">Download PDF</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={p.onSave}>
              <Save className="size-4" />
              <span className="sm:hidden">Save</span>
              <span className="hidden sm:inline">Save Invoice</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
