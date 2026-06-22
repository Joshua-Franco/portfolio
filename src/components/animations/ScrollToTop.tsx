import { useEffect, useRef } from "react"
import gsap from "gsap"

export default function ScrollToTop() {
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const btn = btnRef.current
    if (!btn) return

    gsap.set(btn, { opacity: 0, scale: 0.8 })

    const showAnim = gsap.to(btn, {
      opacity: 1,
      scale: 1,
      duration: 0.3,
      ease: "power2.out",
      paused: true,
    })

    const handleScroll = () => {
      showAnim.reversed(window.scrollY < 400)
    }

    window.addEventListener("scroll", handleScroll)

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleClick = () => {
    gsap.to(window, {
      duration: 1,
      scrollTo: { y: 0 },
      ease: "power3.inOut",
    })
  }

  return (
    <button
      ref={btnRef}
      onClick={handleClick}
      className="fixed bottom-8 right-8 z-50 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-black shadow-lg shadow-white/10 transition-all hover:bg-gray-200"
      aria-label="Scroll to top"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m18 15-6-6-6 6" />
      </svg>
    </button>
  )
}
