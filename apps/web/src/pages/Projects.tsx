import { Link } from "react-router-dom"
import { projects } from "../data/projects"
import ScrollReveal from "../components/animations/ScrollReveal"

export default function Projects() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
        Portfolio
      </p>
      <h1 className="mb-12 text-4xl font-bold">All Projects</h1>
      <ScrollReveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.slug}
              to={`/projects/${project.slug}`}
              className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 transition-all hover:border-[var(--color-accent)]"
            >
              <div className="mb-4 flex h-40 items-center justify-center rounded-xl bg-[var(--color-surface)]">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <span className="text-4xl text-[var(--color-muted)]">
                    🖥
                  </span>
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
      </ScrollReveal>
    </div>
  )
}
