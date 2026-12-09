'use client'

import { cloneElement, type ReactElement, type SVGAttributes } from 'react'
import { GitHubCalendar, type Activity } from 'react-github-calendar'
import { useLocale } from '@/i18n/Locale'
import { homeFa } from '@/i18n/home.fa'
import styles from './HomeFooter.module.css'

const username = 'Abol1644'
const theme = {
  dark: ['#203039', '#0b544d', '#08756a', '#069d84', 'var(--accent)'],
}
const persianMonth = new Intl.DateTimeFormat('fa', {
  calendar: 'gregory',
  month: 'short',
  timeZone: 'UTC',
})
const persianMonths = Array.from({ length: 12 }, (_, month) =>
  persianMonth.format(Date.UTC(2024, month, 1)),
)
const english = {
  title: 'GitHub activity',
  total: '{{count}} contributions in the last 12 months',
  unavailable: 'Activity is currently unavailable here.',
  less: 'Less',
  more: 'More',
}

export function GitHubActivity() {
  const { locale } = useLocale()
  const fa = locale === 'fa'
  const copy = fa ? homeFa.githubActivity : english
  const date = new Intl.DateTimeFormat(locale, {
    calendar: 'gregory',
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
  const number = new Intl.NumberFormat(locale)

  return (
    <section
      className={styles.activity}
      aria-labelledby="github-activity-title"
      dir={fa ? 'rtl' : 'ltr'}
    >
      <a
        id="github-activity-title"
        className={styles.profile}
        href={`https://github.com/${username}`}
      >
        {copy.title} <span aria-hidden="true">↗</span>
      </a>
      <div className={styles.chart} dir="ltr">
        <GitHubCalendar
          username={username}
          year="last"
          colorScheme="dark"
          theme={theme}
          blockSize={10}
          blockMargin={3}
          blockRadius={1}
          fontSize={12}
          showWeekdayLabels={false}
          errorMessage={copy.unavailable}
          labels={{
            ...(fa ? { months: persianMonths } : {}),
            totalCount: copy.total,
            legend: { less: copy.less, more: copy.more },
          }}
          renderBlock={(
            block: ReactElement<SVGAttributes<SVGRectElement>>,
            day: Activity,
          ) => {
            const dayLabel = date.format(new Date(`${day.date}T00:00:00Z`))
            const count = number.format(day.count)
            const activityLabel = fa
              ? `${count} مشارکت`
              : `${count} ${day.count === 1 ? 'contribution' : 'contributions'}`
            return cloneElement(
              block,
              {},
              <title>{`${dayLabel} · ${activityLabel}`}</title>,
            )
          }}
        />
      </div>
    </section>
  )
}
