'use client'

import { useRef, useState } from 'react'
import { site } from '@content/site'
import { Field, FormStatus, Select, TextArea } from './Field'

const ACCEPT = ['.pdf', '.doc', '.docx']
const MAX_BYTES = 5 * 1024 * 1024

type Values = {
  name: string
  email: string
  mobile: string
  organization: string
  job_title: string
  message: string
}

const EMPTY: Values = { name: '', email: '', mobile: '', organization: '', job_title: '', message: '' }

/**
 * Multipart application, posted to the same /api/apply endpoint the current
 * site uses. The résumé is validated client-side for type and size before
 * upload, and the result is announced inline — no modal.
 */
export function ApplyForm({ roles, initialRole = '' }: { roles: string[]; initialRole?: string }) {
  const [values, setValues] = useState<Values>({ ...EMPTY, job_title: initialRole })
  const [errors, setErrors] = useState<Partial<Record<keyof Values | 'resume', string>>>({})
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const [fileName, setFileName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function set(key: keyof Values) {
    return (value: string) => {
      setValues((v) => ({ ...v, [key]: value }))
      setErrors((e) => ({ ...e, [key]: undefined }))
    }
  }

  function validate(file: File | undefined): boolean {
    const next: Partial<Record<keyof Values | 'resume', string>> = {}
    if (!values.name.trim()) next.name = 'Please tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = 'Enter a valid email address.'
    if (!/^[\d\s+()-]{7,}$/.test(values.mobile.trim())) next.mobile = 'Enter a contact number we can reach you on.'
    if (!values.job_title) next.job_title = 'Choose the role you are applying for.'

    if (!file) {
      next.resume = 'Attach your CV.'
    } else {
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
      if (!ACCEPT.includes(ext)) next.resume = `Use one of: ${ACCEPT.join(', ')}.`
      else if (file.size > MAX_BYTES) next.resume = 'That file is over 5 MB — please compress it.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('idle')

    const file = fileRef.current?.files?.[0]
    if (!validate(file)) {
      setStatus('error')
      setMessage('Please correct the highlighted fields.')
      return
    }

    const form = new FormData()
    for (const [key, value] of Object.entries(values)) form.append(key, value)
    form.append('resume', file!)

    setPending(true)
    try {
      const res = await fetch(`${site.api}/api/apply`, { method: 'POST', body: form })
      const body = (await res.text()).trim().replace(/^"|"$/g, '')
      if (!res.ok || body !== 'success') throw new Error(body || `HTTP ${res.status}`)

      setValues({ ...EMPTY, job_title: initialRole })
      setFileName('')
      if (fileRef.current) fileRef.current.value = ''
      setStatus('ok')
      setMessage('Application received. Our team will be in touch if there is a fit.')
    } catch {
      setStatus('error')
      setMessage('We could not submit that just now. Please email your CV to vamsi@info-sight.net.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <Field label="Full name" name="name" required autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <Field label="Email" name="email" type="email" required autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <Field label="Mobile" name="mobile" type="tel" required autoComplete="tel" value={values.mobile} onChange={set('mobile')} error={errors.mobile} />
        <Field
          label="Current organisation"
          name="organization"
          autoComplete="organization"
          value={values.organization}
          onChange={set('organization')}
          error={errors.organization}
        />
      </div>

      <Select label="Applying for" name="job_title" required options={roles} value={values.job_title} onChange={set('job_title')} error={errors.job_title} />

      <TextArea label="Message" name="message" rows={5} value={values.message} onChange={set('message')} error={errors.message} />

      <div className="flex flex-col">
        <label htmlFor="resume" className="eyebrow mb-2">
          CV <span aria-hidden>*</span>
        </label>
        <input
          ref={fileRef}
          id="resume"
          name="resume"
          type="file"
          accept={ACCEPT.join(',')}
          required
          onChange={(e) => {
            setFileName(e.target.files?.[0]?.name ?? '')
            setErrors((prev) => ({ ...prev, resume: undefined }))
          }}
          aria-invalid={errors.resume ? true : undefined}
          aria-describedby={errors.resume ? 'resume-error' : 'resume-hint'}
          /* text-transparent hides the browser's own "No file chosen" string,
             which rendered in system metrics beside a button the site had
             already drawn. Nothing is lost: the chosen filename is reported in
             the hint below, and ::file-selector-button keeps its own colour. */
          className="min-h-[48px] w-full cursor-pointer py-2.5 text-[0.875rem] text-transparent file:mr-4 file:min-h-[38px] file:cursor-pointer file:border file:bg-transparent file:px-4 file:text-[0.75rem] file:tracking-[0.08em] file:uppercase file:text-[var(--text-primary)]"
          style={{
            borderBottom: `1px solid ${errors.resume ? 'var(--accent)' : 'var(--rule-strong)'}`,
          }}
        />
        {errors.resume ? (
          <p id="resume-error" className="mt-2 text-[0.75rem]" style={{ color: 'var(--accent)' }}>
            {errors.resume}
          </p>
        ) : (
          <p id="resume-hint" className="meta mt-2">
            {fileName ? `Attached: ${fileName}` : `PDF or Word, up to 5 MB.`}
          </p>
        )}
      </div>

      <FormStatus status={status} message={message} />

      <button type="submit" className="btn btn-primary self-start" disabled={pending}>
        {pending ? 'Submitting…' : 'Submit Application'}
      </button>
    </form>
  )
}
