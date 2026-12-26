'use client'

import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import MailOutline from '@mui/icons-material/MailOutlineOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import SendOutlined from '@mui/icons-material/SendOutlined'
import { useLocale } from '@/i18n/Locale'
import { homeFa } from '@/i18n/home.fa'
import styles from './About.module.css'

export function About() {
  const fa = useLocale().locale === 'fa'
  const contacts = [
    {
      label: fa ? 'موقعیت' : 'Location',
      value: fa ? 'تهران، ایران' : 'Tehran, Iran.',
      icon: LocationOnOutlined,
    },
    {
      label: fa ? 'ایمیل' : 'Email',
      value: 'abolfazlbagheri1644@gmail.com',
      href: 'mailto:abolfazlbagheri1644@gmail.com',
      icon: MailOutline,
    },
    {
      label: fa ? 'تلفن' : 'Phone',
      value: '+989982443602',
      href: 'tel:+989982443602',
      icon: PhoneOutlined,
    },
    {
      label: 'Telegram',
      value: '@a_bagheri1644',
      href: 'https://t.me/a_bagheri1644',
      icon: SendOutlined,
    },
  ]
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <p className="section-label">{fa ? homeFa.about.eyebrow : 'About'}</p>
      <h2 id="about-title">
        {fa ? homeFa.about.title : 'Design, code, and curiosity.'}
      </h2>
      <p className={styles.description}>
        {fa
          ? homeFa.about.description
          : 'I am Abolfazl, a designer and frontend developer interested in building thoughtful digital experiences.'}
      </p>
      <ul
        className={styles.contacts}
        aria-label={fa ? 'اطلاعات تماس' : 'Contact details'}
      >
        {contacts.map(({ label, value, href, icon: Icon }) => {
          const content = (
            <>
              <span className={styles.icon}>
                <Icon aria-hidden="true" />
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{label}</span>
                <bdi>{value}</bdi>
              </span>
            </>
          )
          return (
            <li key={label}>
              {href ? <a href={href}>{content}</a> : <div>{content}</div>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
