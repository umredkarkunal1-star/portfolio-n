import { useEffect, useState } from 'react'
import { scheduleVisibleTimeout } from './scheduleVisibleTimeout'

const FIRST_COMMAND = 'npm create acme@latest my-app'
const SECOND_COMMAND = 'cd my-app && npm run dev'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReduced(media.matches)

    updatePreference()
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', updatePreference)
      return () => media.removeEventListener('change', updatePreference)
    }

    media.addListener(updatePreference)
    return () => media.removeListener(updatePreference)
  }, [])

  return reduced
}

function Prompt({ children, cursor = false }: { children?: React.ReactNode; cursor?: boolean }) {
  return (
    <div className="terminal-line terminal-command">
      <span className="terminal-path">~</span>
      <span className="terminal-prompt">❯</span>
      {children}
      {cursor && <span className="terminal-cursor" aria-hidden="true" />}
    </div>
  )
}

function LoadingLine({ text }: { text: string }) {
  return (
    <div className="terminal-line terminal-loading">
      <span className="terminal-spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  )
}

function SuccessLine({ children }: { children: React.ReactNode }) {
  return (
    <div className="terminal-line terminal-success">
      <span aria-hidden="true">✔</span>
      <span>{children}</span>
    </div>
  )
}

export default function AnimatedTerminal() {
  const reducedMotion = useReducedMotion()
  const [stage, setStage] = useState(0)
  const [firstTyped, setFirstTyped] = useState(0)
  const [secondTyped, setSecondTyped] = useState(0)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    if (reducedMotion) {
      return
    }

    const later = (callback: () => void, delay: number) => {
      return scheduleVisibleTimeout(callback, delay)
    }

    let cleanup = () => {}
    switch (stage) {
      case 0:
        cleanup = later(() => setStage(1), 500)
        break
      case 1:
        if (firstTyped < FIRST_COMMAND.length) {
          cleanup = later(() => setFirstTyped((value) => value + 1), 55)
        } else {
          cleanup = later(() => setStage(2), 400)
        }
        break
      case 2:
        cleanup = later(() => setStage(3), 520)
        break
      case 3:
        cleanup = later(() => setStage(4), 420)
        break
      case 4:
        cleanup = later(() => setStage(5), 840)
        break
      case 5:
        cleanup = later(() => setStage(6), 480)
        break
      case 6:
        cleanup = later(() => setStage(7), 420)
        break
      case 7:
        if (secondTyped < SECOND_COMMAND.length) {
          cleanup = later(() => setSecondTyped((value) => value + 1), 55)
        } else {
          cleanup = later(() => setStage(8), 380)
        }
        break
      case 8:
        cleanup = later(() => setStage(9), 300)
        break
      case 9:
        cleanup = later(() => setStage(10), 300)
        break
      case 10:
        cleanup = later(() => setStage(11), 300)
        break
      case 11:
        cleanup = later(() => setClearing(true), 2200)
        break
    }

    return cleanup
  }, [firstTyped, reducedMotion, secondTyped, stage])

  useEffect(() => {
    if (!clearing) return

    return scheduleVisibleTimeout(() => {
      setStage(0)
      setFirstTyped(0)
      setSecondTyped(0)
      setClearing(false)
    }, 450)
  }, [clearing])

  const activeStage = reducedMotion ? 11 : stage
  const activeFirstTyped = reducedMotion ? FIRST_COMMAND.length : firstTyped
  const activeSecondTyped = reducedMotion ? SECOND_COMMAND.length : secondTyped
  const showFirstCommand = activeStage >= 1
  const showCreating = activeStage === 2
  const showCreated = activeStage >= 3
  const showInstalling = activeStage === 4
  const showInstalled = activeStage >= 5
  const showNextSteps = activeStage >= 6
  const showSecondCommand = activeStage >= 7
  const showVersion = activeStage >= 8
  const showLocal = activeStage >= 9
  const showNetwork = activeStage >= 10
  const showReady = activeStage >= 11

  return (
    <div
      className={`terminal-window${clearing ? ' is-clearing' : ''}`}
      role="img"
      aria-label="Animated developer terminal showing an Acme app being created and started"
    >
      <div className="terminal-titlebar" aria-hidden="true">
        <div className="terminal-controls">
          <span />
          <span />
          <span />
        </div>
        <span className="terminal-title">my-app — zsh</span>
      </div>
      <div className="terminal-content" aria-hidden="true">
        {clearing ? (
          <div className="terminal-skeleton">
            {[75, 55, 68, 42, 62, 48, 82, 58, 70].map((width, index) => (
              <span
                className={`terminal-skeleton__line${index === 0 || index === 6 ? ' terminal-skeleton__line--prompt' : ''}`}
                style={{ '--skeleton-width': `${width}%` } as React.CSSProperties}
                key={index}
              />
            ))}
          </div>
        ) : (
          <>
            {showFirstCommand && (
              <Prompt cursor={activeStage === 1}>
                {FIRST_COMMAND.slice(0, activeFirstTyped)}
              </Prompt>
            )}
            {showCreating && <LoadingLine text="Creating project..." />}
            {showCreated && <SuccessLine>Created my-app in 1.3s</SuccessLine>}
            {showInstalling && <LoadingLine text="Installing dependencies..." />}
            {showInstalled && <SuccessLine>Installed 214 packages in 2.1s</SuccessLine>}
            {showNextSteps && (
              <>
                <div className="terminal-line terminal-heading">Next steps</div>
                <div className="terminal-line terminal-indent">cd my-app</div>
                <div className="terminal-line terminal-indent">npm run dev</div>
              </>
            )}
            {showSecondCommand && (
              <Prompt cursor={activeStage === 7}>
                {SECOND_COMMAND.slice(0, activeSecondTyped)}
              </Prompt>
            )}
            {showVersion && <div className="terminal-line terminal-server-name">acme 4.2.0</div>}
            {showLocal && (
              <div className="terminal-line terminal-server-row">
                <span>Local</span>
                <span>http://localhost:3000</span>
              </div>
            )}
            {showNetwork && (
              <div className="terminal-line terminal-server-row">
                <span>Network</span>
                <span>http://192.168.1.24:3000</span>
              </div>
            )}
            {showReady && (
              <>
                <SuccessLine>Ready in 812ms</SuccessLine>
                <Prompt cursor />
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
