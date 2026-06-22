import { useEffect, useRef } from "react"
import * as THREE from "three"

interface Props {
  active: boolean
}

export default function VoiceOrbeThinking({ active }: Props) {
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

    const count = 6000
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const baseR = new Float32Array(count)
    const baseTheta = new Float32Array(count)
    const armOffsets = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const arm = Math.floor(Math.random() * 4)
      const r = Math.pow(Math.random(), 0.5) * 1.4
      const spiralAngle = r * 5
      const spread = (1 - r * 0.6) * 0.15
      const theta = spiralAngle + (arm * Math.PI) / 2 + (Math.random() - 0.5) * spread
      const phi = (Math.random() - 0.5) * 0.6
      const yOffset = (Math.random() - 0.5) * 0.15

      pos[i * 3] = r * Math.cos(theta)
      pos[i * 3 + 1] = yOffset + phi * r * 0.5
      pos[i * 3 + 2] = r * Math.sin(theta)
      baseR[i] = r
      baseTheta[i] = theta
      armOffsets[i] = Math.random() * Math.PI * 2
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3))

    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.02,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })

    const particles = new THREE.Points(geo, mat)
    scene.add(particles)

    const posAttr = geo.attributes.position as THREE.BufferAttribute
    const origPos = new Float32Array(posAttr.array)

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
      const speed = isActive ? 1 : 0.3

      particles.rotation.y += 0.005 * speed

      const arr = posAttr.array as Float32Array
      for (let i = 0; i < count; i++) {
        const r = baseR[i]
        const theta = baseTheta[i] + t * 0.3 * speed * (0.5 + r * 0.5)
        const wobble = Math.sin(t * 0.5 * speed + armOffsets[i]) * 0.03 * (1 - r * 0.3)
        arr[i * 3] = r * Math.cos(theta) + wobble
        arr[i * 3 + 1] = origPos[i * 3 + 1] + Math.sin(t * 0.4 * speed + armOffsets[i] + i) * 0.02
        arr[i * 3 + 2] = r * Math.sin(theta) + wobble
      }
      posAttr.needsUpdate = true

      mat.opacity = isActive ? 0.7 + Math.sin(t * 1.5) * 0.2 : 0.6 + Math.sin(t * 0.5) * 0.1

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
