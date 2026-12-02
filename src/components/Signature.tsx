import { Controller, useFormContext } from 'react-hook-form'
import { PenLine } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import { Field } from './Field'
import { Section } from './Section'
import { ImageUpload } from './ImageUpload'

export function Signature() {
  const { register, control } = useFormContext<Invoice>()
  return (
    <Section title="Signature" icon={PenLine} defaultOpen={false}>
      <div className="grid grid-cols-1 gap-3">
        <Field label="Signature image" htmlFor="sig-img" hint="PNG with transparent background works best.">
          <Controller
            control={control}
            name="signature.image"
            render={({ field }) => (
              <ImageUpload id="sig-img" label="Signature" value={field.value} onChange={field.onChange} maxW={500} maxH={200} />
            )}
          />
        </Field>
        <Field label="Authorized Signatory Name" htmlFor="sig-name">
          <input id="sig-name" className="field-input" placeholder="Optional" {...register('signature.name')} />
        </Field>
      </div>
    </Section>
  )
}
