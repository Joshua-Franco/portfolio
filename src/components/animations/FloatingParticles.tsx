import { useEffect, useRef } from "react"
import gsap from "gsap"

export default function FloatingParticles() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const particles: HTMLDivElement[] = []
    const colors = ["#ffffff", "#cccccc", "#999999", "#666666"]

    for (let i = 0; i < 15; i++) {
      const el = document.createElement("div")
      const size = Math.random() * 6 + 2
      el.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: ${colors[i % colors.length]};
        opacity: ${Math.random() * 0.3 + 0.1};
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        pointer-events: none;
      `
      container.appendChild(el)
      particles.push(el)

      gsap.to(el, {
        physics2D: {
          velocity: Math.random() * 30 + 10,
          angle: Math.random() * 360,
          gravity: Math.random() * 5 + 2,
        },
        duration: "random(3, 6)",
        repeat: -1,
        yoyo: true,
        ease: "none",
      })
    }

    return () => {
      particles.forEach((el) => {
        gsap.killTweensOf(el)
        el.remove()
      })
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    />
  )
}
