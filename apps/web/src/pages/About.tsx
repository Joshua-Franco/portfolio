import { useEffect, useRef } from "react"
import gsap from "gsap"
import ScrollReveal from "../components/animations/ScrollReveal"

const skillCategories = [
  {
    name: "Frontend",
    skills: [
      { name: "React / Next.js", level: 90 },
      { name: "TypeScript", level: 90 },
      { name: "Vue.js / Nuxt.js", level: 75 },
      { name: "Tailwind CSS", level: 90 },
      { name: "GSAP / Three.js", level: 85 },
      { name: "HTML5 / CSS3 / SCSS", level: 95 },
    ],
  },
  {
    name: "Backend & API",
    skills: [
      { name: "Go", level: 70 },
      { name: "Rust", level: 80 },
      { name: "Node.js / Express", level: 85 },
      { name: "Python", level: 75 },
      { name: "REST / GraphQL / gRPC", level: 80 },
    ],
  },
  {
    name: "Desktop & Mobile",
    skills: [
      { name: "Tauri", level: 85 },
      { name: "Electron", level: 75 },
      { name: "C++ / Qt / CMake", level: 65 },
      { name: "Kotlin / Jetpack Compose", level: 70 },
      { name: "Android NDK", level: 60 },
    ],
  },
  {
    name: "AI & Databases",
    skills: [
      { name: "Ollama / Local LLMs", level: 80 },
      { name: "MCP / AI Agents", level: 75 },
      { name: "PostgreSQL / SQLite", level: 80 },
      { name: "MongoDB", level: 70 },
      { name: "Docker / WSL", level: 80 },
    ],
  },
]

export default function About() {
  const skillsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bars = skillsRef.current?.querySelectorAll(".skill-bar-fill")
    if (!bars) return

    bars.forEach((bar) => {
      const width = bar.getAttribute("data-width") || "0%"
      gsap.set(bar, { width: "0%" })
      gsap.to(bar, {
        width,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: bar,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      })
    })
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      {/* Header */}
      <ScrollReveal as="div">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          <span>CV</span>
        </div>
        <h1 className="text-4xl font-bold sm:text-5xl">Joshua Franco</h1>
        <p className="mt-2 text-lg text-[var(--color-muted)]">
          Junior Multi-Platform & AI Engineer
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <a
            href="https://github.com/Joshua-Franco"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-accent)] hover:underline"
          >
            github.com/Joshua-Franco
          </a>
          <a
            href="https://www.linkedin.com/in/joshua-franco-dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--color-accent)] hover:underline"
          >
            linkedin.com/in/joshua-franco-dev
          </a>
        </div>
      </ScrollReveal>

      {/* Professional Summary */}
      <ScrollReveal as="div">
        <h2 className="mb-6 mt-16 text-2xl font-bold">
          Professional Summary
        </h2>
        <div className="space-y-4 text-lg leading-relaxed text-[var(--color-muted)]">
          <p>
            Highly motivated and versatile 18-year-old Self-Taught Developer
            with a solid foundation in multi-platform development built through
            intense dedication since 2023. Experienced in building modern
            Frontend interfaces, robust Backend systems, Desktop applications,
            and Android solutions.
          </p>
          <p>
            Driven by continuous learning, currently adopting advanced
            environments like WSL (Linux) and maintaining strong up-to-date
            knowledge of cutting-edge AI tools like Claude Code. Proficient in
            English (B2) and native in Spanish, ready to bring adaptability,
            high energy, and clean code to remote engineering teams.
          </p>
        </div>
      </ScrollReveal>

      {/* Technical Skills */}
      <ScrollReveal as="div">
        <h2 className="mb-6 mt-16 text-2xl font-bold">Technical Skills</h2>
        <div ref={skillsRef} className="space-y-10">
          {skillCategories.map((cat) => (
            <div key={cat.name}>
              <h3 className="mb-4 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
                {cat.name}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {cat.skills.map((skill) => (
                  <div key={skill.name}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium">{skill.name}</span>
                      <span className="text-[var(--color-muted)]">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--color-card)]">
                      <div
                        className="skill-bar-fill h-full rounded-full bg-[var(--color-accent)]"
                        data-width={`${skill.level}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Personal Projects */}
      <ScrollReveal as="div">
        <h2 className="mb-6 mt-16 text-2xl font-bold">Personal Projects</h2>
        <div className="space-y-8">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
            <h3 className="text-lg font-semibold">
              ai-agent-tauri — Desktop AI Client
            </h3>
            <p className="mb-3 mt-1 text-sm text-[var(--color-accent)]">
              Tauri, Rust, TypeScript, Vite, Ollama, Fish Audio
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--color-muted)]">
              <li>
                Designed and built a modern native desktop UI featuring an
                interactive chat workspace, robust chat history management, and
                a real-time voice interaction mode.
              </li>
              <li>
                Engineered the frontend to interface with local LLMs (Hermes
                model via Ollama) and speech synthesis pipelines using the Fish
                Audio API (utilizing the Jarvis voice model).
              </li>
              <li>
                Implemented a secure "Bring Your Own Key" (BYOK) architecture,
                shifting API consumption costs entirely to the end-user rather
                than the developer.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
            <h3 className="text-lg font-semibold">
              VideoX — Desktop Video Downloader
            </h3>
            <p className="mb-3 mt-1 text-sm text-[var(--color-accent)]">
              Tauri, Rust, TypeScript, Vite, yt-dlp
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--color-muted)]">
              <li>
                Developed a high-performance desktop application for Windows 11
                designed to download YouTube videos seamlessly.
              </li>
              <li>
                Integrated the yt-dlp CLI core with a Tauri and Rust backend to
                handle concurrent video streams and file system operations
                efficiently.
              </li>
              <li>
                Built a modern, lightweight frontend interface using TypeScript,
                Vite, and Tailwind CSS, featuring download progress bars and
                quality selection.
              </li>
            </ul>
          </div>
        </div>
      </ScrollReveal>

      {/* Education */}
      <ScrollReveal as="div">
        <h2 className="mb-6 mt-16 text-2xl font-bold">
          Education & Certifications
        </h2>
        <div className="space-y-6">
          <div className="border-l-2 border-[var(--color-accent)] pl-6">
            <h3 className="text-lg font-semibold">
              Self-Taught Software Engineer
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--color-muted)]">
              <li>
                <span className="font-medium text-white">freeCodeCamp</span> (In
                Progress): Completing intensive tracks in Responsive Web Design,
                JavaScript Algorithms, and Front End Development Libraries.
              </li>
              <li>
                <span className="font-medium text-white">Coursera</span> (In
                Progress): Specialized coursework in Computer Science
                fundamentals, Backend Architecture, and Mobile Application
                Development.
              </li>
            </ul>
          </div>
        </div>
      </ScrollReveal>
    </div>
  )
}
