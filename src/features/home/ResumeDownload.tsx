'use client'

import { useRef, useState } from 'react'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import CloseIcon from '@mui/icons-material/Close'
import { useLocale } from '@/i18n/Locale'
import { homeFa } from '@/i18n/home.fa'
import { homeLinks } from './homeLinks'
import heroStyles from './Hero.module.css'
import styles from './ResumeDownload.module.css'

export function ResumeDownload() {
  const { locale } = useLocale()
  const fa = locale === 'fa'
  const dialog = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)

  function open() {
    setClosing(false)
    dialog.current?.showModal()
  }

  function close() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.current?.close()
    } else {
      setClosing(true)
    }
  }

  return (
    <>
      <button
        type="button"
        className={heroStyles.headerLink}
        aria-haspopup="dialog"
        aria-label={fa ? homeFa.navigation.downloadResume : 'Download résumé'}
        onClick={open}
      >
        <span className={heroStyles.downloadLabel}>
          {fa ? homeFa.navigation.downloadResume : 'Download'}
        </span>
        <DownloadOutlinedIcon fontSize="inherit" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        dir={fa ? 'rtl' : 'ltr'}
        data-closing={closing || undefined}
        aria-labelledby="resume-dialog-title"
        aria-describedby="resume-dialog-description"
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect()
            if (
              event.clientX < rect.left || event.clientX > rect.right ||
              event.clientY < rect.top || event.clientY > rect.bottom
            ) close()
          }
        }}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && closing) {
            dialog.current?.close()
            setClosing(false)
          }
        }}
      >
        <div className={styles.panel}>
          <button
            type="button"
            className={styles.close}
            aria-label={fa ? 'بستن' : 'Close'}
            onClick={close}
          >
            <CloseIcon fontSize="small" />
          </button>
          <h2 id="resume-dialog-title">{fa ? 'دانلود رزومه' : 'Download résumé'}</h2>
          <p id="resume-dialog-description">
            {fa ? 'نسخه مورد نظر را انتخاب کنید.' : 'Choose your preferred language.'}
          </p>
          <div className={styles.options}>
            {(['en', 'fa'] as const).map((language) => (
              <a
                key={language}
                href={homeLinks.resumes[language]}
                download={`Abolfazl-Bagheri-Resume-${language.toUpperCase()}.pdf`}
                onClick={close}
                lang={language}
              >
                <span>{language === 'en' ? (fa ? 'انگلیسی' : 'English') : (fa ? 'فارسی' : 'Persian')}</span>
                <DownloadOutlinedIcon fontSize="small" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
