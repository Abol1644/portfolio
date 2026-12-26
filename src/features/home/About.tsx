'use client'
import { useLocale } from '@/i18n/Locale'
import styles from './About.module.css'
import { homeFa } from '@/i18n/home.fa'
export function About() {
  const { locale } = useLocale()
  const fa = locale === 'fa'
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <p className="section-label">{fa ? homeFa.about.eyebrow : 'About'}</p>
      <h2 id="about-title">
        {fa ? homeFa.about.title : 'Design, code, and curiosity.'}
      </h2>
      <p>
        {fa
          ? homeFa.about.description
          : 'I am Abolfazl, a designer and frontend developer interested in building thoughtful digital experiences.'}
      </p>
      <ul
        className={styles.contacts}
        aria-label={fa ? 'اطلاعات تماس' : 'Contact details'}
      >
        <li>{fa ? 'تهران، ایران' : 'Tehran, Iran.'}</li>
        <li>
          <a href="mailto:abolfazlbagheri1644@gmail.com">
            <bdi>abolfazlbagheri1644@gmail.com</bdi>
          </a>
        </li>
        <li>
          <a href="tel:+989213128629">
            <bdi>+989213128629</bdi>
          </a>
        </li>
        <li>
          <a href="https://t.me/a_bagheri1644">Telegram</a>
        </li>
      </ul>
    </section>
  )
}
