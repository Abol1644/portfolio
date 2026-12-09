'use client'

import { useLayoutEffect } from 'react'
import { LanguageSwitch, useLocale } from '@/i18n/Locale'
import { homeFa } from '@/i18n/home.fa'
import { syncDocumentMetadata } from '@/i18n/syncDocumentMetadata'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import { homeLinks } from './homeLinks'
import styles from './Hero.module.css'
import { PortraitReveal } from './PortraitReveal'

export function HeroContent({ artwork }: { artwork: string }) {
  const { locale } = useLocale()
  const fa = locale === 'fa'
  useLayoutEffect(() => {
    return syncDocumentMetadata(
      fa ? 'ابوالفضل باقری | نمونه‌کار' : 'Abolfazl Bagheri | Portfolio',
      fa
        ? homeFa.hero.introduction
        : 'Design and development by Abolfazl Bagheri.',
    )
  }, [fa])
  return (
    <section className={styles.hero} id="home" aria-labelledby="hero-title">
      <header className={styles.header} data-home-header data-light-departure>
        <a
          className={styles.monogram}
          data-home-logo
          href="#home"
          aria-label={fa ? homeFa.hero.homeLinkLabel : 'Abolfazl Bagheri, home'}
        >
          <span className={styles.logoWordmark} aria-hidden="true">
            <span>A</span>
            <span className={styles.logoRemainder}>
              <span>bolfazl&nbsp;</span>
            </span>
            <span className={styles.logoAccent}>B</span>
            <span className={styles.logoRemainder}>
              <span>agheri</span>
            </span>
          </span>
        </a>
        <nav
          className={styles.nav}
          aria-label={fa ? homeFa.navigation.label : 'Main navigation'}
        >
          <a className={styles.active} href="#home" aria-current="page">
            {fa ? homeFa.navigation.home : 'Home'}
          </a>
          <a href="#projects">{fa ? homeFa.navigation.projects : 'Projects'}</a>
          <a href="#about">{fa ? homeFa.navigation.about : 'About'}</a>
          <LanguageSwitch />
        </nav>
        <a
          className={styles.headerLink}
          href={homeLinks.resume}
          download="Abolfazl-Bagheri-Resume.pdf"
          aria-label={fa ? homeFa.navigation.downloadResume : 'Download résumé'}
        >
          <span className={styles.downloadLabel}>
            {fa ? homeFa.navigation.downloadResume : 'Download'}
          </span>
          <DownloadOutlinedIcon fontSize="inherit" aria-hidden="true" />
        </a>
      </header>
      <PortraitReveal artwork={artwork} />
      <div className={styles.content} data-light-departure>
        <p className={styles.roles}>
          <span data-intro-roles data-intro-text>
            {fa ? homeFa.hero.roles.uiUxDesigner : 'UI/UX designer'}
          </span>
          <span data-intro-roles data-intro-text data-role-separator>
            ·
          </span>
          <span data-intro-roles data-intro-text>
            {fa ? homeFa.hero.roles.frontendDeveloper : 'Frontend developer'}
          </span>
          <span data-intro-roles data-intro-text data-role-separator>
            ·
          </span>
          <span data-intro-roles data-intro-text>
            {fa ? homeFa.hero.roles.aiBuilder : 'AI builder'}
          </span>
        </p>
        <h1 id="hero-title" className={styles.name}>
          <span data-intro-name data-intro-text>
            {fa ? homeFa.hero.name.first : 'Abolfazl'}
          </span>
          <span data-intro-name data-intro-text>
            {fa ? homeFa.hero.name.last : 'Bagheri'}
          </span>
        </h1>
        <p className={styles.intro} data-intro-description data-intro-text>
          {fa
            ? homeFa.hero.introduction
            : 'Designing and building digital products at the intersection of design, code, and artificial intelligence.'}
        </p>
      </div>
      <a className={styles.scroll} href="#projects" data-light-departure>
        {fa ? homeFa.hero.scroll : 'Scroll'} <span aria-hidden="true">↓</span>
      </a>
    </section>
  )
}
