'use client'

import Link from 'next/link'
import { LanguageSwitch, useLocale, useWorkspaceLabels } from '@/i18n/Locale'
import { interfaceFa } from '@/i18n/interface.fa'
import { useRouter, useSelectedLayoutSegment } from 'next/navigation'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import ArrowBack from '@mui/icons-material/ArrowBack'
import ArrowForward from '@mui/icons-material/ArrowForward'
import ViewSidebarOutlined from '@mui/icons-material/ViewSidebarOutlined'
import FolderOutlined from '@mui/icons-material/FolderOutlined'
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown'
import Close from '@mui/icons-material/Close'
import { numberLabel } from './presentation'
import { workspaceProjects as projects } from './workspaceProjects'
import styles from './ProjectShowcase.module.css'

const compact = '(max-width: 960px)'
const pathFor = (index: number) => '/projects/' + projects[index].slug + '/'

export function Workspace({ children }: { children: ReactNode }) {
  const labels = useWorkspaceLabels()
  const { locale } = useLocale()
  const slug = useSelectedLayoutSegment()
  const current = projects.findIndex((project) => project.slug === slug)
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [small, setSmall] = useState(false)
  const drawer = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const outgoing = useRef<Animation[]>([])
  const requested = useRef<string | null>(null)

  function cancelExit() {
    outgoing.current.forEach((animation) => animation.cancel())
    outgoing.current = []
  }

  useEffect(() => {
    const query = matchMedia(compact)
    function sync() {
      setSmall(query.matches)
      setMobileOpen(false)
    }
    sync()
    query.addEventListener('change', sync)
    const cancel = () => {
      cancelExit()
      requested.current = null
      setMobileOpen(false)
    }
    window.addEventListener('popstate', cancel)
    return () => {
      query.removeEventListener('change', sync)
      window.removeEventListener('popstate', cancel)
      cancelExit()
    }
  }, [])

  useLayoutEffect(() => {
    if (requested.current === slug) requested.current = null
    cancelExit()
    if (panel.current) panel.current.scrollTop = 0
  }, [slug])

  useEffect(() => {
    if (!mobileOpen) return
    const focusTimer = window.setTimeout(() => {
      drawer.current
        ?.querySelector<HTMLElement>('[aria-current="page"]')
        ?.focus()
    }, 250)
    function keys(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false)
        toggle.current?.focus()
      }
      if (event.key === 'Tab' && drawer.current) {
        const controls = Array.from(
          drawer.current.querySelectorAll<HTMLElement>(
            'button:enabled,a[href],summary',
          ),
        ).filter((control) => control.getClientRects().length > 0)
        const first = controls[0],
          last = controls[controls.length - 1]
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault()
          const target = event.shiftKey ? last : first
          target.focus()
        }
      }
    }
    document.addEventListener('keydown', keys)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', keys)
    }
  }, [mobileOpen])

  function navigate(index: number) {
    const target = projects[index]
    const pending = requested.current
    cancelExit()
    if (mobileOpen) {
      setMobileOpen(false)
      toggle.current?.focus()
    }
    if (target.slug === slug && !pending) return
    requested.current = target.slug
    const push = () => router.push(pathFor(index), { scroll: false })
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !panel.current ||
      pending
    ) {
      push()
      return
    }
    const article = panel.current.firstElementChild
    const exit = article?.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        {
          transform: 'translateY(-10px)',
          opacity: 0.35,
        },
      ],
      { duration: 115, easing: 'ease-in', fill: 'forwards' },
    )
    if (!exit) {
      push()
      return
    }
    const title = article
      ?.querySelector('[data-title]')
      ?.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-28%)' }],
        { duration: 115, easing: 'ease-in', fill: 'forwards' },
      )
    outgoing.current = title ? [exit, title] : [exit]
    exit.onfinish = () => {
      if (requested.current === target.slug) push()
    }
  }

  function projectLink(index: number, content: ReactNode, label?: string) {
    if (!projects[index])
      return (
        <button type="button" disabled aria-label={label}>
          {content}
        </button>
      )
    return (
      <Link
        href={pathFor(index)}
        prefetch={false}
        scroll={false}
        aria-label={label}
        aria-current={index === current ? 'page' : undefined}
        onNavigate={(event) => {
          event.preventDefault()
          navigate(index)
        }}
      >
        {content}
      </Link>
    )
  }

  return (
    <div
      className={styles.workspace}
      dir={locale === 'fa' ? 'rtl' : 'ltr'}
      data-workspace
      data-collapsed={collapsed || undefined}
      data-open={mobileOpen || undefined}
    >
      <header className={styles.bar}>
        <button
          ref={toggle}
          type="button"
          aria-controls="project-explorer"
          aria-expanded={small ? mobileOpen : !collapsed}
          aria-label={labels.toggle}
          onClick={() => {
            if (matchMedia(compact).matches) setMobileOpen(!mobileOpen)
            else setCollapsed(!collapsed)
          }}
        >
          <ViewSidebarOutlined aria-hidden="true" />
          <span>
            {locale === 'fa' ? interfaceFa.visible.Explorer : 'Explorer'}
          </span>
        </button>
        <span className={styles.brand}>
          {labels.workspace} <LanguageSwitch />
        </span>
        <Link href="/" prefetch={false} className={styles.home}>
          {locale === 'fa' ? (
            <ArrowForward aria-hidden="true" />
          ) : (
            <ArrowBack aria-hidden="true" />
          )}
          {labels.home}
        </Link>
      </header>
      {mobileOpen && (
        <button
          className={styles.scrim}
          tabIndex={-1}
          aria-label={labels.closeExplorer}
          onClick={() => {
            setMobileOpen(false)
            toggle.current?.focus()
          }}
        />
      )}
      <aside
        ref={drawer}
        id="project-explorer"
        className={styles.drawer}
        aria-label={labels.explorer}
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen || undefined}
        inert={small ? !mobileOpen : collapsed}
      >
        <div className={styles.drawerHeading}>
          <h2>{labels.explorer}</h2>
          <button
            className={styles.closeDrawer}
            aria-label={labels.closeExplorer}
            onClick={() => {
              setMobileOpen(false)
              toggle.current?.focus()
            }}
          >
            <Close />
          </button>
        </div>
        <details open className={styles.group}>
          <summary>
            <KeyboardArrowDown />
            <FolderOutlined />
            {labels.projects}
          </summary>
          <nav aria-label={labels.projects} className={styles.tree}>
            <div
              className={styles.selection}
              style={{ transform: 'translateY(' + current * 100 + '%)' }}
            />
            {projects.map((project, index) => (
              <div
                key={project.slug}
                style={{ animationDelay: 170 + index * 48 + 'ms' }}
              >
                {projectLink(index, project.title)}
              </div>
            ))}
          </nav>
        </details>
        <nav className={styles.navigation} aria-label={labels.navigation}>
          <div className={styles.count}>
            <span>
              {locale === 'fa' ? interfaceFa.visible.Navigation : 'Navigation'}
            </span>
            <span>
              <b>{numberLabel(current + 1, locale)}</b> /{' '}
              {numberLabel(projects.length, locale)}
            </span>
          </div>
          <div className={styles.track}>
            <div
              style={{
                transform: 'scaleX(' + (current + 1) / projects.length + ')',
              }}
            />
          </div>
          <div className={styles.arrows}>
            {projectLink(
              current - 1,
              locale === 'fa' ? <ArrowForward /> : <ArrowBack />,
              labels.previous,
            )}
            {projectLink(
              current + 1,
              locale === 'fa' ? <ArrowBack /> : <ArrowForward />,
              labels.next,
            )}
          </div>
        </nav>
      </aside>
      <main
        className={styles.artboard}
        ref={panel}
        inert={mobileOpen}
        data-artboard
      >
        {children}
      </main>
    </div>
  )
}
