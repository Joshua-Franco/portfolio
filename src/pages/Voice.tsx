import { useState, useCallback, useRef, useEffect } from "react"
import VoiceOrbe from "../components/three/VoiceOrbe"
import VoiceOrbeThinking from "../components/three/VoiceOrbeThinking"
import VoiceOrbeSpeaking from "../components/three/VoiceOrbeSpeaking"

type OrbeMode = "idle" | "listening" | "thinking" | "speaking"

export default function Voice() {
  const [mode, setMode] = useState<OrbeMode>("idle")
  const streamRef = useRef<MediaStream | null>(null)

  const toggleMic = useCallback(async () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setMode("idle")
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      setMode("listening")
    } catch {
      setMode("idle")
    }
  }, [])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black">
      {mode === "thinking" ? (
        <VoiceOrbeThinking active />
      ) : mode === "speaking" ? (
        <VoiceOrbeSpeaking active />
      ) : (
        <VoiceOrbe active={mode === "listening"} />
      )}

      {/* Mic button */}
        <button
          onClick={toggleMic}
          className={`absolute bottom-12 left-1/2 z-10 -translate-x-1/2 flex items-center justify-center rounded-full border-2 p-5 transition-all duration-300 ${
            mode === "listening"
              ? "scale-110 border-white bg-white shadow-[0_0_40px_rgba(255,255,255,0.4)]"
              : "border-white/30 bg-transparent hover:border-white/60"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke={mode === "listening" ? "black" : "white"}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8 transition-all"
          >
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="22" />
          </svg>
        </button>
    </div>
  )
}
