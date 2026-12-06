import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import { homeLinks } from './homeLinks'
import styles from './Hero.module.css'
import { PortraitReveal } from './PortraitReveal'

const portraitArtwork = readFileSync(
  join(process.cwd(), 'design', 'ascii-art.txt'),
  'utf8',
)

export function Hero() {
  return (
    <section className={styles.hero} id="home" aria-labelledby="hero-title">
      <header className={styles.header} data-home-header data-light-departure>
        <a
          className={styles.monogram}
          data-home-logo
          href="#home"
          aria-label="Abolfazl Bagheri, home"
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
        <nav className={styles.nav} aria-label="Main navigation">
          <a className={styles.active} href="#home" aria-current="page">
            Home
          </a>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
        </nav>
        <a
          className={styles.headerLink}
          href={homeLinks.resume}
          download="Abolfazl-Bagheri-Resume.pdf"
          aria-label="Download résumé"
        >
          <span className={styles.downloadLabel}>Download</span>
          <DownloadOutlinedIcon fontSize="inherit" aria-hidden="true" />
        </a>
      </header>
      <PortraitReveal artwork={portraitArtwork} />
      <div className={styles.content} data-light-departure>
        <p className={styles.roles}>
          <span data-intro-roles data-intro-text>
            UI/UX designer
          </span>
          <span data-intro-roles data-intro-text data-role-separator>
            ·
          </span>
          <span data-intro-roles data-intro-text>
            Frontend developer
          </span>
          <span data-intro-roles data-intro-text data-role-separator>
            ·
          </span>
          <span data-intro-roles data-intro-text>
            AI builder
          </span>
        </p>
        <h1 id="hero-title" className={styles.name}>
          <span data-intro-name data-intro-text>
            Abolfazl
          </span>
          <span data-intro-name data-intro-text>
            Bagheri
          </span>
        </h1>
        <p className={styles.intro} data-intro-description data-intro-text>
          Designing and building digital products at the intersection of design,
          code, and artificial intelligence.
        </p>
      </div>
      <a className={styles.scroll} href="#projects" data-light-departure>
        Scroll <span aria-hidden="true">↓</span>
      </a>
    </section>
  )
}
