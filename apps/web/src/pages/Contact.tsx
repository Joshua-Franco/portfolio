import type { FormEvent } from "react"
import ScrollReveal from "../components/animations/ScrollReveal"

export default function Contact() {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = form.get("name")
    const email = form.get("email")
    const message = form.get("message")
    window.location.href = `mailto:joshua@example.com?subject=Portfolio Contact - ${name}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`
  }

  return (
    <ScrollReveal as="div">
      <div className="mx-auto max-w-4xl px-6 py-24">
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          Contact
        </p>
        <h1 className="mb-4 text-4xl font-bold">Let's Talk</h1>
        <p className="mb-12 max-w-lg text-lg text-[var(--color-muted)]">
          Got a project in mind, a job opportunity, or just want to say hi?
          I'm one message away.
        </p>
        <div className="grid gap-12 lg:grid-cols-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-white outline-none transition-all focus:border-[var(--color-accent)]"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-white outline-none transition-all focus:border-[var(--color-accent)]"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label htmlFor="message" className="mb-2 block text-sm font-medium">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={5}
                className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-white outline-none transition-all focus:border-[var(--color-accent)]"
                placeholder="Write your message..."
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-gray-200"
            >
              Send Message
            </button>
          </form>
          <div className="space-y-8">
            <div>
              <h3 className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
                Social
              </h3>
              <div className="space-y-3">
                <a
                  href="https://github.com/Joshua-Franco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[var(--color-muted)] transition-colors hover:text-white"
                >
                  <span className="text-lg">→</span>
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/joshua-franco-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[var(--color-muted)] transition-colors hover:text-white"
                >
                  <span className="text-lg">→</span>
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScrollReveal>
  )
}
