import { useFormContext } from 'react-hook-form'
import { StickyNote } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import type { InvoiceCalc } from '../utils/gst'
import { BusinessDetails } from './BusinessDetails'
import { InvoiceDetails } from './InvoiceDetails'
import { BillTo } from './BillTo'
import { ItemsTable } from './ItemsTable'
import { TaxSettings } from './TaxSettings'
import { BankDetails } from './BankDetails'
import { Signature } from './Signature'
import { Section } from './Section'

export function InvoiceForm({ calc }: { calc: InvoiceCalc }) {
  const { register } = useFormContext<Invoice>()
  return (
    <form className="@container space-y-3" onSubmit={(e) => e.preventDefault()} noValidate>
      <BusinessDetails />
      <InvoiceDetails />
      <BillTo />
      <ItemsTable calc={calc} />
      <TaxSettings calc={calc} />
      <Section title="Notes" icon={StickyNote}>
        <label htmlFor="notes" className="sr-only">
          Notes
        </label>
        <textarea id="notes" rows={3} className="field-input resize-y" {...register('notes')} />
      </Section>
      <BankDetails />
      <Signature />
    </form>
  )
}
