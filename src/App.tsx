import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Eye } from 'lucide-react'
import { FormProvider, useForm, useWatch, type FieldErrors } from 'react-hook-form'
import type { Invoice, SavedInvoice } from './types/invoice'
import { AppHeader } from './components/AppHeader'
import { InvoiceForm } from './components/InvoiceForm'
import { InvoicePreview } from './components/InvoicePreview'
import { SavedInvoices } from './components/SavedInvoices'
import { Toast, type ToastState } from './components/Toast'
import { calculateInvoice } from './utils/gst'
import { addDays, termDays, todayISO } from './utils/format'
import { nextInvoiceNumber } from './utils/invoiceNumber'
import {
  StorageError,
  deleteInvoice,
  listInvoices,
  loadDraft,
  loadProfile,
  saveDraft,
  saveProfile,
  upsertInvoice,
} from './utils/storage'
import { DEFAULT_NOTES, emptyCustomer, emptyItem, normalizeInvoice, sampleInvoice } from './data/sample'
import { uid } from './utils/id'

function loadInitial(): Invoice {
  const draft = loadDraft()
  if (draft && draft.meta && Array.isArray(draft.items)) return normalizeInvoice(draft)
  const inv = sampleInvoice()
  const profile = loadProfile()
  if (profile) {
    inv.business = { ...inv.business, ...profile.business }
    inv.bank = { ...inv.bank, ...profile.bank }
    inv.signature = { ...inv.signature, ...profile.signature }
  }
  return inv
}

export default function App() {
  const [initial] = useState(loadInitial)
  const methods = useForm<Invoice>({ defaultValues: initial, mode: 'onSubmit', reValidateMode: 'onChange' })
  const { control, reset, handleSubmit, getValues, formState } = methods
  const isDirty = formState.isDirty

  const values = useWatch({ control }) as Invoice
  const calc = useMemo(() => calculateInvoice(values), [values])

  const [saved, setSaved] = useState<SavedInvoice[]>(listInvoices)
  const [savedOpen, setSavedOpen] = useState(false)
  const [pdfBusy, setPdfBusy] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((message: string, kind: ToastState['kind'] = 'success') => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, kind })
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }, [])

  // Autosave the working draft + business profile (business, bank, signature) for next time.
  useEffect(() => {
    const t = window.setTimeout(() => {
      saveDraft(values)
      saveProfile({ business: values.business, bank: values.bank, signature: values.signature })
    }, 400)
    return () => window.clearTimeout(t)
  }, [values])

  const onInvalid = useCallback(
    (errors: FieldErrors<Invoice>) => {
      const itemsRoot = errors.items?.root?.message
      showToast(itemsRoot ?? 'Please fix the highlighted fields first.', 'error')
    },
    [showToast],
  )

  const confirmDiscard = () => !isDirty || window.confirm('This invoice has unsaved changes. Continue without saving?')

  const savedNumbers = () => listInvoices().map((s) => s.invoice.meta.number)

  /* ---------------- Actions ---------------- */
  const save = handleSubmit((data) => {
    const inv: Invoice = { ...data, updatedAt: new Date().toISOString() }
    try {
      setSaved(upsertInvoice(inv, calculateInvoice(inv).total))
      reset(inv)
      showToast(`Invoice ${inv.meta.number} saved`)
    } catch (e) {
      showToast(e instanceof StorageError ? e.message : 'Could not save invoice', 'error')
    }
  }, onInvalid)

  const download = handleSubmit(async (data) => {
    if (!sheetRef.current) return
    setPdfBusy(true)
    try {
      // jsPDF + html-to-image are loaded only when a PDF is actually requested
      const { downloadInvoicePdf, pdfFileName } = await import('./utils/pdf')
      const name = pdfFileName(data.meta.number)
      await downloadInvoicePdf(sheetRef.current, name)
      showToast(`Downloaded ${name}`)
    } catch (e) {
      console.error(e)
      showToast('PDF generation failed. Please try again.', 'error')
    } finally {
      setPdfBusy(false)
    }
  }, onInvalid)

  const print = handleSubmit(() => window.print(), onInvalid)

  function newInvoice() {
    if (!confirmDiscard()) return
    const cur = getValues()
    const number = nextInvoiceNumber(cur.meta.number, savedNumbers())
    const today = todayISO()
    const now = new Date().toISOString()
    reset({
      id: uid(),
      business: cur.business,
      bank: cur.bank,
      signature: cur.signature,
      meta: { number, date: today, terms: 'Due on Receipt', dueDate: today, poNumber: '', placeOfSupply: cur.business.state },
      customer: emptyCustomer(),
      items: [emptyItem()],
      tax: { mode: 'auto', roundOff: cur.tax.roundOff },
      notes: DEFAULT_NOTES,
      createdAt: now,
      updatedAt: now,
    })
    editorRef.current?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
    showToast(`New invoice ${number}`)
  }

  /** Copy business, customer and items into a new invoice with a fresh number and today's date. */
  function duplicate(source: Invoice, usedNumbers: string[]) {
    const number = nextInvoiceNumber(source.meta.number, usedNumbers)
    const today = todayISO()
    const days = termDays(source.meta.terms)
    const now = new Date().toISOString()
    const copy = normalizeInvoice(structuredClone(source))
    reset({
      ...copy,
      id: uid(),
      meta: { ...copy.meta, number, date: today, dueDate: days === null ? today : addDays(today, days) },
      items: copy.items.map((i) => ({ ...i, id: uid() })),
      createdAt: now,
      updatedAt: now,
    })
    showToast(`Duplicated as ${number} (not saved yet)`)
  }

  function openSaved(s: SavedInvoice) {
    if (s.invoice.id !== getValues('id') && !confirmDiscard()) return
    reset(normalizeInvoice(s.invoice))
    setSavedOpen(false)
    showToast(`Opened ${s.invoice.meta.number}`)
  }

  function duplicateSaved(s: SavedInvoice) {
    if (!confirmDiscard()) return
    duplicate(s.invoice, savedNumbers())
    setSavedOpen(false)
  }

  function deleteSaved(s: SavedInvoice) {
    if (!window.confirm(`Delete invoice ${s.invoice.meta.number}? This cannot be undone.`)) return
    try {
      setSaved(deleteInvoice(s.invoice.id))
      showToast(`Deleted ${s.invoice.meta.number}`)
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not delete', 'error')
    }
  }

  // Ctrl/Cmd + S saves the invoice
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <FormProvider {...methods}>
      <div className="app-shell flex min-h-dvh flex-col lg:h-dvh">
        <AppHeader
          invoiceNumber={values.meta?.number}
          savedCount={saved.length}
          dirty={isDirty}
          pdfBusy={pdfBusy}
          onNew={newInvoice}
          onOpenSaved={() => setSavedOpen(true)}
          onDuplicate={() => duplicate(getValues(), [...savedNumbers(), getValues('meta.number')])}
          onSave={() => void save()}
          onDownload={() => void download()}
          onPrint={() => void print()}
        />

        <main className="app-main grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,600px)_minmax(0,1fr)]">
          <div
            ref={editorRef}
            className="app-chrome relative min-w-0 bg-slate-50 p-3 sm:p-4 lg:overflow-y-auto lg:border-r lg:border-slate-200"
          >
            <InvoiceForm calc={calc} />
          </div>

          <div id="preview" className="preview-pane relative min-w-0 scroll-mt-28 bg-slate-200/70 p-3 sm:p-6 lg:overflow-y-auto">
            <div className="preview-toolbar mb-3 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold tracking-wider uppercase">Live Preview</span>
              <span>A4 · 210 × 297 mm</span>
            </div>
            <InvoicePreview invoice={values} calc={calc} sheetRef={sheetRef} />
          </div>
        </main>
      </div>

      <SavedInvoices
        open={savedOpen}
        invoices={saved}
        currentId={values.id}
        onClose={() => setSavedOpen(false)}
        onOpen={openSaved}
        onDuplicate={duplicateSaved}
        onDelete={deleteSaved}
      />
      {/* Phones/tablets: the preview sits below the editor, so offer a quick jump to it */}
      <a
        href="#preview"
        className="app-chrome btn btn-primary fixed right-4 bottom-4 z-40 rounded-full px-4 py-2 shadow-lg lg:hidden"
      >
        <Eye className="size-4" />
        Preview
      </a>
      <Toast toast={toast} />
    </FormProvider>
  )
}
