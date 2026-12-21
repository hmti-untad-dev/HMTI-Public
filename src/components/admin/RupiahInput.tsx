'use client'

import { FieldDescription, FieldLabel, useField } from '@payloadcms/ui'
import type { NumberFieldClientProps } from 'payload'
import type { InputHTMLAttributes } from 'react'

const dots = new Intl.NumberFormat('id-ID')

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { value: string; onDigits: (digits: string) => void }

/** Isian rupiah: titik ribuan muncul saat mengetik, nilainya tetap angka polos ("150000"). */
export function RupiahInput({ value, onDigits, ...rest }: Props) {
  return (
    <div className="hm-rupiah">
      <span aria-hidden="true">Rp</span>
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        value={value ? dots.format(Number(value)) : ''}
        onChange={(e) => {
          const input = e.target
          // Titik ribuan bergeser saat angka disunting; kursor dijaga pada jumlah angka di sebelah kanannya.
          const right = input.value.slice(input.selectionStart ?? input.value.length).replace(/\D/g, '').length
          onDigits(input.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12))
          requestAnimationFrame(() => {
            let at = input.value.length
            for (let seen = 0; at > 0 && seen < right; at--) if (/\d/.test(input.value[at - 1])) seen++
            input.setSelectionRange(at, at)
          })
        }}
      />
    </div>
  )
}

/** Pengganti isian angka bawaan Payload untuk kolom rupiah. */
export function RupiahField({ field, path, readOnly }: NumberFieldClientProps) {
  const { value, setValue, showError, errorMessage, disabled } = useField<number | null>({ path })
  const id = `field-${path.replace(/\./g, '__')}`
  return (
    <div className="field-type number">
      <FieldLabel htmlFor={id} label={field.label} required={field.required} />
      <RupiahInput
        id={id}
        value={typeof value === 'number' ? String(value) : ''}
        onDigits={(d) => setValue(d === '' ? null : Number(d))}
        disabled={Boolean(readOnly || disabled)}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? `${id}-error` : undefined}
      />
      {showError && (
        <p className="hm-field-error" id={`${id}-error`}>
          {errorMessage}
        </p>
      )}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
