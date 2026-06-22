import { useParams, Link } from "react-router-dom"
import { projects } from "../data/projects"

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  if (!project) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="mb-4 text-4xl font-bold">Project Not Found</h1>
        <Link
          to="/projects"
          className="text-[var(--color-accent)] hover:underline"
        >
          ← Back to projects
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-24">
      <Link
        to="/projects"
        className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-white transition-colors"
      >
        ← Back to projects
      </Link>
      <div className="mb-8 flex h-60 items-center justify-center rounded-2xl bg-[var(--color-card)]">
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            className="h-full w-full rounded-2xl object-cover"
          />
        ) : (
          <span className="text-6xl text-[var(--color-muted)]">🖥</span>
        )}
      </div>
      <h1 className="mb-2 text-4xl font-bold">{project.title}</h1>
      <div className="mb-6 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs text-[var(--color-muted)]"
          >
            {tag}
          </span>
        ))}
      </div>
      <p className="mb-8 text-lg leading-relaxed text-[var(--color-muted)]">
        {project.longDescription}
      </p>
      <a
        href={project.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-medium text-black transition-all hover:bg-gray-200"
      >
        View on GitHub →
      </a>
    </div>
  )
}
