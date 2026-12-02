import { useRef, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { readImageFile } from '../utils/image'

interface ImageUploadProps {
  id: string
  value: string
  onChange: (dataUrl: string) => void
  label: string
  maxW?: number
  maxH?: number
}

export function ImageUpload({ id, value, onChange, label, maxW, maxH }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError('')
    try {
      onChange(await readImageFile(file, maxW, maxH))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load image')
    }
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <div
        className="flex items-center gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 p-2"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          void handleFile(e.dataTransfer.files?.[0])
        }}
      >
        <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-white">
          {value ? (
            <img src={value} alt={label} className="max-h-full max-w-full object-contain" />
          ) : (
            <ImagePlus className="size-5 text-slate-300" />
          )}
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => inputRef.current?.click()}>
            <Upload className="size-3.5" />
            {value ? 'Replace' : 'Upload'}
          </button>
          {value && (
            <button type="button" className="btn btn-ghost text-red-600" onClick={() => onChange('')}>
              <Trash2 className="size-3.5" />
              Remove
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
