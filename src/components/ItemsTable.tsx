import { useState } from 'react'
import { Controller, useFieldArray, useFormContext } from 'react-hook-form'
import { ListOrdered, Plus, Trash2 } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import { GST_PRESETS, type InvoiceCalc } from '../utils/gst'
import { formatCurrency, formatPercent } from '../utils/format'
import { emptyItem } from '../data/sample'
import { Section } from './Section'

const isPreset = (v: number) => (GST_PRESETS as readonly number[]).includes(v)

function GstRateInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
}: {
  id: string
  value: number
  onChange: (v: number) => void
  onBlur: () => void
  invalid: boolean
}) {
  const [custom, setCustom] = useState(() => !isPreset(value))
  return (
    <div className="flex gap-1">
      <select
        id={id}
        className="field-input"
        value={custom ? 'custom' : String(value)}
        aria-invalid={invalid}
        onChange={(e) => {
          if (e.target.value === 'custom') {
            setCustom(true)
          } else {
            setCustom(false)
            onChange(Number(e.target.value))
          }
        }}
        onBlur={onBlur}
      >
        {GST_PRESETS.map((r) => (
          <option key={r} value={r}>
            {r}%
          </option>
        ))}
        <option value="custom">Custom</option>
      </select>
      {custom && (
        <input
          type="number"
          step="0.01"
          min="0"
          aria-label="Custom GST %"
          className="field-input w-20! shrink-0"
          aria-invalid={invalid}
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          onBlur={onBlur}
        />
      )}
    </div>
  )
}

export function ItemsTable({ calc }: { calc: InvoiceCalc }) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<Invoice>()
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
    keyName: 'key',
    rules: { minLength: { value: 1, message: 'Add at least one item' } },
  })
  const itemErrors = errors.items
  const inter = calc.isInterState

  return (
    <Section title={`Items (${fields.length})`} icon={ListOrdered} hasError={!!itemErrors}>
      {itemErrors?.root?.message && (
        <p className="mb-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          {itemErrors.root.message}
        </p>
      )}

      <ol className="space-y-3">
        {fields.map((field, i) => {
          const e = itemErrors?.[i]
          const line = calc.lines[i]
          return (
            <li key={field.key} className="rounded-md border border-slate-200 bg-slate-50/60 p-3">
              <div className="flex items-start gap-2">
                <span className="mt-1.5 w-6 shrink-0 text-xs font-semibold text-slate-500">{i + 1}.</span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <label htmlFor={`it-${i}-name`} className="sr-only">
                      Item name
                    </label>
                    <input
                      id={`it-${i}-name`}
                      className="field-input font-medium"
                      placeholder="Item name, e.g. ACRYLIC BOARD PRINTING *"
                      aria-invalid={!!e?.name}
                      {...register(`items.${i}.name`, {
                        validate: (v) => !!v?.trim() || 'Item description is required',
                      })}
                    />
                    {e?.name && <p className="mt-1 text-xs text-red-600">{e.name.message}</p>}
                  </div>
                  <textarea
                    aria-label="Item description"
                    rows={1}
                    className="field-input resize-y text-xs"
                    placeholder="Description (optional), e.g. 3MM printing 1500x140"
                    {...register(`items.${i}.description`)}
                  />
                  <div className="grid grid-cols-2 gap-2 @md:grid-cols-[1fr_0.8fr_0.8fr_1fr_1.1fr]">
                    <div>
                      <label htmlFor={`it-${i}-hsn`} className="field-label">
                        HSN/SAC
                      </label>
                      <input id={`it-${i}-hsn`} className="field-input" {...register(`items.${i}.hsn`)} />
                    </div>
                    <div>
                      <label htmlFor={`it-${i}-qty`} className="field-label">
                        Qty<span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`it-${i}-qty`}
                        type="number"
                        step="any"
                        min="0"
                        inputMode="decimal"
                        className="field-input"
                        aria-invalid={!!e?.qty}
                        {...register(`items.${i}.qty`, {
                          valueAsNumber: true,
                          validate: (v) =>
                            !Number.isFinite(v) ? 'Qty is required' : v > 0 || 'Qty must be greater than 0',
                        })}
                      />
                    </div>
                    <div>
                      <label htmlFor={`it-${i}-unit`} className="field-label">
                        Unit
                      </label>
                      <input
                        id={`it-${i}-unit`}
                        className="field-input"
                        placeholder="pcs"
                        {...register(`items.${i}.unit`)}
                      />
                    </div>
                    <div>
                      <label htmlFor={`it-${i}-rate`} className="field-label">
                        Rate (₹)<span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`it-${i}-rate`}
                        type="number"
                        step="any"
                        min="0"
                        inputMode="decimal"
                        className="field-input"
                        aria-invalid={!!e?.rate}
                        {...register(`items.${i}.rate`, {
                          valueAsNumber: true,
                          validate: (v) =>
                            !Number.isFinite(v) ? 'Rate is required' : v >= 0 || 'Rate cannot be negative',
                        })}
                      />
                    </div>
                    <div className="col-span-2 @md:col-span-1">
                      <label htmlFor={`it-${i}-gst`} className="field-label">
                        GST %
                      </label>
                      <Controller
                        control={control}
                        name={`items.${i}.gstRate`}
                        rules={{
                          validate: (v) =>
                            !Number.isFinite(v) ? 'GST % is required' : v >= 0 || 'GST cannot be negative',
                        }}
                        render={({ field: f }) => (
                          <GstRateInput
                            id={`it-${i}-gst`}
                            value={f.value}
                            onChange={f.onChange}
                            onBlur={f.onBlur}
                            invalid={!!e?.gstRate}
                          />
                        )}
                      />
                    </div>
                  </div>
                  {(e?.qty || e?.rate || e?.gstRate) && (
                    <p className="text-xs text-red-600" role="alert">
                      {[e?.qty?.message, e?.rate?.message, e?.gstRate?.message].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {line && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-200 pt-2 text-xs text-slate-600">
                      <span>
                        Amount <b className="text-slate-900">{formatCurrency(line.taxable)}</b>
                      </span>
                      {inter ? (
                        <span>
                          IGST {formatPercent(line.igstRate)} <b className="text-slate-900">{formatCurrency(line.igst)}</b>
                        </span>
                      ) : (
                        <>
                          <span>
                            CGST {formatPercent(line.cgstRate)}{' '}
                            <b className="text-slate-900">{formatCurrency(line.cgst)}</b>
                          </span>
                          <span>
                            SGST {formatPercent(line.sgstRate)}{' '}
                            <b className="text-slate-900">{formatCurrency(line.sgst)}</b>
                          </span>
                        </>
                      )}
                      <span className="ml-auto">
                        Line total <b className="text-slate-900">{formatCurrency(line.total)}</b>
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="btn btn-ghost -mt-0.5 -mr-1 px-2 text-slate-400 hover:text-red-600"
                  aria-label={`Delete item ${i + 1}`}
                  title="Delete item"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          )
        })}
      </ol>

      <button type="button" onClick={() => append(emptyItem())} className="btn btn-secondary mt-3 w-full border-dashed">
        <Plus className="size-4" />
        Add Item
      </button>
    </Section>
  )
}
