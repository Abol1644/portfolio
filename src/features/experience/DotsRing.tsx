import styles from './LoadingExperience.module.css'

// Adapted from loading-ui Dots Ring (MIT); see public/licenses/loading-ui-MIT.txt.
export function DotsRing() {
  const dotCount = 8
  const dotScale = 0.2
  const radius = 0.34
  return (
    <span className={styles.ring} aria-hidden="true">
      {Array.from({ length: dotCount }, (_, index) => {
        const angle = (index / dotCount) * Math.PI * 2
        const x = (Math.sin(angle) * radius * 100).toFixed(2)
        const y = (-Math.cos(angle) * radius * 100).toFixed(2)
        return (
          <span
            key={index}
            className={styles.dotPosition}
            style={{
              width: `${dotScale * 100}%`,
              height: `${dotScale * 100}%`,
              transform: `translate(-50%, -50%) translate(${x}cqmin, ${y}cqmin)`,
            }}
          >
            <span
              className={styles.dot}
              style={{ animationDelay: `${(index - dotCount) / dotCount}s` }}
            />
          </span>
        )
      })}
    </span>
  )
}
