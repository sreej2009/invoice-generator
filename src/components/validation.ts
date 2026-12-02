/** GSTIN is optional, but when entered it must look like a GSTIN (15 chars, starts with state code). */
export const GSTIN_RULE = {
  setValueAs: (v: string) => (v ?? '').toUpperCase().trim(),
  validate: (v: string) => !v || /^[0-9]{2}[A-Z0-9]{13}$/.test(v) || 'GSTIN must be 15 characters, e.g. 33ABAFN0838J1ZF',
}
