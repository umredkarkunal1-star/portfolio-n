import { useCallback, useEffect, useRef, useState } from 'react'
import './AgentCollaboration.css'

type AgentCollaborationProps = {
  onBuildComplete: () => void
}

type BuildKind = 'structure' | 'text' | 'button' | 'image' | 'card'

type BuildStep = {
  agent: number
  selector: string
  kind: BuildKind
  activity: string
}

type BuildPage = {
  name: string
  section: string
  startsAt: number
  duration: number
  steps: BuildStep[]
}

type AgentMotion = {
  index: number
  x: number
  y: number
  fromX: number
  fromY: number
  toX: number
  toY: number
  startedAt: number
  duration: number
  target: HTMLElement | null
  labelUntil: number
  clickUntil: number
  busy: boolean
  isTyping: boolean
}

type TypedUnit = {
  element: HTMLElement
  character: string
}

type StepWork = {
  step: BuildStep
  index: number
  targets: HTMLElement[]
}

const agentRoster = [
  { color: '#18a8ed', label: 'UI Designer' },
  { color: '#9b5de5', label: 'Frontend' },
  { color: '#f24991', label: 'Content' },
  { color: '#f18b22', label: 'Image Agent' },
  { color: '#21b878', label: 'Styling' },
  { color: '#f0c419', label: 'Layout Agent' },
  { color: '#f05b50', label: 'QA' },
  { color: '#5175e8', label: 'Developer' },
] as const

const buildPages: BuildPage[] = [
  {
    name: 'Home',
    section: 'home',
    startsAt: 0,
    duration: 10_000,
    steps: [
      { agent: 0, selector: '.site-header', kind: 'structure', activity: 'Building navigation' },
      { agent: 2, selector: '.hero .eyebrow', kind: 'text', activity: 'Writing introduction label' },
      { agent: 3, selector: '.hero h1', kind: 'text', activity: 'Writing hero heading' },
      { agent: 1, selector: '.hero-lead', kind: 'text', activity: 'Writing introduction' },
      { agent: 4, selector: '.hero-actions', kind: 'button', activity: 'Creating buttons' },
      { agent: 5, selector: '.hero-art', kind: 'image', activity: 'Placing portrait' },
      { agent: 6, selector: '.metadata', kind: 'text', activity: 'Adding skill tags' },
    ],
  },
  {
    name: 'About',
    section: 'about',
    startsAt: 10_000,
    duration: 5_000,
    steps: [
      { agent: 0, selector: '.about .eyebrow', kind: 'text', activity: 'Writing section label' },
      { agent: 1, selector: '.about-copy h2', kind: 'text', activity: 'Writing about heading' },
      { agent: 2, selector: '.about-copy > p', kind: 'text', activity: 'Writing profile copy' },
      { agent: 3, selector: '.info-grid', kind: 'card', activity: 'Creating focus card' },
      { agent: 4, selector: '.principles', kind: 'card', activity: 'Adding working principles' },
      { agent: 5, selector: '.terminal-window', kind: 'card', activity: 'Building terminal' },
    ],
  },
  {
    name: 'Skills',
    section: 'skills',
    startsAt: 15_000,
    duration: 5_000,
    steps: [
      { agent: 0, selector: '.skills .eyebrow', kind: 'text', activity: 'Writing section label' },
      { agent: 1, selector: '.skills-intro', kind: 'text', activity: 'Writing skills introduction' },
      { agent: 2, selector: '.skill-card:nth-child(1)', kind: 'card', activity: 'Building web development card' },
      { agent: 3, selector: '.skill-card:nth-child(2)', kind: 'card', activity: 'Building programming card' },
      { agent: 4, selector: '.skill-card:nth-child(3)', kind: 'card', activity: 'Building data science card' },
      { agent: 5, selector: '.skill-card:nth-child(4)', kind: 'card', activity: 'Building AI technology card' },
      { agent: 6, selector: '.skill-card:nth-child(5)', kind: 'card', activity: 'Building developer tools card' },
      { agent: 7, selector: '.skills-dashboard', kind: 'card', activity: 'Building workflow' },
    ],
  },
  {
    name: 'Projects',
    section: 'projects',
    startsAt: 20_000,
    duration: 5_000,
    steps: [
      { agent: 0, selector: '.projects .eyebrow', kind: 'text', activity: 'Writing section label' },
      { agent: 1, selector: '.projects-heading', kind: 'text', activity: 'Writing project introduction' },
      { agent: 2, selector: '.project-browser:nth-child(1)', kind: 'card', activity: 'Building Calorise preview' },
      { agent: 3, selector: '.project-browser:nth-child(2)', kind: 'card', activity: 'Building data project preview' },
      { agent: 4, selector: '.project-browser:nth-child(3)', kind: 'card', activity: 'Building invoice preview' },
    ],
  },
  {
    name: 'Contact',
    section: 'contact',
    startsAt: 25_000,
    duration: 5_000,
    steps: [
      { agent: 0, selector: '.contact .eyebrow', kind: 'text', activity: 'Writing section label' },
      { agent: 1, selector: '.contact-panel h2', kind: 'text', activity: 'Writing contact heading' },
      { agent: 2, selector: '.contact-lead', kind: 'text', activity: 'Writing contact introduction' },
      { agent: 3, selector: '.contact-button', kind: 'button', activity: 'Creating contact button' },
      { agent: 4, selector: '.contact-details', kind: 'card', activity: 'Adding contact details' },
      { agent: 5, selector: '.social-links', kind: 'card', activity: 'Adding social links' },
      { agent: 6, selector: '.footer', kind: 'structure', activity: 'Applying final polish' },
    ],
  },
]

const targetMap = [
  ['.site-header', 'structure'],
  ['.hero .eyebrow', 'text'],
  ['.hero h1', 'text'],
  ['.hero-lead', 'text'],
  ['.hero-actions', 'button'],
  ['.hero-art', 'image'],
  ['.metadata', 'text'],
  ['.about .eyebrow', 'text'],
  ['.about-copy h2', 'text'],
  ['.about-copy > p', 'text'],
  ['.info-grid', 'card'],
  ['.principles', 'card'],
  ['.terminal-window', 'card'],
  ['.skills .eyebrow', 'text'],
  ['.skills-intro', 'text'],
  ['.skill-card', 'card'],
  ['.skills-dashboard', 'card'],
  ['.projects .eyebrow', 'text'],
  ['.projects-heading', 'text'],
  ['.project-browser', 'card'],
  ['.contact .eyebrow', 'text'],
  ['.contact-panel h2', 'text'],
  ['.contact-lead', 'text'],
  ['.contact-button', 'button'],
  ['.contact-details', 'card'],
  ['.social-links', 'card'],
  ['.footer', 'structure'],
] as const

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

function getTypingUnits(target: HTMLElement): TypedUnit[] {
  if (target.matches('.tech-text-heading')) {
    return Array.from(target.querySelectorAll<HTMLElement>('.tech-text-glyph')).map((element) => ({
      element,
      character: element.dataset.character ?? '',
    }))
  }

  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement
      if (!parent || !node.textContent?.trim() && getComputedStyle(parent).display !== 'inline') {
        return NodeFilter.FILTER_REJECT
      }
      if (parent.closest('svg, .sr-only, input, textarea, .build-typing-caret, .mobile-nav-backdrop')) {
        return NodeFilter.FILTER_REJECT
      }
      if (!node.textContent?.trim() && !['a', 'span', 'strong', 'em', 'small'].includes(parent.tagName.toLowerCase())) {
        return NodeFilter.FILTER_REJECT
      }
      return NodeFilter.FILTER_ACCEPT
    },
  })
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)

  return textNodes.flatMap((textNode) => {
    if (textNode.parentElement?.classList.contains('build-type-char')) {
      return [{ element: textNode.parentElement, character: textNode.textContent ?? '' }]
    }

    const fragment = document.createDocumentFragment()
    const units = Array.from(textNode.textContent ?? '').map((character) => {
      const span = document.createElement('span')
      span.className = 'build-type-char'
      span.textContent = character
      fragment.append(span)
      return { element: span, character }
    })
    textNode.replaceWith(fragment)
    return units
  })
}

function restoreTypingUnits(target: HTMLElement) {
  if (target.matches('.tech-text-heading')) {
    delete target.dataset.buildTyping
    delete target.dataset.buildTyped
    target.dispatchEvent(new Event('portfolio-build-typing'))
    return
  }

  target.querySelectorAll<HTMLElement>('.build-type-char').forEach((span) => {
    span.replaceWith(document.createTextNode(span.textContent ?? ''))
  })
  target.normalize()
}

function getTargetTextLength(target: HTMLElement) {
  if (target.matches('.terminal-window, .skills-dashboard')) return 0
  if (target.matches('.tech-text-heading')) {
    return target.querySelectorAll('.tech-text-glyph').length
  }
  return target.textContent?.length ?? 0
}

function AgentCollaboration({ onBuildComplete }: AgentCollaborationProps) {
  const [agentCount, setAgentCount] = useState(() => (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : window.innerWidth <= 600 ? 4 : 8
  ))
  const [activity, setActivity] = useState('Loading supplied audio')
  const [audioReady, setAudioReady] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [panelHidden, setPanelHidden] = useState(false)
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const audioUnavailable = audioError || typeof window.AudioContext === 'undefined'
  const cursorRefs = useRef<Array<HTMLDivElement | null>>([])
  const boxRefs = useRef<Array<HTMLDivElement | null>>([])
  const caretRefs = useRef<Array<HTMLDivElement | null>>([])
  const panelRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const audioStartedRef = useRef(false)
  const startedAtRef = useRef<number | null>(null)
  const hasStartedRef = useRef(false)
  const guideRefs = useRef({ vertical: null as HTMLDivElement | null, horizontal: null as HTMLDivElement | null })

  const setProgress = (progress: number) => {
    if (!progressRef.current) return
    const percent = Math.round(clamp(progress, 0, 100))
    progressRef.current.style.width = `${percent}%`
    progressRef.current.parentElement?.setAttribute('aria-valuenow', String(percent))
  }

  useEffect(() => {
    if (typeof window.AudioContext === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const context = new window.AudioContext()
    const controller = new AbortController()
    audioContextRef.current = context

    fetch('/website-build-sound.mp3', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load build audio: ${response.status}`)
        return response.arrayBuffer()
      })
      .then((data) => context.decodeAudioData(data))
      .then((buffer) => {
        audioBufferRef.current = buffer
        setAudioReady(true)
        if (!hasStartedRef.current) setActivity('Ready to build')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Unable to prepare the supplied build audio.', error)
        setAudioError(true)
        setActivity('Audio unavailable')
      })

    return () => {
      controller.abort()
      audioSourceRef.current?.stop()
      audioSourceRef.current = null
      audioBufferRef.current = null
      void context.close()
      audioContextRef.current = null
    }
  }, [])

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 600px)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      if (hasStartedRef.current) return
      setAgentCount(motion.matches ? 3 : mobile.matches ? 4 : 8)
    }
    mobile.addEventListener('change', update)
    motion.addEventListener('change', update)
    return () => {
      mobile.removeEventListener('change', update)
      motion.removeEventListener('change', update)
    }
  }, [])

  const startBuildAudio = useCallback(async () => {
    const context = audioContextRef.current
    const buffer = audioBufferRef.current
    if (!hasStartedRef.current || !context || !buffer || audioError || audioStartedRef.current) return
    audioStartedRef.current = true

    try {
      if (context.state !== 'running') await context.resume()
      if (!hasStartedRef.current || context.state !== 'running') {
        audioStartedRef.current = false
        return
      }

      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopStart = 0
      source.loopEnd = buffer.duration
      source.connect(context.destination)

      const audioStartsAt = context.currentTime
      source.start(audioStartsAt)
      source.stop(audioStartsAt + buffer.duration * 3)
      source.onended = () => {
        if (audioSourceRef.current === source) audioSourceRef.current = null
        source.disconnect()
      }
      audioSourceRef.current = source
    } catch (error) {
      audioStartedRef.current = false
      console.error('Unable to start the supplied build audio.', error)
    }
  }, [audioError])

  useEffect(() => {
    if (!audioReady || audioError || !hasStarted) return
    void startBuildAudio()
  }, [audioReady, audioError, hasStarted, startBuildAudio])

  const startBuild = useCallback(() => {
    if (hasStartedRef.current) return
    startedAtRef.current = performance.now()
    hasStartedRef.current = true
    setHasStarted(true)
    setActivity('Starting Home')
  }, [])

  useEffect(() => {
    if (motionReduced || hasStartedRef.current) return
    const timer = window.setTimeout(() => {
      if (!hasStartedRef.current) void startBuild()
    }, 1550)
    return () => window.clearTimeout(timer)
  }, [motionReduced, startBuild])

  useEffect(() => {
    const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const main = document.querySelector<HTMLElement>('main')
    const cursorElements = cursorRefs.current
    const selectionBoxes = boxRefs.current
    const caretElements = caretRefs.current
    const guides = guideRefs.current
    const statusPanel = panelRef.current
    const targets: HTMLElement[] = []
    const timers = new Set<number>()
    const pendingTimerResolvers = new Set<() => void>()
    let frame = 0
    let disposed = false
    let completed = false

    targetMap.forEach(([selector, kind]) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
        element.dataset.buildKind = kind
        element.dataset.buildOrder = String(index)
        element.classList.add('build-target')
        targets.push(element)
      })
    })
    main?.classList.add('portfolio-building')

    if (motionReduced) {
      targets.forEach((target) => target.classList.add('is-built'))
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => element.classList.add('reveal-visible'))
      main?.classList.remove('portfolio-building')
      setProgress(100)
      overlayRef.current?.classList.add('is-complete')
      const dismissTimer = window.setTimeout(() => {
        statusPanel?.classList.add('is-dismissing')
        window.setTimeout(() => setPanelHidden(true), 500)
      }, 1200)
      onBuildComplete()
      return () => window.clearTimeout(dismissTimer)
    }

    if (!hasStarted) {
      return () => {
        targets.forEach((target) => {
          target.classList.remove('build-target', 'is-building', 'is-built')
          delete target.dataset.buildKind
          delete target.dataset.buildOrder
        })
        main?.classList.remove('portfolio-building')
      }
    }

    const startedAt = startedAtRef.current ?? performance.now()
    const mobile = window.matchMedia('(max-width: 600px)').matches
    const agents: AgentMotion[] = agentRoster.slice(0, agentCount).map((_, index) => {
      const edge = index % 4
      const x = edge === 0 ? -24 : edge === 1 ? window.innerWidth + 24 : window.innerWidth * (0.12 + (index / 8) * 0.76)
      const y = edge === 2 ? -24 : edge === 3 ? window.innerHeight + 24 : window.innerHeight * (0.18 + (index % 4) * 0.16)
      const startX = mobile ? clamp(x, 12, window.innerWidth - 18) : x
      const startY = mobile ? clamp(y, 12, window.innerHeight - 23) : y
      return {
        index,
        x: startX,
        y: startY,
        fromX: startX,
        fromY: startY,
        toX: startX,
        toY: startY,
        startedAt,
        duration: 1,
        target: null,
        labelUntil: 0,
        clickUntil: 0,
        busy: false,
        isTyping: false,
      }
    })

    const wait = (duration: number) => new Promise<void>((resolve) => {
      let timer = 0
      const finish = () => {
        window.clearTimeout(timer)
        timers.delete(timer)
        pendingTimerResolvers.delete(finish)
        resolve()
      }
      timer = window.setTimeout(finish, Math.max(0, duration))
      timers.add(timer)
      pendingTimerResolvers.add(finish)
    })

    const waitUntil = async (timestamp: number) => {
      const remaining = timestamp - performance.now()
      if (remaining > 0) await wait(remaining)
    }

    const setPageProgress = (pageIndex: number, fractions: number[]) => {
      const pageFraction = fractions.reduce((sum, value) => sum + value, 0) / fractions.length
      setProgress((pageIndex + pageFraction) / buildPages.length * 100)
    }

    const moveAgentTo = async (agent: AgentMotion, target: HTMLElement, fast = false) => {
      agent.target = target
      agent.fromX = agent.x
      agent.fromY = agent.y
      const targetRect = target.getBoundingClientRect()
      agent.toX = clamp(targetRect.left + targetRect.width * (0.45 + (agent.index % 3) * 0.08), 12, window.innerWidth - 18)
      agent.toY = clamp(targetRect.top + targetRect.height * (0.45 + (agent.index % 2) * 0.12), 12, window.innerHeight - 18)
      agent.startedAt = performance.now()
      agent.duration = fast ? 140 : 270 + (agent.index % 3) * 45
      agent.labelUntil = agent.startedAt + agent.duration + 900
      agent.clickUntil = agent.startedAt + agent.duration + 180
      await wait(agent.duration)
      if (disposed) return

      const box = boxRefs.current[agent.index]
      if (box) {
        const bounds = target.getBoundingClientRect()
        box.style.setProperty('--agent-color', agentRoster[agent.index].color)
        box.style.opacity = '1'
        box.style.left = `${bounds.left}px`
        box.style.top = `${bounds.top}px`
        box.style.width = `${bounds.width}px`
        box.style.height = `${bounds.height}px`
      }
      if (guides.vertical) {
        guides.vertical.style.left = `${targetRect.left}px`
        guides.vertical.style.opacity = '.34'
      }
      if (guides.horizontal) {
        guides.horizontal.style.top = `${targetRect.top + targetRect.height / 2}px`
        guides.horizontal.style.opacity = '.34'
      }
      if (!fast) await wait(70)
    }

    const ensureVisible = async (target: HTMLElement) => {
      const rect = target.getBoundingClientRect()
      if (rect.top >= 54 && rect.bottom <= window.innerHeight - 74) return
      target.scrollIntoView({ block: 'center', behavior: 'smooth' })
      await wait(260)
    }

    const updateCaret = (agent: AgentMotion, unit: TypedUnit | undefined, atStart = false) => {
      const caret = caretRefs.current[agent.index]
      if (!caret || !unit) {
        if (caret) caret.style.opacity = '0'
        return
      }
      const rect = unit.element.getBoundingClientRect()
      caret.style.left = `${atStart ? rect.left : rect.right}px`
      caret.style.top = `${rect.top}px`
      caret.style.height = `${Math.max(12, rect.height)}px`
      caret.style.opacity = '1'
      agent.x = (atStart ? rect.left : rect.right) + 2
      agent.y = rect.top + rect.height / 2
      agent.isTyping = true
    }

    const typeTarget = async (
      target: HTMLElement,
      agent: AgentMotion,
      pageIndex: number,
      localStepIndex: number,
      targetIndex: number,
      targetCount: number,
      baseDelay: number,
      fractions: number[],
    ) => {
      const skipTyping = target.matches('.terminal-window, .skills-dashboard')
      const units = skipTyping ? [] : getTypingUnits(target)
      target.classList.add('is-building')
      if (target.matches('.tech-text-heading')) {
        target.dataset.buildTyping = 'true'
        target.dataset.buildTyped = '0'
        target.dispatchEvent(new Event('portfolio-build-typing'))
      }

      updateCaret(agent, units[0], true)
      if (units.length) {
        for (let index = 0; index < units.length; index += 1) {
          if (disposed) return
          const unit = units[index]
          if (target.matches('.tech-text-heading')) {
            target.dataset.buildTyped = String(index + 1)
            target.dispatchEvent(new Event('portfolio-build-typing'))
          } else {
            unit.element.classList.add('is-typed')
          }
          const nextUnit = units[index + 1]
          updateCaret(agent, nextUnit ?? unit, Boolean(nextUnit))
          const character = unit.character
          const variation = 0.76 + Math.random() * 0.48
          const pause = /[.!?;:,]/.test(character) ? baseDelay * 0.55
            : /\s/.test(character) ? baseDelay * 0.28
              : 0
          fractions[localStepIndex] = Math.max(
            fractions[localStepIndex],
            (targetIndex + (index + 1) / units.length) / targetCount,
          )
          setPageProgress(pageIndex, fractions)
          await wait(Math.max(3, baseDelay * variation + pause))
        }
      } else {
        await wait(target.matches('.terminal-window, .skills-dashboard') ? 260 : 100)
      }

      if (disposed) return
      if (target.matches('.tech-text-heading')) {
        target.dataset.buildTyped = String(units.length)
        target.dispatchEvent(new Event('portfolio-build-typing'))
      }
      updateCaret(agent, undefined)
      agent.isTyping = false
      restoreTypingUnits(target)
      target.classList.remove('is-building')
      target.classList.add('is-built')
      fractions[localStepIndex] = Math.max(fractions[localStepIndex], (targetIndex + 1) / targetCount)
      setPageProgress(pageIndex, fractions)
    }

    const update = (now: number) => {
      if (disposed) return
      agents.forEach((agent) => {
        const progress = clamp((now - agent.startedAt) / agent.duration, 0, 1)
        const eased = progress * progress * (3 - 2 * progress)
        if (!agent.isTyping) {
          agent.x = agent.fromX + (agent.toX - agent.fromX) * eased
          agent.y = agent.fromY + (agent.toY - agent.fromY) * eased
        }
        const cursor = cursorRefs.current[agent.index]
        if (cursor) {
          cursor.style.transform = `translate3d(${agent.x}px, ${agent.y}px, 0)`
          cursor.style.opacity = now - startedAt > 70 ? '1' : '0'
          cursor.classList.toggle('is-label-visible', now < agent.labelUntil && agent.target !== null)
          cursor.classList.toggle('is-clicking', now < agent.clickUntil && progress >= 0.9)
          cursor.classList.toggle('is-label-left', agent.x > window.innerWidth - 120)
        }

        const box = boxRefs.current[agent.index]
        if (box && agent.target) {
          const rect = agent.target.getBoundingClientRect()
          box.style.left = `${rect.left}px`
          box.style.top = `${rect.top}px`
          box.style.width = `${rect.width}px`
          box.style.height = `${rect.height}px`
          const dimensions = box.querySelector<HTMLElement>('.agent-selection__dimensions')
          if (dimensions) dimensions.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`
        }
      })
      frame = window.requestAnimationFrame(update)
    }

    const workPage = async (page: BuildPage, pageIndex: number) => {
      const work: StepWork[] = page.steps.map((step, index) => ({
        step,
        index,
        targets: Array.from(document.querySelectorAll<HTMLElement>(step.selector)),
      }))
      const queues = new Map<number, StepWork[]>()
      work.forEach((item) => {
        const agentIndex = item.step.agent % agents.length
        const queue = queues.get(agentIndex) ?? []
        queue.push(item)
        queues.set(agentIndex, queue)
      })

      const workload = Array.from(queues.values()).map((queue) => ({
        characters: queue.reduce((sum, item) => sum + item.targets.reduce((targetSum, target) => targetSum + getTargetTextLength(target), 0), 0),
        moves: queue.reduce((sum, item) => sum + item.targets.length, 0),
      }))
      const longestQueue = workload.reduce((longest, item) => (
        item.characters > longest.characters ? item : longest
      ), { characters: 0, moves: 0 })
      const plannedTypingTime = page.duration * 0.76
      const baseDelay = longestQueue.characters
        ? clamp((plannedTypingTime - longestQueue.moves * 350) / longestQueue.characters - 4, 5, 48)
        : 10
      const fractions = page.steps.map(() => 0)

      setActivity(`${page.name} · Building`)
      const section = document.querySelector<HTMLElement>(`[data-section="${page.section}"]`)
      if (section && pageIndex > 0) {
        section.scrollIntoView({ block: 'start', behavior: 'smooth' })
        await wait(320)
      }

      const runQueue = async (agentIndex: number, items: StepWork[]) => {
        const agent = agents[agentIndex]
        if (!agent) return
        for (const item of items) {
          if (disposed) return
          setActivity(`${page.name} · ${item.step.activity}`)
          agent.busy = true
          if (!item.targets.length) {
            fractions[item.index] = 1
            setPageProgress(pageIndex, fractions)
            agent.busy = false
            continue
          }

          for (let index = 0; index < item.targets.length; index += 1) {
            if (disposed) return
            const target = item.targets[index]
            await ensureVisible(target)
            if (disposed) return
            await moveAgentTo(agent, target)
            if (disposed) return
            await typeTarget(
              target,
              agent,
              pageIndex,
              item.index,
              index,
              item.targets.length,
              baseDelay,
              fractions,
            )
            if (disposed) return
            const box = boxRefs.current[agent.index]
            if (box) box.style.opacity = '0'
          }
          agent.target = null
          agent.busy = false
          fractions[item.index] = 1
          setPageProgress(pageIndex, fractions)
        }
      }

      await Promise.all(Array.from(queues, ([agentIndex, items]) => runQueue(agentIndex, items)))
      if (disposed) return

      fractions.fill(1)
      setPageProgress(pageIndex, fractions)
      setActivity(`${page.name} complete ✓`)
    }

    const reviewPage = async (page: BuildPage, deadline: number) => {
      const builtTargets = page.steps.flatMap((step) => (
        Array.from(document.querySelectorAll<HTMLElement>(step.selector)).filter((target) => target.classList.contains('is-built'))
      ))
      const visibleTargets = builtTargets.filter((target) => {
        const rect = target.getBoundingClientRect()
        return rect.bottom > 54 && rect.top < window.innerHeight - 74
      })
      if (!visibleTargets.length) return

      let visit = 0
      while (!disposed && performance.now() < deadline - 170) {
        setActivity(`${page.name} complete · QA review`)
        await Promise.all(agents.map(async (agent) => {
          if (performance.now() >= deadline - 170) return
          const target = visibleTargets[visit % visibleTargets.length]
          visit += 1
          agent.busy = true
          await moveAgentTo(agent, target, true)
          if (disposed) return
          const box = boxRefs.current[agent.index]
          if (box) box.style.opacity = '0'
          agent.target = null
          agent.busy = false
        }))
      }
    }

    const finishBuild = async () => {
      const completionTime = startedAt + 29_250
      await waitUntil(completionTime)
      if (disposed || completed) return
      completed = true
      setActivity('Website complete')
      setProgress(100)
      overlayRef.current?.classList.add('is-complete')
      boxRefs.current.forEach((box) => { if (box) box.style.opacity = '0' })
      caretRefs.current.forEach((caret) => { if (caret) caret.style.opacity = '0' })
      if (guides.vertical) guides.vertical.style.opacity = '0'
      if (guides.horizontal) guides.horizontal.style.opacity = '0'
      agents.forEach((agent) => { agent.busy = false; agent.target = null })
      cursorElements.forEach((cursor) => {
        if (cursor) cursor.style.opacity = '0'
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      onBuildComplete()

      await waitUntil(startedAt + 29_550)
      if (disposed) return
      statusPanel?.classList.add('is-dismissing')
      await waitUntil(startedAt + 30_000)
      if (disposed) return
      setPanelHidden(true)
    }

    const runBuild = async () => {
      for (let index = 0; index < buildPages.length; index += 1) {
        const page = buildPages[index]
        const pageStart = startedAt + page.startsAt
        const pageEnd = pageStart + page.duration
        await waitUntil(pageStart)
        if (disposed) return
        await workPage(page, index)
        if (disposed) return
        const reviewDeadline = index === buildPages.length - 1
          ? Math.min(pageEnd, startedAt + 28_900)
          : pageEnd
        await reviewPage(page, reviewDeadline)
      }
      if (disposed) return
      await finishBuild()
    }

    frame = window.requestAnimationFrame(update)
    void runBuild()

    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      timers.forEach((timer) => window.clearTimeout(timer))
      pendingTimerResolvers.forEach((resolve) => resolve())
      targets.forEach((target) => {
        target.classList.remove('build-target', 'is-building', 'is-built')
        target.querySelectorAll<HTMLElement>('.build-type-char').forEach((span) => {
          span.replaceWith(document.createTextNode(span.textContent ?? ''))
        })
        target.normalize()
        if (target.matches('.tech-text-heading')) {
          delete target.dataset.buildTyping
          delete target.dataset.buildTyped
          target.dispatchEvent(new Event('portfolio-build-typing'))
        }
        target.style.removeProperty('--build-stagger')
        delete target.dataset.buildKind
        delete target.dataset.buildOrder
      })
      cursorElements.forEach((cursor) => cursor?.classList.remove('is-label-visible', 'is-clicking'))
      caretElements.forEach((caret) => { if (caret) caret.style.opacity = '0' })
      selectionBoxes.forEach((box) => { if (box) box.style.opacity = '0' })
      if (guides.vertical) guides.vertical.style.opacity = '0'
      if (guides.horizontal) guides.horizontal.style.opacity = '0'
      main?.classList.remove('portfolio-building')
    }
  }, [agentCount, hasStarted, onBuildComplete])

  return (
    <div className="agent-collaboration" ref={overlayRef}>
      <div className="agent-guides" aria-hidden="true">
        <div
          className="agent-guide agent-guide--vertical"
          ref={(element) => { guideRefs.current.vertical = element }}
        />
        <div
          className="agent-guide agent-guide--horizontal"
          ref={(element) => { guideRefs.current.horizontal = element }}
        />
      </div>
      {agentRoster.slice(0, agentCount).map((agent, index) => (
        <div
          className="agent-cursor"
          key={agent.label}
          ref={(element) => { cursorRefs.current[index] = element }}
          style={{ '--agent-color': agent.color } as React.CSSProperties}
          aria-hidden="true"
        >
          <svg width="18" height="23" viewBox="0 0 18 23" focusable="false">
            <path d="M1.1 1.2v17l4.7-4.1 3.9 7 3-1.6-3.8-7.1 6.1-.6z" />
          </svg>
          <span className="agent-cursor__label">{agent.label}</span>
        </div>
      ))}
      {agentRoster.slice(0, agentCount).map((agent, index) => (
        <div
          className="agent-selection"
          key={`selection-${agent.label}`}
          ref={(element) => { boxRefs.current[index] = element }}
          style={{ '--agent-color': agent.color } as React.CSSProperties}
          aria-hidden="true"
        >
          <span className="agent-selection__dimensions" />
          <i /><i /><i /><i />
        </div>
      ))}
      {agentRoster.slice(0, agentCount).map((agent, index) => (
        <div
          className="agent-typing-caret"
          key={`caret-${agent.label}`}
          ref={(element) => { caretRefs.current[index] = element }}
          style={{ '--agent-color': agent.color } as React.CSSProperties}
          aria-hidden="true"
        />
      ))}
      <div
        className={`agent-control${panelHidden ? ' is-hidden' : ''}`}
        ref={panelRef}
      >
        <div className="agent-control__dots">
          {agentRoster.slice(0, Math.min(agentCount, 5)).map((agent) => (
            <span key={agent.label} style={{ '--agent-color': agent.color } as React.CSSProperties} />
          ))}
        </div>
        <span className="agent-control__count">{agentCount} agents</span>
        <span className="agent-control__divider" />
        <span className="agent-control__status" role="status" aria-live="polite"><i />{motionReduced ? 'Motion reduced' : audioUnavailable ? 'Audio unavailable' : activity}</span>
        <span className="agent-control__layers">{hasStarted ? 'Build / live' : audioUnavailable ? 'Audio unavailable' : audioReady ? 'Build ready' : 'Loading audio'}</span>
        <span className="agent-control__progress" role="progressbar" aria-label="Website build progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
          <i ref={progressRef} />
        </span>
      </div>
    </div>
  )
}

export default AgentCollaboration
