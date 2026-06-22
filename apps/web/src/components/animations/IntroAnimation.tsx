import { useEffect, useRef, useState } from "react"
import gsap from "gsap"

const message = "Hello, I'm Nermutrux. your personal assistant, how can I help you today?"

interface Props {
  onComplete: () => void
}

export default function IntroAnimation({ onComplete }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const [displayed, setDisplayed] = useState("")

  useEffect(() => {
    let i = 0
    let timeout: ReturnType<typeof setTimeout>

    function typeNext() {
      if (i < message.length) {
        setDisplayed(message.slice(0, i + 1))
        i++
        timeout = setTimeout(typeNext, 50 + Math.random() * 30)
      } else {
        timeout = setTimeout(() => {
          gsap.to(overlayRef.current, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.inOut",
            onComplete: () => onCompleteRef.current(),
          })
        }, 1500)
      }
    }

    timeout = setTimeout(typeNext, 600)

    return () => clearTimeout(timeout)
  }, [])

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
    >
      <div className="flex items-start max-w-4xl px-6">
        <span className="text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-tight">
          {displayed}
        </span>
      </div>
    </div>
  )
}
