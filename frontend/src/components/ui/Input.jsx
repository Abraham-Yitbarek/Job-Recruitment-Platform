
import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  {
    label,
    name,
    type = 'text',
    placeholder,
    error,
    hint,
    required = false,
    disabled = false,
    className = '',
    ...props
  },
  ref,
) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={name}
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <input
        ref={ref}
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${name}-error` : hint ? `${name}-hint` : undefined
        }
        className={`
          w-full rounded-lg border bg-white px-4 py-3 text-sm text-slate-900
          placeholder:text-slate-400
          outline-none transition
          focus:border-blue-500 focus:ring-2 focus:ring-blue-100
          disabled:cursor-not-allowed disabled:bg-slate-100
          ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
              : 'border-slate-300'
          }
          ${className}
        `}
        {...props}
      />

      {error && (
        <p
          id={`${name}-error`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${name}-hint`}
          className="mt-1.5 text-xs text-slate-500"
        >
          {hint}
        </p>
      )}
    </div>
  )
})

export default Input