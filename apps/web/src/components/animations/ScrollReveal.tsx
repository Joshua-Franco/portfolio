import type { ReactNode } from "react"
import { useScrollReveal } from "../../hooks/useScrollReveal"

interface Props {
  children: ReactNode
  className?: string
  as?: "section" | "div" | "article"
}

export default function ScrollReveal({
  children,
  className = "",
  as: Tag = "section",
}: Props) {
  const ref = useScrollReveal<HTMLDivElement>()

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
