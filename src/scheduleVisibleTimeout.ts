export function scheduleVisibleTimeout(callback: () => void, delay: number) {
  let remaining = delay
  let startedAt = 0
  let timer: number | null = null
  let cancelled = false

  const schedule = () => {
    startedAt = Date.now()
    timer = window.setTimeout(() => {
      timer = null
      if (cancelled) return
      if (document.hidden) {
        remaining = 0
        return
      }

      document.removeEventListener('visibilitychange', handleVisibilityChange)
      callback()
    }, remaining)
  }

  const handleVisibilityChange = () => {
    if (document.hidden) {
      if (timer !== null) {
        window.clearTimeout(timer)
        timer = null
        remaining = Math.max(0, remaining - (Date.now() - startedAt))
      }
      return
    }

    if (!cancelled && timer === null) schedule()
  }

  document.addEventListener('visibilitychange', handleVisibilityChange)
  if (!document.hidden) schedule()

  return () => {
    cancelled = true
    if (timer !== null) window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
}
