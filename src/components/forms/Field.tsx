'use client'

import { useId } from 'react'

type BaseProps = {
  label: string
  name: string
  required?: boolean
  error?: string
  hint?: string
}

const controlStyle: React.CSSProperties = {
  backgroundColor: 'transparent',
  borderBottom: '1px solid var(--rule-strong)',
  color: 'var(--text-primary)',
}

export function Field({
  label,
  name,
  required,
  error,
  hint,
  type = 'text',
  autoComplete,
  value,
  onChange,
}: BaseProps & {
  type?: string
  autoComplete?: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="eyebrow mb-3">
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-[48px] w-full py-2.5 text-[1rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
        style={{ ...controlStyle, borderBottomColor: error ? 'var(--accent)' : 'var(--rule-strong)' }}
      />
      {hint && !error ? (
        <p className="mt-2 text-[0.75rem]" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-2 text-[0.75rem]" style={{ color: 'var(--accent)' }}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function TextArea({
  label,
  name,
  required,
  error,
  rows = 5,
  value,
  onChange,
}: BaseProps & { rows?: number; value: string; onChange: (value: string) => void }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="eyebrow mb-3">
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full resize-y py-2.5 text-[1rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
        style={{ ...controlStyle, borderBottomColor: error ? 'var(--accent)' : 'var(--rule-strong)' }}
      />
      {error ? (
        <p id={errorId} className="mt-2 text-[0.75rem]" style={{ color: 'var(--accent)' }}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function Select({
  label,
  name,
  required,
  error,
  value,
  onChange,
  options,
}: BaseProps & { value: string; onChange: (value: string) => void; options: string[] }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="relative flex flex-col">
      <label htmlFor={id} className="eyebrow mb-3">
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      <select
        id={id}
        name={name}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-[48px] w-full appearance-none py-2.5 pr-8 text-[1rem] transition-[color,background-color,border-color] focus:border-b-[var(--accent)]"
        style={{ ...controlStyle, borderBottomColor: error ? 'var(--accent)' : 'var(--rule-strong)' }}
      >
        <option value="">Select…</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {/* appearance-none strips the OS chevron, which rendered in the
          browser's own metrics and was the one piece of system chrome left in
          a form where every other line is drawn by the site. */}
      <svg
        width="11"
        height="7"
        viewBox="0 0 11 7"
        fill="none"
        aria-hidden
        className="pointer-events-none absolute right-1 bottom-4"
        style={{ color: 'var(--text-muted)' }}
      >
        <path d="M1 1l4.5 4.5L10 1" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      {error ? (
        <p id={errorId} className="mt-2 text-[0.75rem]" style={{ color: 'var(--accent)' }}>
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Inline result banner. Announced politely rather than trapping focus. */
export function FormStatus({ status, message }: { status: 'idle' | 'ok' | 'error'; message: string }) {
  return (
    <div aria-live="polite" aria-atomic className="min-h-[1.5rem]">
      {status === 'idle' ? null : (
        <p
          className="flex items-start gap-2.5 border-l-2 py-2 pl-3 text-[0.875rem]"
          style={{
            borderColor: status === 'ok' ? 'var(--accent)' : 'var(--rule-strong)',
            color: status === 'ok' ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
        >
          {message}
        </p>
      )}
    </div>
  )
}
