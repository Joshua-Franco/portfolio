import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import Draggable from "gsap/Draggable"
import { projects } from "../data/projects"
import HeroScene from "../components/three/HeroScene"
import ScrollReveal from "../components/animations/ScrollReveal"
import FloatingParticles from "../components/animations/FloatingParticles"
import ScrollToTop from "../components/animations/ScrollToTop"

const techStack = [
  "React",
  "TypeScript",
  "Tauri",
  "Rust",
  "GSAP",
  "Three.js",
  "Tailwind CSS",
  "Vite",
  "pnpm",
  "Node.js",
  "Python",
]

export default function Home() {
  const featured = projects.filter((p) => p.featured)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)
  const buttonsRef = useRef<HTMLDivElement>(null)
  const techRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } })

    tl.fromTo(
      subtitleRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6 }
    )
      .to(titleRef.current, {
        duration: 1.6,
        scrambleText: {
          text: "Joshua Franco",
          chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
          revealDelay: 0.2,
          tweenLength: false,
        },
        ease: "power2.out",
      }, "-=0.2")
      .fromTo(
        descRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6 },
        "-=0.6"
      )
      .fromTo(
        buttonsRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5 },
        "-=0.2"
      )
  }, [])

  useEffect(() => {
    const el = techRef.current
    if (!el) return

    const draggable = Draggable.create(el, {
      type: "x",
      inertia: true,
      edgeResistance: 0.85,
      bounds: { minX: -(el.scrollWidth - el.parentElement!.clientWidth), maxX: 0 },
    })

    return () => {
      draggable.forEach((d) => d.kill())
    }
  }, [])

  useEffect(() => {
    const cards = document.querySelectorAll(".project-card")
    cards.forEach((card) => {
      card.addEventListener("mouseenter", () => {
        gsap.to(card, {
          physicsProps: {
            scale: { velocity: 0.03, acceleration: 0.1 },
          },
          duration: 0.3,
        })
      })
      card.addEventListener("mouseleave", () => {
        gsap.to(card, {
          scale: 1,
          duration: 0.4,
          ease: "elastic.out(1, 0.3)",
        })
      })
    })
  }, [])

  return (
    <div>
      <section className="relative flex min-h-[90vh] items-center justify-center overflow-hidden px-6">
        <HeroScene />
        <FloatingParticles />
        <div className="relative z-10 text-center">
          <p
            ref={subtitleRef}
            className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]"
          >
            Fullstack Developer
          </p>
          <h1
            ref={titleRef}
            className="text-5xl font-bold tracking-tight sm:text-7xl"
          >
            Joshua Franco
          </h1>
          <p
            ref={descRef}
            className="mx-auto mt-4 max-w-lg text-lg text-[var(--color-muted)]"
          >
            I build native applications with Tauri, modern web experiences, and
            AI-powered tools.
          </p>
          <div
            ref={buttonsRef}
            className="mt-8 flex items-center justify-center gap-4"
          >
            <Link
              to="/projects"
              className="rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition-all hover:bg-gray-200"
            >
              View Projects
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-[var(--color-border)] px-6 py-3 text-sm font-medium text-[var(--color-muted)] transition-all hover:border-white hover:text-white"
            >
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      <ScrollReveal>
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
            Featured
          </h2>
          <p className="mb-12 text-3xl font-bold">Recent Projects</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((project) => (
              <Link
                key={project.slug}
                to={`/projects/${project.slug}`}
                className="project-card group rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 transition-all hover:border-[var(--color-accent)]"
              >
                <div className="mb-4 flex h-40 items-center justify-center rounded-xl bg-[var(--color-surface)]">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <span className="text-4xl text-[var(--color-muted)]">🖥</span>
                  )}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{project.title}</h3>
                <p className="mb-4 text-sm text-[var(--color-muted)]">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--color-surface)] px-3 py-1 text-xs text-[var(--color-muted)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
            Technologies
          </h2>
          <p className="mb-12 text-3xl font-bold">Main Stack</p>
          <div className="tech-stack-wrapper overflow-hidden">
            <div
              ref={techRef}
              className="flex cursor-grab gap-4 active:cursor-grabbing"
            >
              {techStack.concat(techStack).map((tech, i) => (
                <span
                  key={`${tech}-${i}`}
                  className="shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-5 py-3 text-sm font-medium transition-all hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] select-none"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
            Contact
          </p>
          <h2 className="mb-4 text-3xl font-bold">Let's Work Together?</h2>
          <p className="mx-auto mb-8 max-w-md text-[var(--color-muted)]">
            I'm open to collaborations, freelance projects, and job opportunities.
          </p>
          <Link
            to="/contact"
            className="inline-block rounded-xl bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-gray-200"
          >
            Write Me
          </Link>
        </div>
      </ScrollReveal>

      <ScrollToTop />
    </div>
  )
}
