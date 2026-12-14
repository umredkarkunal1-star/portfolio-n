import { useEffect, useRef, useState } from 'react'

export function useAnimationVisibility(onLeave: () => void) {
  const supportsIntersectionObserver =
    typeof window !== 'undefined' && 'IntersectionObserver' in window
  const reducedMotionQuery =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
  const elementRef = useRef<HTMLDivElement>(null)
  const isVisibleRef = useRef(!supportsIntersectionObserver)
  const [isVisible, setIsVisible] = useState(!supportsIntersectionObserver)
  const [reducedMotion, setReducedMotion] = useState(reducedMotionQuery?.matches ?? false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handlePreferenceChange = () => setReducedMotion(query.matches)
    query.addEventListener?.('change', handlePreferenceChange)
    return () => query.removeEventListener?.('change', handlePreferenceChange)
  }, [])

  useEffect(() => {
    if (!supportsIntersectionObserver) return

    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.05
        if (visible === isVisibleRef.current) return

        if (!visible) onLeave()
        isVisibleRef.current = visible
        setIsVisible(visible)
      })
    }, {
      rootMargin: '12% 0px 12% 0px',
      threshold: [0.05, 0.1, 0.25],
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [onLeave, supportsIntersectionObserver])

  return { elementRef, isVisible, reducedMotion }
}
