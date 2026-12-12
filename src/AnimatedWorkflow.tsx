import { Check, Database, MessageSquare, Search, Sparkles, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { scheduleVisibleTimeout } from './scheduleVisibleTimeout'

type WorkflowNodeProps = {
  title: string
  initialSubtitle: string
  completedSubtitle: string
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>
  active: boolean
  complete: boolean
  running: boolean
  mobile?: boolean
}

function WorkflowNode({
  title,
  initialSubtitle,
  completedSubtitle,
  icon: Icon,
  active,
  complete,
  running,
  mobile = false,
}: WorkflowNodeProps) {
  const subtitle = complete ? completedSubtitle : running ? 'Running' : initialSubtitle

  return (
    <div
      className={`workflow-node${active ? ' is-active' : ''}${complete ? ' is-complete' : ''}${mobile ? ' workflow-node--mobile' : ''}`}
      aria-label={`${title}: ${subtitle}`}
    >
      <div className="workflow-node__icon" aria-hidden="true">
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div className="workflow-node__copy">
        <strong>{title}</strong>
        <span className={running ? 'is-running' : ''}>{subtitle}</span>
      </div>
      {complete && (
        <span className="workflow-node__success" aria-hidden="true">
          <Check size={10} strokeWidth={3} />
        </span>
      )}
    </div>
  )
}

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

export default function AnimatedWorkflow() {
  const reducedMotion = useReducedMotion()
  const [stage, setStage] = useState(0)

  useEffect(() => {
    if (reducedMotion) return

    const delays = [900, 850, 900, 900, 900, 1800, 450]
    return scheduleVisibleTimeout(() => {
      setStage((current) => current === 6 ? 0 : current + 1)
    }, delays[stage])
  }, [reducedMotion, stage])

  const activeStage = reducedMotion ? 5 : stage
  const resetting = activeStage === 6
  const visibleStage = resetting ? 0 : activeStage
  const signupActive = visibleStage === 1
  const signupComplete = visibleStage >= 2
  const enrichActive = visibleStage === 2
  const enrichComplete = visibleStage >= 3
  const scoreActive = visibleStage === 3
  const scoreComplete = visibleStage >= 4
  const branchActive = visibleStage >= 4
  const finalActive = visibleStage === 4
  const finalComplete = visibleStage >= 5

  const nodes = [
    {
      title: 'New signup',
      initialSubtitle: 'Email trigger',
      completedSubtitle: 'maya@acme.co',
      icon: Zap,
      active: signupActive,
      complete: signupComplete,
      running: false,
    },
    {
      title: 'Enrich',
      initialSubtitle: 'Company lookup',
      completedSubtitle: 'Acme, 120 staff',
      icon: Search,
      active: enrichActive,
      complete: enrichComplete,
      running: visibleStage === 2,
    },
    {
      title: 'Score lead',
      initialSubtitle: 'AI model',
      completedSubtitle: 'Fit score 92',
      icon: Sparkles,
      active: scoreActive,
      complete: scoreComplete,
      running: visibleStage === 3,
    },
    {
      title: 'Notify sales',
      initialSubtitle: 'Slack message',
      completedSubtitle: 'Posted to #deals',
      icon: MessageSquare,
      active: finalActive,
      complete: finalComplete,
      running: visibleStage === 4,
    },
    {
      title: 'Create deal',
      initialSubtitle: 'CRM record',
      completedSubtitle: 'Deal 4821 created',
      icon: Database,
      active: finalActive,
      complete: finalComplete,
      running: visibleStage === 4,
    },
  ]

  return (
    <div
      className={`workflow-canvas${resetting ? ' is-resetting' : ''}`}
      role="img"
      aria-label="Animated workflow from a new signup through enrichment, lead scoring, and two simultaneous final actions"
    >
      <div className="workflow-desktop">
        <svg className="workflow-connectors" viewBox="0 0 1240 300" aria-hidden="true">
          <path className="workflow-path workflow-path--base" d="M240 149 H330" pathLength="1" />
          <path className="workflow-path workflow-path--base" d="M570 149 H660" pathLength="1" />
          <path className="workflow-path workflow-path--base" d="M900 149 H955 V99 H990" pathLength="1" />
          <path className="workflow-path workflow-path--base" d="M900 149 H955 V199 H990" pathLength="1" />
          <path
            className={`workflow-path workflow-path--flow${visibleStage >= 1 ? ' is-active' : ''}`}
            d="M240 149 H330"
            pathLength="1"
          />
          <path
            className={`workflow-path workflow-path--flow${visibleStage >= 2 ? ' is-active' : ''}`}
            d="M570 149 H660"
            pathLength="1"
          />
          <path
            className={`workflow-path workflow-path--flow${branchActive ? ' is-active' : ''}`}
            d="M900 149 H955 V99 H990"
            pathLength="1"
          />
          <path
            className={`workflow-path workflow-path--flow${branchActive ? ' is-active' : ''}`}
            d="M900 149 H955 V199 H990"
            pathLength="1"
          />
        </svg>

        <div className="workflow-node-wrap workflow-node-wrap--signup">
          <WorkflowNode {...nodes[0]} />
        </div>
        <div className="workflow-node-wrap workflow-node-wrap--enrich">
          <WorkflowNode {...nodes[1]} />
        </div>
        <div className="workflow-node-wrap workflow-node-wrap--score">
          <WorkflowNode {...nodes[2]} />
        </div>
        <div className="workflow-node-wrap workflow-node-wrap--notify">
          <WorkflowNode {...nodes[3]} />
        </div>
        <div className="workflow-node-wrap workflow-node-wrap--deal">
          <WorkflowNode {...nodes[4]} />
        </div>
      </div>

      <div className="workflow-mobile">
        <WorkflowNode {...nodes[0]} mobile />
        <div className={`workflow-mobile__line${visibleStage >= 1 ? ' is-active' : ''}`} />
        <WorkflowNode {...nodes[1]} mobile />
        <div className={`workflow-mobile__line${visibleStage >= 2 ? ' is-active' : ''}`} />
        <WorkflowNode {...nodes[2]} mobile />
        <div className="workflow-mobile__branch" aria-hidden="true">
          <svg viewBox="0 0 300 44" preserveAspectRatio="none">
            <path className="workflow-mobile__path-base" d="M150 0 V10 Q150 22 138 22 H75 V44" />
            <path className="workflow-mobile__path-base" d="M150 0 V10 Q150 22 162 22 H225 V44" />
            <path
              className={`workflow-mobile__path-flow${branchActive ? ' is-active' : ''}`}
              d="M150 0 V10 Q150 22 138 22 H75 V44"
            />
            <path
              className={`workflow-mobile__path-flow${branchActive ? ' is-active' : ''}`}
              d="M150 0 V10 Q150 22 162 22 H225 V44"
            />
          </svg>
        </div>
        <div className="workflow-mobile__finals">
          <WorkflowNode {...nodes[3]} mobile />
          <WorkflowNode {...nodes[4]} mobile />
        </div>
      </div>
    </div>
  )
}
