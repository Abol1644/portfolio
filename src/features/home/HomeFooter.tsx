import { GitHubActivity } from './GitHubActivity'
import styles from './HomeFooter.module.css'

export function HomeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.signature}>
        <p className={styles.name} lang="en" dir="ltr">
          <span>Abolfazl</span> Bagheri
        </p>
      </div>
      <GitHubActivity />
    </footer>
  )
}
