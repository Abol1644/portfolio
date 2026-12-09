'use client'
import { useLocale } from '@/i18n/Locale'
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
    </section>
  )
}
