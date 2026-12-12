import { useEffect, useRef, useState, type PointerEvent } from 'react'

interface ShaderRevealProps {
  src: string
  alt: string
}

interface TrailPoint {
  x: number
  y: number
  time: number
}

export default function ShaderReveal({ src, alt }: ShaderRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pointsRef = useRef<TrailPoint[]>([])
  const [active, setActive] = useState(false)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return

    const bounds = event.currentTarget.getBoundingClientRect()
    const point = {
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
      time: performance.now(),
    }
    const previous = pointsRef.current[0]

    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 1.5) {
      pointsRef.current.unshift(point)
      pointsRef.current = pointsRef.current.slice(0, 12)
    }

    setActive(true)
  }

  const handlePointerLeave = () => {
    pointsRef.current = []
    const colorImage = containerRef.current?.querySelector<HTMLImageElement>('.shader-reveal__color')
    colorImage?.style.removeProperty('mask-image')
    colorImage?.style.removeProperty('-webkit-mask-image')
    setActive(false)
  }

  useEffect(() => {
    if (!active) return

    const colorImage = containerRef.current?.querySelector<HTMLImageElement>('.shader-reveal__color')
    if (!colorImage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const trailDuration = reducedMotion ? 80 : 340
    let frame = 0

    const drawTrail = (time: number) => {
      pointsRef.current = pointsRef.current.filter(point => time - point.time < trailDuration)

      if (!pointsRef.current.length) {
        colorImage.style.removeProperty('mask-image')
        colorImage.style.removeProperty('-webkit-mask-image')
        setActive(false)
        return
      }

      const masks = pointsRef.current.map((point, index) => {
        const age = Math.max(0, time - point.time)
        const strength = Math.max(0, 1 - age / trailDuration) * (index === 0 ? 1 : 0.72)
        const radius = 76 + Math.min(age * 0.035, 18)
        return `radial-gradient(circle ${radius}px at ${point.x}% ${point.y}%, rgba(255,255,255,${strength}) 0%, rgba(255,255,255,${strength * 0.9}) 58%, transparent 100%)`
      })
      const mask = masks.join(', ')

      colorImage.style.setProperty('mask-image', mask)
      colorImage.style.setProperty('-webkit-mask-image', mask)
      frame = requestAnimationFrame(drawTrail)
    }

    frame = requestAnimationFrame(drawTrail)
    return () => cancelAnimationFrame(frame)
  }, [active])

  return (
    <div
      ref={containerRef}
      className={`hero-portrait shader-reveal${active ? ' is-active' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <img className="shader-reveal__image shader-reveal__monochrome" src={src} alt={alt} draggable={false} />
      <img className="shader-reveal__image shader-reveal__color" src={src} alt="" aria-hidden="true" draggable={false} />
    </div>
  )
}
