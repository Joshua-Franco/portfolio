import { useEffect, useRef } from "react"
import * as THREE from "three"

interface Props {
  active: boolean
}

export default function VoiceOrbeSpeaking({ active }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const w = container.clientWidth
    const h = container.clientHeight
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100)
    camera.position.set(0, 0, 3)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(w, h)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    const count = 5000
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const basePos = new Float32Array(count * 3)
    const radii = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 0.4 + Math.random() * 1.0
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
      basePos[i * 3] = pos[i * 3]
      basePos[i * 3 + 1] = pos[i * 3 + 1]
      basePos[i * 3 + 2] = pos[i * 3 + 2]
      radii[i] = r
      phases[i] = Math.random() * Math.PI * 2
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3))

    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.02,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })

    const particles = new THREE.Points(geo, mat)
    scene.add(particles)

    const posAttr = geo.attributes.position as THREE.BufferAttribute

    function onResize() {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener("resize", onResize)

    function animate() {
      requestAnimationFrame(animate)
      const isActive = activeRef.current
      const t = Date.now() * 0.001
      const speed = isActive ? 1 : 0.2

      const arr = posAttr.array as Float32Array
      for (let i = 0; i < count; i++) {
        const r = radii[i]
        const phase = phases[i]
        const waveAmplitude = isActive ? 0.08 : 0.02
        const waveFreq = isActive ? 3 : 1.5
        const expansion = Math.sin(t * waveFreq * speed - r * 4 + phase) * waveAmplitude * (1 - r * 0.3) + 1
        arr[i * 3] = basePos[i * 3] * expansion
        arr[i * 3 + 1] = basePos[i * 3 + 1] * expansion
        arr[i * 3 + 2] = basePos[i * 3 + 2] * expansion
      }
      posAttr.needsUpdate = true

      mat.opacity = isActive ? 0.6 + Math.sin(t * 2) * 0.15 : 0.65 + Math.sin(t * 0.5) * 0.1

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.removeEventListener("resize", onResize)
      container.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [])

  return <div ref={containerRef} className="absolute inset-0" />
}
