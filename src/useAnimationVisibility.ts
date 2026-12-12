import { useEffect, useRef, useState } from 'react'

export function useAnimationVisibility(onLeave: () => void) {
  const supportsIntersectionObserver =
    typeof window !== 'undefined' && 'IntersectionObserver' in window
  const elementRef = useRef<HTMLDivElement>(null)
  const isVisibleRef = useRef(!supportsIntersectionObserver)
  const [isVisible, setIsVisible] = useState(!supportsIntersectionObserver)

  useEffect(() => {
    if (!supportsIntersectionObserver) return

    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.1
        if (visible === isVisibleRef.current) return

        if (!visible) onLeave()
        isVisibleRef.current = visible
        setIsVisible(visible)
      })
    }, { threshold: 0.1 })

    observer.observe(element)
    return () => observer.disconnect()
  }, [onLeave, supportsIntersectionObserver])

  return { elementRef, isVisible }
}
