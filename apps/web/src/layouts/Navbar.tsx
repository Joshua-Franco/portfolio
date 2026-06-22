import { useState } from "react"
import { Link, useLocation } from "react-router-dom"

const links = [
  { to: "/", label: "Home" },
  { to: "/aiagent", label: "AI Agent" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
]

export default function Navbar() {
  const location = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2"
        >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-black transition-all group-hover:shadow-lg group-hover:shadow-white/30">
            J
          </span>
          <span className="text-lg font-bold tracking-tight text-white transition-colors group-hover:text-[var(--color-accent)]">
            Joshua Franco
          </span>
        </Link>

        {/* Desktop */}
        <ul className="hidden items-center gap-1 sm:flex">
          {links.map((link) => {
            const isActive = location.pathname === link.to
            return (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? "text-[var(--color-accent)]"
                      : "text-[var(--color-muted)]"
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-0 rounded-xl bg-[var(--color-accent)]/10" />
                  )}
                  <span className="relative z-10 transition-colors hover:text-white">
                    {link.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Mobile hamburger */}
        <button
          className="flex flex-col gap-1.5 sm:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <span
            className={`h-0.5 w-6 rounded-full bg-white transition-all ${open ? "translate-y-2 rotate-45" : ""}`}
          />
          <span
            className={`h-0.5 w-6 rounded-full bg-white transition-all ${open ? "opacity-0" : ""}`}
          />
          <span
            className={`h-0.5 w-6 rounded-full bg-white transition-all ${open ? "-translate-y-2 -rotate-45" : ""}`}
          />
        </button>

        {/* Mobile menu */}
        {open && (
          <ul className="absolute left-0 right-0 top-full flex flex-col gap-1 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 p-4 backdrop-blur-xl sm:hidden">
            {links.map((link) => {
              const isActive = location.pathname === link.to
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                        : "text-[var(--color-muted)] hover:bg-[var(--color-card)] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </nav>
  )
}
