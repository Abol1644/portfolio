import { useLocale } from '@/i18n/Locale'
import styles from './DiagramToggle.module.css'

export function DiagramToggle({
  still,
  toggle,
}: {
  still: boolean
  toggle: () => void
}) {
  const fa = useLocale().locale === 'fa'
  const label = still
    ? fa
      ? 'اجرای حرکت'
      : 'Animate diagram'
    : fa
      ? 'نمایش ثابت'
      : 'Show static diagram'
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      title={label}
      aria-label={label}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        width="18"
        height="18"
        fill="currentColor"
      >
        <path d={still ? 'M5 3L17 10 5 17Z' : 'M4 3H8V17H4ZM12 3H16V17H12Z'} />
      </svg>
    </button>
  )
}
