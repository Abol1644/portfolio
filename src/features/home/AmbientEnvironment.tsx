import type { ReactNode } from 'react'
import styles from './AmbientEnvironment.module.css'

export function AmbientEnvironment({ children }: { children: ReactNode }) {
  return (
    <div className={styles.environment}>
      <div className={styles.light} aria-hidden="true" data-ambient-light />
      <div
        className={styles.projectsSurface}
        aria-hidden="true"
        data-projects-surface
      />
      {children}
    </div>
  )
}
