'use client'

import { useState } from 'react'
import { site } from '@content/site'
import { Field, FormStatus, TextArea } from './Field'

type Values = { name: string; email: string; organization: string; subject: string; message: string }

const EMPTY: Values = { name: '', email: '', organization: '', subject: '', message: '' }

/**
 * Posts the exact JSON shape the existing backend expects
 * ({name, email, organization, subject, message}) and treats the literal
 * string "success" as the success signal, matching the current site's
 * contract so nothing has to change server-side.
 */
export function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({})
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  function set(key: keyof Values) {
    return (value: string) => {
      setValues((v) => ({ ...v, [key]: value }))
      setErrors((e) => ({ ...e, [key]: undefined }))
    }
  }

  function validate(): boolean {
    const next: Partial<Record<keyof Values, string>> = {}
    if (!values.name.trim()) next.name = 'Please tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = 'Enter a valid email address.'
    if (!values.subject.trim()) next.subject = 'A short subject helps us route your enquiry.'
    if (values.message.trim().length < 10) next.message = 'Please add a little more detail.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('idle')
    if (!validate()) {
      setStatus('error')
      setMessage('Please correct the highlighted fields.')
      return
    }

    setPending(true)
    try {
      const res = await fetch(`${site.api}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const body = (await res.text()).trim().replace(/^"|"$/g, '')
      if (!res.ok || body !== 'success') throw new Error(body || `HTTP ${res.status}`)

      setValues(EMPTY)
      setStatus('ok')
      setMessage('Thank you — your enquiry has reached us. We will be in touch shortly.')
    } catch {
      setStatus('error')
      setMessage(
        `We could not send that just now. Please email us directly at ${'suresh@info-sight.net'} and we will pick it up.`,
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
        />
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <Field
          label="Organisation"
          name="organization"
          autoComplete="organization"
          value={values.organization}
          onChange={set('organization')}
          error={errors.organization}
        />
        <Field label="Subject" name="subject" required value={values.subject} onChange={set('subject')} error={errors.subject} />
      </div>

      <TextArea label="Message" name="message" required rows={6} value={values.message} onChange={set('message')} error={errors.message} />

      <FormStatus status={status} message={message} />

      <button type="submit" className="btn btn-primary self-start" disabled={pending}>
        {pending ? 'Sending…' : 'Start a Conversation'}
      </button>
    </form>
  )
}
