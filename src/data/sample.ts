import type { BankDetails, BusinessDetails, Customer, Invoice, LineItem, SignatureDetails } from '../types/invoice'
import { uid } from '../utils/id'

export const SAMPLE_BUSINESS: BusinessDetails = {
  name: 'NEXUZ HUB',
  // Logo extracted from the reference invoice INV-028 (served from /public)
  logo: `${import.meta.env.BASE_URL}nexuz-hub-logo.png`,
  address: '221 D/1,SATHY ROAD,\nSARAVANAMPATTI.',
  city: 'COIMBATORE',
  state: 'Tamil Nadu',
  pincode: '641035',
  country: 'India',
  gstin: '33ABAFN0838J1ZF',
  phone: '91-9003624196',
  email: 'nexuzhub.cbe@gmail.com',
  website: 'www.nexuzhub.in',
}

export const SAMPLE_BANK: BankDetails = {
  accountName: 'NEXUZ HUB',
  bankName: 'STATE BANK OF INDIA',
  gstin: '33ABAFN0838J1ZF',
  accountNumber: '00000045265139152',
  ifsc: 'SBIN0021308',
}

export const SAMPLE_SIGNATURE: SignatureDetails = { image: '', name: 'AKASH KUMAR R' }

export const DEFAULT_NOTES = 'Thanks for your business.'

const SAMPLE_CUSTOMER: Customer = {
  name: 'Carbelim Private Ltd',
  gstin: '33AAMCC3290P1Z6',
  address: '',
  city: '',
  state: '',
  pincode: '',
  phone: '',
  email: '',
}

const SAMPLE_ITEMS: Omit<LineItem, 'id'>[] = [
  { name: 'ACRYLIC BOARD PRINTING JOB WORK', description: '', hsn: '39269099', qty: 1, unit: '', rate: 1580, gstRate: 18 },
  { name: 'Customized acrylic', description: '3MM printing 1500x140', hsn: '39269099', qty: 2, unit: 'pcs', rate: 900, gstRate: 18 },
  { name: 'Customized acrylic', description: '2MM cutting 3 model 8 PCS', hsn: '39269099', qty: 1, unit: 'pcs', rate: 350, gstRate: 18 },
  { name: 'DESIGN CHARGE', description: '', hsn: '0000', qty: 1, unit: '', rate: 700, gstRate: 0 },
  { name: 'VINYL SHEET PRINTING', description: '', hsn: '391990', qty: 1, unit: '', rate: 250, gstRate: 18 },
]

export function emptyItem(): LineItem {
  return { id: uid(), name: '', description: '', hsn: '', qty: 1, unit: '', rate: 0, gstRate: 18 }
}

export function emptyCustomer(): Customer {
  return { name: '', gstin: '', address: '', city: '', state: '', pincode: '', phone: '', email: '' }
}

/** Fill in any fields missing from older/partial stored data so the form always has a full shape. */
export function normalizeInvoice(raw: Partial<Invoice>): Invoice {
  const base = sampleInvoice()
  return {
    ...base,
    ...raw,
    id: raw.id || base.id,
    business: { ...base.business, ...raw.business },
    meta: { ...base.meta, ...raw.meta },
    customer: { ...emptyCustomer(), ...raw.customer },
    items: Array.isArray(raw.items) ? raw.items.map((i) => ({ ...emptyItem(), ...i, id: i.id || uid() })) : base.items,
    tax: { ...base.tax, ...raw.tax },
    notes: raw.notes ?? base.notes,
    bank: { ...base.bank, ...raw.bank },
    signature: { ...base.signature, ...raw.signature },
  }
}

export function sampleInvoice(): Invoice {
  const now = new Date().toISOString()
  return {
    id: uid(),
    business: { ...SAMPLE_BUSINESS },
    meta: {
      number: 'INV-028',
      date: '2026-09-13',
      terms: 'Due on Receipt',
      dueDate: '2026-09-13',
      poNumber: '002',
      placeOfSupply: 'Tamil Nadu',
    },
    customer: { ...SAMPLE_CUSTOMER },
    items: SAMPLE_ITEMS.map((i) => ({ ...i, id: uid() })),
    tax: { mode: 'auto', roundOff: false },
    notes: DEFAULT_NOTES,
    bank: { ...SAMPLE_BANK },
    signature: { ...SAMPLE_SIGNATURE },
    createdAt: now,
    updatedAt: now,
  }
}
