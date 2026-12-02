export interface BusinessDetails {
  name: string
  logo: string // data URL, empty when no logo
  address: string
  city: string
  state: string
  pincode: string
  country: string
  gstin: string
  phone: string
  email: string
  website: string
}

export interface InvoiceMeta {
  number: string
  date: string // yyyy-mm-dd
  terms: PaymentTerms
  dueDate: string // yyyy-mm-dd
  poNumber: string
  placeOfSupply: string // Indian state name
}

export type PaymentTerms = 'Due on Receipt' | 'Net 7' | 'Net 15' | 'Net 30' | 'Net 45' | 'Net 60' | 'Custom'

export interface Customer {
  name: string
  gstin: string
  address: string
  city: string
  state: string
  pincode: string
  phone: string
  email: string
}

export interface LineItem {
  id: string
  name: string
  description: string
  hsn: string
  qty: number
  unit: string
  rate: number
  gstRate: number
}

export interface BankDetails {
  accountName: string
  bankName: string
  gstin: string
  accountNumber: string
  ifsc: string
}

export interface SignatureDetails {
  image: string // data URL
  name: string
}

/** auto = decide from business state vs place of supply */
export type TaxMode = 'auto' | 'intra' | 'inter'

export interface TaxSettings {
  mode: TaxMode
  roundOff: boolean
}

export interface Invoice {
  id: string
  business: BusinessDetails
  meta: InvoiceMeta
  customer: Customer
  items: LineItem[]
  tax: TaxSettings
  notes: string
  bank: BankDetails
  signature: SignatureDetails
  createdAt: string
  updatedAt: string
}

export interface SavedInvoice {
  invoice: Invoice
  total: number
  savedAt: string
}
