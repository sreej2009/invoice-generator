import { Controller, useFormContext } from 'react-hook-form'
import { Building2 } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import { Field } from './Field'
import { Section } from './Section'
import { ImageUpload } from './ImageUpload'
import { StateSelect } from './StateSelect'
import { GSTIN_RULE } from './validation'

export function BusinessDetails() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<Invoice>()
  const e = errors.business

  return (
    <Section title="Business" icon={Building2} hasError={!!e} defaultOpen={false}>
      <p className="mb-3 text-xs text-slate-500">Saved in this browser and reused for every new invoice.</p>
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        <Field label="Business Name" htmlFor="b-name" required error={e?.name?.message} className="@md:col-span-2">
          <input
            id="b-name"
            className="field-input"
            aria-invalid={!!e?.name}
            {...register('business.name', { required: 'Business name is required' })}
          />
        </Field>
        <Field label="Logo" htmlFor="b-logo" className="@md:col-span-2">
          <Controller
            control={control}
            name="business.logo"
            render={({ field }) => (
              <ImageUpload id="b-logo" label="Logo" value={field.value} onChange={field.onChange} maxW={520} maxH={360} />
            )}
          />
        </Field>
        <Field label="Address" htmlFor="b-address" className="@md:col-span-2">
          <textarea id="b-address" rows={2} className="field-input resize-y" {...register('business.address')} />
        </Field>
        <Field label="City" htmlFor="b-city">
          <input id="b-city" className="field-input" {...register('business.city')} />
        </Field>
        <Field label="State" htmlFor="b-state" hint="Used to decide CGST+SGST vs IGST">
          <StateSelect id="b-state" {...register('business.state')} />
        </Field>
        <Field label="Pincode" htmlFor="b-pin">
          <input id="b-pin" inputMode="numeric" className="field-input" {...register('business.pincode')} />
        </Field>
        <Field label="Country" htmlFor="b-country">
          <input id="b-country" className="field-input" {...register('business.country')} />
        </Field>
        <Field label="GSTIN" htmlFor="b-gstin" error={e?.gstin?.message}>
          <input
            id="b-gstin"
            className="field-input uppercase"
            aria-invalid={!!e?.gstin}
            {...register('business.gstin', GSTIN_RULE)}
          />
        </Field>
        <Field label="Phone" htmlFor="b-phone">
          <input id="b-phone" type="tel" className="field-input" {...register('business.phone')} />
        </Field>
        <Field label="Email" htmlFor="b-email">
          <input id="b-email" type="email" className="field-input" {...register('business.email')} />
        </Field>
        <Field label="Website" htmlFor="b-web">
          <input id="b-web" className="field-input" {...register('business.website')} />
        </Field>
      </div>
    </Section>
  )
}
