import { useState, type FormEvent } from 'react'
import { CONTACT, whatsappUrl } from '@/data/site'
import { Reveal, SectionHeading } from './Reveal'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'

const TOPICS = ['A question about an order', 'Bulk or gifting order', 'Stocking Foxbowl in my store', 'Feedback', 'Something else']

/**
 * Contact form + WhatsApp + map placeholder.
 * No backend yet: sending opens WhatsApp with the message filled in, so nothing gets lost.
 * TODO(client/dev): swap `send` for an email/form service once one is chosen.
 */
export function Contact() {
  const [sent, setSent] = useState(false)

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const d = new FormData(form)
    const text = `Hi Foxbowl, I'm ${d.get('name')} (${d.get('reach')}).\nTopic: ${d.get('topic')}\n\n${d.get('message')}`
    window.open(whatsappUrl(text), '_blank', 'noopener')
    setSent(true)
  }

  const field = 'mt-2 w-full rounded-2xl bg-cream-50 px-4 py-3.5 text-ink ring-1 ring-line outline-none transition-shadow placeholder:text-ink-soft/50 focus:ring-2 focus:ring-fox-500'

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-cream-200/60 py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeading id="contact-title" eyebrow="Contact" title={<>Let’s talk <em className="text-fox-600">makhana</em>.</>} intro="Orders, bulk and gifting, stocking Foxbowl in your store, or just a flavour you would love us to make." />
          <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3">
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-[#0b3d1f] hover:bg-[#1fbe5b]">
              <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
            </a>
            <a href={`mailto:${CONTACT.email}`} className="btn btn-ghost">
              {CONTACT.email}
            </a>
          </Reveal>

          {/* map placeholder (TODO(client): address, then a real map embed) */}
          <Reveal delay={0.15} className="relative mt-10 aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-cream-300/60 ring-1 ring-line">
            <div
              aria-hidden
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  'linear-gradient(var(--color-cream-100) 1px, transparent 1px), linear-gradient(90deg, var(--color-cream-100) 1px, transparent 1px), radial-gradient(ellipse 40% 30% at 30% 60%, rgba(95,143,58,0.25), transparent 70%), radial-gradient(ellipse 35% 25% at 72% 35%, rgba(90,110,120,0.25), transparent 70%)',
                backgroundSize: '36px 36px, 36px 36px, 100% 100%, 100% 100%',
              }}
            />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
              <span aria-hidden className="block h-11 w-11 -rotate-45 rounded-[50%_50%_50%_0] bg-fox-500 shadow-[0_10px_20px_-8px_rgba(92,52,39,0.6)]" />
            </div>
            <p className="absolute inset-x-0 bottom-5 text-center text-sm font-medium text-cocoa-700">
              {CONTACT.location} · map coming soon
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <form onSubmit={send} className="rounded-[1.75rem] bg-cream-50/70 p-6 ring-1 ring-line md:p-9" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Your name
                <input name="name" required autoComplete="name" className={field} placeholder="Full name" />
              </label>
              <label className="block text-sm font-medium">
                Phone or email
                <input name="reach" required autoComplete="email" className={field} placeholder="So we can reply" />
              </label>
            </div>
            <label className="mt-5 block text-sm font-medium">
              What is it about?
              <select name="topic" className={field} defaultValue={TOPICS[0]}>
                {TOPICS.map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="mt-5 block text-sm font-medium">
              Message
              <textarea name="message" required rows={5} className={`${field} resize-y`} placeholder="Tell us a little more…" />
            </label>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-primary">
                Send message
              </button>
              <p className="text-sm text-ink-soft" aria-live="polite">
                {sent ? 'WhatsApp opened with your message. Just tap send.' : 'Opens WhatsApp with your message ready to send.'}
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
