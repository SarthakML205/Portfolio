"use client"

import { useState, type FormEvent } from "react"

export function ContactForm({ email }: { email: string }) {
  const [name, setName] = useState("")
  const [from, setFrom] = useState("")
  const [message, setMessage] = useState("")

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const subject = `Portfolio note from ${name}`
    const body = `${message}\n\n— ${name}\n${from}`
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const fieldClass =
    "w-full border border-line bg-surface px-3 py-2.5 text-ink"

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-sm" htmlFor="contact-name">
        Name
        <input
          id="contact-name"
          name="name"
          required
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm" htmlFor="contact-email">
        Email
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm" htmlFor="contact-message">
        Message
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={fieldClass}
        />
      </label>
      <div>
        <button
          type="submit"
          className="inline-flex items-center justify-center bg-burgundy px-5 py-2.5 text-sm font-medium text-hero-ink transition-colors hover:bg-burgundy-deep"
        >
          Compose email
        </button>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          This opens your email app with the note addressed to {email}. Nothing is stored on this site.
        </p>
      </div>
    </form>
  )
}
