import { forwardRef, type SelectHTMLAttributes } from 'react'
import { INDIAN_STATES } from '../data/states'

type Props = SelectHTMLAttributes<HTMLSelectElement> & { withCodes?: boolean; placeholder?: string }

export const StateSelect = forwardRef<HTMLSelectElement, Props>(function StateSelect(
  { withCodes, placeholder = 'Select state', ...rest },
  ref,
) {
  return (
    <select ref={ref} className="field-input" {...rest}>
      <option value="">{placeholder}</option>
      {INDIAN_STATES.map((s) => (
        <option key={s.code} value={s.name}>
          {withCodes ? `${s.name} (${s.code})` : s.name}
        </option>
      ))}
    </select>
  )
})
