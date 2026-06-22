import { useEffect, useRef } from "react"
import gsap from "gsap"

export function useScrollReveal<T extends HTMLElement>(
  options?: gsap.TweenVars
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    gsap.fromTo(
      el,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
        ...options,
      }
    )
  }, [options])

  return ref
}
