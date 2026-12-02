import type { BankDetails, BusinessDetails, Invoice, SavedInvoice, SignatureDetails } from '../types/invoice'

const KEYS = {
  // v2: sample data and layout were re-matched to the reference invoice
  draft: 'invoice-generator:draft:v2',
  profile: 'invoice-generator:profile:v2',
  invoices: 'invoice-generator:invoices',
}

export interface BusinessProfile {
  business: BusinessDetails
  bank: BankDetails
  signature: SignatureDetails
}

export class StorageError extends Error {}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)
    throw new StorageError(
      quota
        ? 'Browser storage is full. Delete some saved invoices or use smaller logo/signature images.'
        : 'Could not save to browser storage.',
    )
  }
}

/* ---------- Working draft (auto-saved so a refresh doesn't lose work) ---------- */
export const loadDraft = () => read<Invoice>(KEYS.draft)
export function saveDraft(inv: Invoice) {
  try {
    write(KEYS.draft, inv)
  } catch {
    /* draft autosave is best-effort */
  }
}

/* ---------- Business profile (reused for every new invoice) ---------- */
export const loadProfile = () => read<BusinessProfile>(KEYS.profile)
export function saveProfile(p: BusinessProfile) {
  try {
    write(KEYS.profile, p)
  } catch {
    /* best-effort */
  }
}

/* ---------- Saved invoices ---------- */
export function listInvoices(): SavedInvoice[] {
  const list = read<SavedInvoice[]>(KEYS.invoices) ?? []
  return [...list].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

export function upsertInvoice(invoice: Invoice, total: number): SavedInvoice[] {
  const list = read<SavedInvoice[]>(KEYS.invoices) ?? []
  const entry: SavedInvoice = { invoice, total, savedAt: new Date().toISOString() }
  const idx = list.findIndex((s) => s.invoice.id === invoice.id)
  if (idx >= 0) list[idx] = entry
  else list.push(entry)
  write(KEYS.invoices, list)
  return listInvoices()
}

export function deleteInvoice(id: string): SavedInvoice[] {
  const list = (read<SavedInvoice[]>(KEYS.invoices) ?? []).filter((s) => s.invoice.id !== id)
  write(KEYS.invoices, list)
  return listInvoices()
}
