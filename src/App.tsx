import {
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  Briefcase,
  Braces,
  Code2,
  House,
  Mail,
  Sparkles,
  Terminal,
  UserRound,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import AnimatedTerminal from './AnimatedTerminal'
import AnimatedWorkflow from './AnimatedWorkflow'
import ShaderReveal from './ShaderReveal'

const skills = [
  { title: 'Web Development', detail: 'HTML, CSS, JavaScript, Responsive Web Design, Front-End Development', description: 'Building responsive and accessible web interfaces.', icon: Braces },
  { title: 'Programming', detail: 'Python, SQL, C++', description: 'Writing practical programs and working with structured data.', icon: Terminal },
  { title: 'Data Science', detail: 'Pandas, NumPy, Data Analytics', description: 'Exploring analytics, visualization, and data-driven insights.', icon: BarChart3 },
  { title: 'AI Technology', detail: 'Prompt Engineering, Generative AI, API Integration', description: 'Creating AI-assisted workflows and integrating intelligent APIs.', icon: Sparkles },
  { title: 'Developer Tools', detail: 'Git, GitHub', description: 'Managing code, projects, and version control with Git and GitHub.', icon: Code2 },
]

const projects = [
  {
    title: 'Calorise Tracker',
    category: 'Health & Wellness',
    technologies: ['Calorie Tracking', 'Nutrition', 'Daily Progress'],
    description: 'A calmer way to notice meals, nutrition, and daily progress.',
    url: 'https://calorise.netlify.app/',
  },
  {
    title: 'Employee Data Cleaning',
    category: 'Data Science',
    technologies: ['Python', 'Pandas', 'NumPy'],
    description: 'Cleaned and preprocessed a 5,000-record employee dataset, handling missing values, duplicates, and inconsistent data.',
    url: 'https://github.com/umredkarkunal1-star/Data_Cleaning_with_Pandas_And_Numpy.git',
  },
  {
    title: 'Flux Invoice App',
    category: 'Invoice Management',
    technologies: ['GST Invoicing', 'Invoice Tracking', 'Customer Management'],
    description: 'A minimal GST-ready invoicing workspace for freelancers, agencies, and small businesses.',
    url: 'https://flux-invoice-app.lovable.app/',
  },
] as const

const desktopNavItems = [
  { label: 'Home', section: 'home', icon: House },
  { label: 'About', section: 'about', icon: UserRound },
  { label: 'Skills', section: 'skills', icon: Sparkles },
  { label: 'Work', section: 'projects', icon: Briefcase },
  { label: 'Contact', section: 'contact', icon: Mail },
]

function ExternalLink({ href, children, className = '' }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function CursorGuides() {
  const guidesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const guides = guidesRef.current
    const hero = guides?.parentElement
    if (!guides || !hero) return

    let frame = 0
    let x = 0
    let y = 0

    const hideGuides = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      guides.classList.remove('is-visible')
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = hero.getBoundingClientRect()
      x = event.clientX - rect.left
      y = event.clientY - rect.top
      if (frame) return

      frame = window.requestAnimationFrame(() => {
        frame = 0
        guides.style.setProperty('--cursor-guide-x', `${x}px`)
        guides.style.setProperty('--cursor-guide-y', `${y}px`)
        const xLabel = guides.querySelector<HTMLElement>('.cursor-guide-x')
        const yLabel = guides.querySelector<HTMLElement>('.cursor-guide-y')
        if (xLabel) xLabel.textContent = String(Math.round(x))
        if (yLabel) yLabel.textContent = String(Math.round(y))
        guides.classList.add('is-visible')
      })
    }

    hero.addEventListener('pointermove', onPointerMove, { passive: true })
    hero.addEventListener('pointerleave', hideGuides)
    window.addEventListener('blur', hideGuides)

    return () => {
      hideGuides()
      hero.removeEventListener('pointermove', onPointerMove)
      hero.removeEventListener('pointerleave', hideGuides)
      window.removeEventListener('blur', hideGuides)
    }
  }, [])

  return (
    <div className="cursor-guides" ref={guidesRef} aria-hidden="true">
      <span className="cursor-guide-vertical"><span className="cursor-guide-coordinate cursor-guide-x" /></span>
      <span className="cursor-guide-horizontal"><span className="cursor-guide-coordinate cursor-guide-y" /></span>
    </div>
  )
}

type TechGlyph = {
  index: number
  character: string
  color: string
  font: string
  strokeWidth: number
  x: number
  baseline: number
  box: { x: number; y: number; width: number; height: number }
}

function TechTextHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const glyphsRef = useRef<TechGlyph[]>([])
  const selectedIndexRef = useRef<number | null>(null)
  const redrawRef = useRef<() => void>(() => {})
  const [selection, setSelection] = useState<TechGlyph | null>(null)
  const [labelPosition, setLabelPosition] = useState({ left: 0, top: -34 })

  useLayoutEffect(() => {
    const heading = headingRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!heading || !canvas || !context) {
      heading?.classList.add('tech-text-fallback')
      return
    }

    let frame = 0
    let disposed = false
    const draw = () => {
      frame = 0
      if (disposed) return
      const headingRect = heading.getBoundingClientRect()
      if (!headingRect.width || !headingRect.height) return

      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(headingRect.width * ratio)
      canvas.height = Math.round(headingRect.height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, headingRect.width, headingRect.height)
      context.textAlign = 'left'
      context.textBaseline = 'alphabetic'
      context.lineJoin = 'round'
      context.setLineDash([])

      const glyphs = Array.from(heading.querySelectorAll<HTMLElement>('.tech-text-glyph')).map((element, index) => {
        const character = element.dataset.character ?? ''
        const parent = element.parentElement
        const style = getComputedStyle(parent ?? element)
        const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
        const strokeWidth = Math.max(0.6, Number.parseFloat(style.fontSize) * 0.012)
        context.font = font
        const elementRect = element.getBoundingClientRect()
        const metrics = context.measureText(character || ' ')
        const lineMetrics = context.measureText('Hg')
        const lineInkHeight = lineMetrics.actualBoundingBoxAscent + lineMetrics.actualBoundingBoxDescent
        const localTop = elementRect.top - headingRect.top
        const baseline = localTop + (elementRect.height - lineInkHeight) / 2 + lineMetrics.actualBoundingBoxAscent
        const x = elementRect.left - headingRect.left
        const width = Math.max(0, metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight)
        const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
        const box = {
          x: x - metrics.actualBoundingBoxLeft - strokeWidth / 2 - 1,
          y: baseline - metrics.actualBoundingBoxAscent - strokeWidth / 2 - 1,
          width: Math.max(1, width + strokeWidth + 2),
          height: Math.max(1, height + strokeWidth + 2),
        }

        return { index, character, color: style.color, font, strokeWidth, x, baseline, box }
      })

      glyphsRef.current = glyphs
      for (const glyph of glyphs) {
        if (!glyph.character.trim()) continue
        context.font = glyph.font
        context.fillStyle = glyph.color
        if (glyph.index === selectedIndexRef.current) {
          context.strokeStyle = glyph.color
          context.lineWidth = 1.4
          context.setLineDash([2.5, 2])
          context.strokeText(glyph.character, glyph.x, glyph.baseline)
          context.setLineDash([])
        } else {
          context.fillText(glyph.character, glyph.x, glyph.baseline)
          context.strokeStyle = glyph.color
          context.lineWidth = glyph.strokeWidth
          context.strokeText(glyph.character, glyph.x, glyph.baseline)
        }
      }
    }
    const scheduleDraw = () => {
      if (disposed) return
      if (frame) window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(scheduleDraw)
    observer.observe(heading)
    window.addEventListener('resize', scheduleDraw)
    redrawRef.current = scheduleDraw
    scheduleDraw()
    document.fonts.ready.then(scheduleDraw)

    return () => {
      disposed = true
      if (frame) window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', scheduleDraw)
      redrawRef.current = () => {}
    }
  }, [])

  useLayoutEffect(() => {
    redrawRef.current()
  }, [selection])

  useLayoutEffect(() => {
    if (!selection || !headingRef.current || !labelRef.current) return

    const heading = headingRef.current
    const updateLabelPosition = () => {
      const label = labelRef.current
      if (!label) return
      const headingRect = heading.getBoundingClientRect()
      const labelRect = label.getBoundingClientRect()
      const box = selection.box
      const candidates = [
        { left: box.x + box.width / 2 - labelRect.width / 2, top: box.y - labelRect.height - 12 },
        { left: box.x + box.width / 2 - labelRect.width / 2, top: box.y + box.height + 12 },
        { left: box.x - labelRect.width - 12, top: box.y + box.height / 2 - labelRect.height / 2 },
        { left: box.x + box.width + 12, top: box.y + box.height / 2 - labelRect.height / 2 },
      ]
      const glyphBoxes = glyphsRef.current.filter((glyph) => glyph.index !== selection.index).map((glyph) => glyph.box)
      const fitsViewport = (position: { left: number; top: number }) => {
        const left = headingRect.left + position.left
        const top = headingRect.top + position.top
        return left >= 8 && top >= 8 && left + labelRect.width <= window.innerWidth - 8 && top + labelRect.height <= window.innerHeight - 8
      }
      const avoidsGlyphs = (position: { left: number; top: number }) => {
        const labelBox = {
          x: position.left,
          y: position.top,
          right: position.left + labelRect.width,
          bottom: position.top + labelRect.height,
        }
        return glyphBoxes.every((glyph) => {
          const right = glyph.x + glyph.width
          const bottom = glyph.y + glyph.height
          return labelBox.right + 4 < glyph.x || labelBox.x - 4 > right || labelBox.bottom + 4 < glyph.y || labelBox.y - 4 > bottom
        })
      }
      const best = candidates.find((candidate) => fitsViewport(candidate) && avoidsGlyphs(candidate))
      const fallback = candidates[0]
      const chosen = best ?? {
        left: Math.max(8 - headingRect.left, Math.min(fallback.left, window.innerWidth - headingRect.left - labelRect.width - 8)),
        top: headingRect.top + fallback.top < 8 ? box.y + box.height + 12 : fallback.top,
      }
      setLabelPosition((current) => current.left === chosen.left && current.top === chosen.top ? current : chosen)
    }

    updateLabelPosition()
    window.addEventListener('scroll', updateLabelPosition, { passive: true })
    window.addEventListener('resize', updateLabelPosition)
    return () => {
      window.removeEventListener('scroll', updateLabelPosition)
      window.removeEventListener('resize', updateLabelPosition)
    }
  }, [selection])

  const handlePointerMove = (event: React.PointerEvent<HTMLHeadingElement>) => {
    if (event.pointerType !== 'mouse' || !headingRef.current) return
    const rect = headingRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const glyph = glyphsRef.current.find((item) => item.character.trim() && x >= item.box.x && x <= item.box.x + item.box.width && y >= item.box.y && y <= item.box.y + item.box.height)
    if (glyph?.index === selectedIndexRef.current) return

    selectedIndexRef.current = glyph?.index ?? null
    setSelection(glyph ?? null)
  }

  const clearSelection = () => {
    selectedIndexRef.current = null
    setSelection(null)
  }

  const renderGlyphs = (text: string, keyPrefix: string) => Array.from(text).map((character, index) => (
    <span className="tech-text-glyph" data-character={character} key={`${keyPrefix}-${index}`}>{character}</span>
  ))

  return (
    <h1
      className="tech-text-heading"
      id="hero-title"
      ref={headingRef}
      data-reveal="rise"
      onPointerMove={handlePointerMove}
      onPointerLeave={clearSelection}
      aria-label="Building thoughtful digital solutions."
    >
      <span className="tech-text-layout" aria-hidden="true">
        <span className="tech-text-line tech-text-line-primary">{renderGlyphs('Building thoughtful', 'first')}</span>
        <em className="tech-text-line tech-text-line-accent">{renderGlyphs('digital solutions.', 'second')}</em>
      </span>
      <canvas className="tech-text-canvas" ref={canvasRef} aria-hidden="true" />
      {selection && (
        <span
          className="tech-text-selection"
          style={{ left: selection.box.x, top: selection.box.y, width: selection.box.width, height: selection.box.height }}
          aria-hidden="true"
        >
          <span
            className="tech-text-measurement"
            ref={labelRef}
            style={{ left: labelPosition.left - selection.box.x, top: labelPosition.top - selection.box.y }}
          >
            {Math.round(selection.box.width)} × {Math.round(selection.box.height)}
          </span>
          <i /><i /><i /><i />
        </span>
      )}
      <span className="sr-only">Building thoughtful digital solutions.</span>
    </h1>
  )
}

// From Uiverse.io by arthur_6104 - https://uiverse.io/arthur_6104/grumpy-pug-86
// MIT License, Copyright (c) arthur_6104 (Arthur Feltz)
function ProjectBrowser({
  title,
  address,
  index,
  children,
}: {
  title: string
  address: string
  index: number
  children: React.ReactNode
}) {
  return (
    <div
      className="project-browser"
      role="group"
      aria-label={`${title} preview in a dark macOS-style browser window`}
      data-reveal="project"
      style={{ '--reveal-delay': `${index * 90}ms` } as React.CSSProperties}
    >
      <div className="project-browser__tabs-head">
        <div className="project-browser__window-opt" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="project-browser__tab-open">
          <span>{title}</span>
          <span className="project-browser__close-tab" aria-hidden="true">✕</span>
        </div>
      </div>
      <div className="project-browser__toolbar">
        <button type="button" tabIndex={-1} aria-hidden="true">←</button>
        <button type="button" tabIndex={-1} aria-hidden="true" disabled>→</button>
        <input type="text" aria-label={`${title} preview address`} value={address} readOnly />
        <button type="button" tabIndex={-1} aria-hidden="true">⋮</button>
        <button type="button" tabIndex={-1} className="project-browser__star" aria-hidden="true">✰</button>
      </div>
      <div className="project-browser__content">{children}</div>
    </div>
  )
}

function ProjectShowcase({ project, index }: { project: (typeof projects)[number]; index: number }) {
  return (
    <ProjectBrowser
      title={project.title}
      address={new URL(project.url).hostname}
      index={index}
    >
      <div className="project-browser__details-head">
        <p className="project-browser__category">{project.category}</p>
        <span className="project-browser__number">0{index + 1}</span>
      </div>
      <h3 className="project-browser__title">{project.title}</h3>
      <p className="project-browser__description">{project.description}</p>
      <div className="project-browser__divider" aria-hidden="true" />
      <div className="project-browser__tags">
        {project.technologies.map(technology => <span key={technology}>{technology}</span>)}
      </div>
      <ExternalLink href={project.url} className="project-browser__link">
        View project <ArrowUpRight size={15} />
      </ExternalLink>
    </ProjectBrowser>
  )
}

// From Uiverse.io by dovatgabriel - https://uiverse.io/dovatgabriel/tidy-walrus-92
// MIT License, Copyright (c) dovatgabriel (Gabriel)
function PortfolioLoader({ isExiting }: { isExiting: boolean }) {
  const [animationRunning, setAnimationRunning] = useState(false)

  useEffect(() => {
    const firstFrame = window.requestAnimationFrame(() => {
      setAnimationRunning(true)
    })

    return () => {
      window.cancelAnimationFrame(firstFrame)
    }
  }, [])

  return (
    <div
      className={`portfolio-page-loader${isExiting ? ' is-exiting' : ''}${animationRunning ? ' is-running' : ''}`}
      role="status"
      aria-label="Loading portfolio"
      aria-live="polite"
    >
      <div className="uiverse-three-body" aria-hidden="true">
        <div className="uiverse-three-body__dot" />
        <div className="uiverse-three-body__dot" />
        <div className="uiverse-three-body__dot" />
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeDesktopSection, setActiveDesktopSection] = useState('home')
  const [isLoading, setIsLoading] = useState(true)
  const [isLoaderExiting, setIsLoaderExiting] = useState(false)

  useEffect(() => {
    let disposed = false
    let visibleTimer = 0
    let exitTimer = 0
    let watchdogTimer = 0
    let finished = false
    let minimumTimer = 0
    let assetsReady = false
    let minimumElapsed = false

    const hideLoader = () => {
      if (disposed || finished || !assetsReady || !minimumElapsed) return
      finished = true
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.clearTimeout(watchdogTimer)
      visibleTimer = window.setTimeout(() => {
        if (disposed) return
        setIsLoaderExiting(true)
        exitTimer = window.setTimeout(() => {
          if (!disposed) setIsLoading(false)
        }, reducedMotion ? 0 : 450)
      }, reducedMotion ? 450 : 2000)
    }

    const markAssetsReady = () => {
      assetsReady = true
      hideLoader()
    }

    minimumTimer = window.setTimeout(() => {
      minimumElapsed = true
      hideLoader()
    }, 2000)

    const waitForAssets = async () => {
      const fontReady = document.fonts?.ready ?? Promise.resolve()
      const imageReady = Promise.all(
        Array.from(document.images)
          .filter((image) => !image.complete)
          .map((image) =>
            image.decode?.().catch(() => undefined) ??
            new Promise<void>((resolve) => {
              image.addEventListener('load', () => resolve(), { once: true })
              image.addEventListener('error', () => resolve(), { once: true })
            }),
          ),
      )

      await Promise.all([fontReady, imageReady])
      if (!disposed) markAssetsReady()
    }

    void waitForAssets()
    watchdogTimer = window.setTimeout(() => {
      minimumElapsed = true
      markAssetsReady()
    }, 7000)

    return () => {
      disposed = true
      window.clearTimeout(visibleTimer)
      window.clearTimeout(exitTimer)
      window.clearTimeout(watchdogTimer)
      window.clearTimeout(minimumTimer)
    }
  }, [])

  useEffect(() => {
    if (!isLoading) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isLoading])

  useLayoutEffect(() => {
    const root = document.documentElement

    if (isLoading) {
      root.classList.remove('reveal-ready')
      return
    }

    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    root.classList.add('reveal-ready')

    if (reducedMotion.matches) {
      elements.forEach((element) => element.classList.add('reveal-visible'))
      return () => root.classList.remove('reveal-ready')
    }

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('reveal-visible'))
      return () => root.classList.remove('reveal-ready')
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.02) return
        entry.target.classList.add('reveal-visible')
        observer.unobserve(entry.target)
      })
    }, {
      rootMargin: '12% 0px 10% 0px',
      threshold: [0.02, 0.12, 0.25],
    })

    elements.forEach((element) => observer.observe(element))

    const revealNearViewport = () => {
      elements.forEach((element) => {
        if (element.classList.contains('reveal-visible')) return
        const rect = element.getBoundingClientRect()
        if (
          rect.top < window.innerHeight * 1.08 &&
          (
            rect.bottom > -window.innerHeight * 0.08 ||
            rect.bottom < 0
          )
        ) {
          element.classList.add('reveal-visible')
          observer.unobserve(element)
        }
      })
    }

    const handlePreferenceChange = () => {
      if (!reducedMotion.matches) return
      elements.forEach((element) => element.classList.add('reveal-visible'))
    }

    revealNearViewport()
    window.addEventListener('scroll', revealNearViewport, { passive: true })
    window.addEventListener('resize', revealNearViewport)
    reducedMotion.addEventListener?.('change', handlePreferenceChange)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', revealNearViewport)
      window.removeEventListener('resize', revealNearViewport)
      reducedMotion.removeEventListener?.('change', handlePreferenceChange)
      root.classList.remove('reveal-ready')
    }
  }, [isLoading])

  const handleSectionNavigation = (event: React.MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return

    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    const sectionName = link?.getAttribute('href')?.slice(1)
    if (!sectionName) return

    const section = document.querySelector<HTMLElement>(`[data-section="${sectionName}"]`)
    if (!section) return

    event.preventDefault()
    setMenuOpen(false)
    window.requestAnimationFrame(() => {
      section.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }

  useEffect(() => {
    // Block Safari's gesture events while leaving Ctrl+wheel browser zoom untouched.
    const preventGestureZoom = (event: Event) => {
      if (event.cancelable) event.preventDefault()
    }

    document.addEventListener('gesturestart', preventGestureZoom, { passive: false })
    document.addEventListener('gesturechange', preventGestureZoom, { passive: false })

    return () => {
      document.removeEventListener('gesturestart', preventGestureZoom)
      document.removeEventListener('gesturechange', preventGestureZoom)
    }
  }, [])

  useEffect(() => {
    const clearSectionFragment = () => {
      if (!window.location.hash) return
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}`,
      )
    }

    clearSectionFragment()
    window.addEventListener('hashchange', clearSectionFragment)
    return () => window.removeEventListener('hashchange', clearSectionFragment)
  }, [])

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
    const observer = new IntersectionObserver((entries) => {
      const activeEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (activeEntry?.target instanceof HTMLElement) {
        setActiveDesktopSection(activeEntry.target.dataset.section ?? 'home')
      }
    }, { rootMargin: '-20% 0px -65% 0px' })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const nav = (
    <>
      <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
      <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
      <a href="#skills" onClick={() => setMenuOpen(false)}>Skills</a>
      <a href="#projects" onClick={() => setMenuOpen(false)}>Work</a>
      <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
    </>
  )

  return (
    <>
      {isLoading && <PortfolioLoader isExiting={isLoaderExiting} />}
      <main
        onClick={handleSectionNavigation}
        aria-hidden={isLoading ? true : undefined}
        inert={isLoading ? true : undefined}
      >
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Kunal Umredkar portfolio home">
          <strong>Portfolio</strong>
        </a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {desktopNavItems.map(({ label, section, icon: Icon }) => (
            <a
              className={`desktop-nav-link${activeDesktopSection === section ? ' is-active' : ''}`}
              href={`#${section}`}
              aria-current={activeDesktopSection === section ? 'location' : undefined}
              key={section}
            >
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <a className="talk-button" href="mailto:umredkarkunal1@gmail.com">Let's talk <ArrowUpRight size={14} /></a>
        <button className={`menu-button${menuOpen ? ' is-open' : ''}`} type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen(!menuOpen)}>
          <span className="menu-glyph" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <button className={`mobile-nav-backdrop${menuOpen ? ' is-open' : ''}`} type="button" aria-label="Close navigation" tabIndex={menuOpen ? 0 : -1} aria-hidden={!menuOpen} onClick={() => setMenuOpen(false)} />
        <nav id="mobile-navigation" className={`mobile-nav${menuOpen ? ' is-open' : ''}`} aria-label="Mobile navigation" aria-hidden={!menuOpen} inert={!menuOpen}>{nav}</nav>
      </header>

      <section className="hero section-shell" data-section="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow" data-reveal="fade">Web Developer / Cybersecurity Enthusiast</p>
          <TechTextHeading />
          <p className="hero-lead" data-reveal="fade">BCA 2nd-year student at G H Raisoni Skill Tech University, building practical web applications while exploring cybersecurity, AI, data science, and emerging technologies.</p>
          <div className="hero-actions" data-reveal="rise">
            <a className="button primary" href="#projects">Explore my work <ArrowUpRight size={15} /></a>
            <a className="button secondary" href="#about">About me <ArrowRight size={15} /></a>
          </div>
          <p className="metadata" data-reveal="fade">Web Development · Cybersecurity · AI · Data Science</p>
        </div>
        <div className="hero-art" data-reveal="scale">
          <div className="orbit orbit-one" aria-hidden="true" />
          <div className="sage-orb" aria-hidden="true" />
          <ShaderReveal src="/kunal-umredkar.jpeg" alt="Kunal Umredkar wearing a dark suit and tie" />
          <div className="role-card" data-reveal="fade"><small>Build with intention</small><strong>Learn. Build.<br />Secure.</strong><ArrowUpRight size={16} /></div>
          <span className="spark spark-one" aria-hidden="true">✦</span>
          <span className="spark spark-two" aria-hidden="true">+</span>
        </div>
        <CursorGuides />
      </section>

      <section className="about section-shell" data-section="about" aria-labelledby="about-title">
        <p className="eyebrow" data-reveal="fade">01 / About me</p>
        <div className="about-grid">
          <div className="about-copy">
            <h2 id="about-title" data-reveal="rise">Curious by nature.<br /><em>Thoughtful by design.</em></h2>
            <p data-reveal="fade">I’m a BCA 2nd-year student at G H Raisoni Skill Tech University, passionate about web development, cybersecurity, AI, data science, and the ideas that connect them. I enjoy building practical applications, learning new technologies, and improving through every project.</p>
            <p data-reveal="fade">My goal is to become a Cybersecurity Expert and Data Analyst, creating digital solutions that address real-world problems.</p>
            <div className="info-grid" data-reveal="rise">
              <div><small>Focus</small><strong>Web Development, Cybersecurity, AI &amp; Data Science</strong></div>
            </div>
            <div className="principles" aria-label="Working principles" data-reveal="slide-left">
              <div><small>Build</small><span>Make useful things.</span></div>
              <div><small>Learn</small><span>Stay curious.</span></div>
              <div><small>Secure</small><span>Think with care.</span></div>
            </div>
          </div>
          <AnimatedTerminal />
        </div>
      </section>

      <section className="skills section-shell" data-section="skills" aria-labelledby="skills-title">
        <p className="eyebrow" data-reveal="fade">02 / What I do</p>
        <div className="skills-intro">
          <h2 id="skills-title" data-reveal="rise">Skills meet thoughtful execution.</h2>
          <p data-reveal="fade">Thoughtful tools, clear interfaces, and end-to-end digital products.</p>
        </div>
        <div className="skills-grid">
          <div className="skill-cards">
            {skills.map(({ title, detail, description, icon: Icon }, i) => (
              <article
                className="skill-card"
                key={title}
                data-reveal="rise"
                style={{ '--reveal-delay': `${i * 70}ms` } as React.CSSProperties}
              >
                <span className="skill-number">{String(i + 1).padStart(2, '0')}</span>
                <Icon size={21} strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{description}</p>
                <small>{detail}</small>
              </article>
            ))}
          </div>
        </div>
        <div className="skills-dashboard" data-reveal="scale">
          <AnimatedWorkflow />
        </div>
      </section>

      <section className="projects section-shell" data-section="projects" aria-labelledby="projects-title">
        <p className="eyebrow" data-reveal="fade">03 / Selected work</p>
        <div className="projects-heading"><h2 id="projects-title" data-reveal="rise">Projects built with care.</h2><p data-reveal="fade">Explore Calorise, a data-cleaning project, and an invoice management app.</p></div>
        <div className="projects-gallery">
          {projects.map((project, index) => <ProjectShowcase key={project.title} project={project} index={index} />)}
        </div>
      </section>

      <section className="contact section-shell" data-section="contact" aria-labelledby="contact-title">
        <div className="contact-panel">
          <div className="contact-contours" aria-hidden="true"><i /><i /><i /><span /><span /></div>
          <div className="contact-inner">
            <div className="contact-copy">
              <p className="eyebrow" data-reveal="fade">05 / Open to collaboration</p>
              <h2 id="contact-title" data-reveal="rise">Have something<br /><em>brilliant in mind?</em></h2>
            <p className="contact-lead" data-reveal="fade">I’m always interested in learning, collaborating, and building meaningful digital solutions.</p>
            </div>
            <div className="contact-side">
              <a className="button contact-button" href="mailto:umredkarkunal1@gmail.com" data-reveal="slide-right">Start a conversation <ArrowUpRight size={15} /></a>
              <div className="contact-details" data-reveal="fade">
                <a href="mailto:umredkarkunal1@gmail.com"><Mail size={15} /><span>umredkarkunal1@gmail.com</span></a>
              </div>
              <nav className="social-links" aria-label="Social profiles" data-reveal="fade">
                <ExternalLink href="https://linkedin.com/in/kunal-umredkar-904a163a3">LinkedIn</ExternalLink>
                <ExternalLink href="https://github.com/umredkarkunal-star">GitHub</ExternalLink>
                <ExternalLink href="https://instagram.com/kunal_umredkar18">Instagram</ExternalLink>
                <a href="mailto:umredkarkunal1@gmail.com">Email</a>
              </nav>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer section-shell">
        <div className="footer-brand" data-reveal="fade"><div><b>Kunal Umredkar</b><span>Web Developer | Cybersecurity Enthusiast</span></div></div>
        <nav aria-label="Footer navigation" data-reveal="fade"><a href="#home">Home</a><a href="#about">About</a><a href="#projects">Projects</a><a href="#skills">Skills</a><a href="#contact">Contact</a></nav>
        <small data-reveal="fade">© 2026 Kunal Umredkar</small>
      </footer>
      </main>
    </>
  )
}

export default App
