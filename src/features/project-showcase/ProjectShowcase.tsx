import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import OpenInFullIcon from '@mui/icons-material/OpenInFull'
import { ShowcaseInteractions } from './ShowcaseInteractions'
import {
  showcaseLabels as labels,
  type ProjectNote,
  type ProjectPresentation,
} from './presentation'
import styles from './ProjectShowcase.module.css'

type ProjectLink = { slug: string; title: string }

function ProjectNavigation({
  backHref,
  previousProject,
  nextProject,
}: {
  backHref?: string
  previousProject?: ProjectLink
  nextProject?: ProjectLink
}) {
  return (
    <nav
      className={styles.navigation}
      aria-label={labels.archive}
      data-board-nav
    >
      {backHref && (
        <Link
          className={styles.backLink}
          href={backHref}
          data-project-nav={backHref}
          prefetch={false}
        >
          <GridViewRoundedIcon aria-hidden="true" />
          <span>{labels.back}</span>
        </Link>
      )}
      {(previousProject || nextProject) && (
        <div className={styles.projectLinks}>
          {previousProject && (
            <Link
              href={`/projects/${previousProject.slug}/`}
              aria-label={`${labels.previous} — ${previousProject.title}`}
              title={previousProject.title}
              data-project-nav={`/projects/${previousProject.slug}/`}
              prefetch={false}
            >
              <ArrowBackIcon
                className={styles.directional}
                aria-hidden="true"
              />
            </Link>
          )}
          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}/`}
              aria-label={`${labels.next} — ${nextProject.title}`}
              data-project-nav={`/projects/${nextProject.slug}/`}
              prefetch={false}
            >
              <span>{nextProject.title}</span>
              <ArrowForwardIcon
                className={styles.directional}
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}

function Annotation({ note }: { note: ProjectNote }) {
  return (
    <details className={styles.annotation} data-project-note data-board-marker>
      <summary title={note.title}>
        <span className={styles.noteIcon} aria-hidden="true" />
        <span>{note.title}</span>
      </summary>
      <p className={styles.noteBody}>{note.text}</p>
    </details>
  )
}

export function ProjectShowcase({
  title,
  presentation,
  artboardContent,
  navigation,
}: {
  title: string
  presentation: ProjectPresentation
  artboardContent?: ReactNode
  navigation?: {
    backHref?: string
    previousProject?: ProjectLink
    nextProject?: ProjectLink
  }
}) {
  const { category, scope, summary, artboard, highlights, stack } = presentation
  const media = artboard?.media ?? []
  const identity = artboard?.identity

  return (
    <ShowcaseInteractions
      media={media}
      arranged={Boolean(artboard?.workspace)}
      navigation={navigation && <ProjectNavigation {...navigation} />}
    >
      <header className={styles.header} data-board-module="title">
        {category && (
          <p className={styles.eyebrow} data-board-intro>
            {category}
          </p>
        )}
        <h1 className={styles.title} id="project-title" data-board-title>
          {title}
        </h1>
        {(scope || summary) && (
          <div className={styles.intro} data-board-intro>
            {scope && <p className={styles.scope}>{scope}</p>}
            {summary && <p>{summary}</p>}
          </div>
        )}
      </header>

      {media.map(({ image, label, alt, placement, note }, index) => (
        <figure
          className={styles.media}
          key={label}
          data-placement={placement}
          data-board-module={placement ?? 'extra'}
        >
          <figcaption className={styles.caption}>
            <span className={styles.index} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            {label}
          </figcaption>
          <a
            className={styles.preview}
            href={image.src}
            aria-label={labels.inspect(label)}
            aria-haspopup="dialog"
            data-inspect-image={index}
          >
            <Image src={image} alt={alt} loading="eager" />
            <span className={styles.expand} aria-hidden="true">
              <OpenInFullIcon />
            </span>
          </a>
          {note && <Annotation note={note} />}
        </figure>
      ))}

      {identity && (
        <section
          className={styles.identity}
          aria-labelledby="identity-title"
          data-board-module="identity"
        >
          <h2 id="identity-title" className={styles.caption}>
            {labels.identity}
          </h2>
          <div className={styles.identityContent}>
            {identity.image && (
              <Image
                src={identity.image}
                alt={identity.alt ?? ''}
                loading="eager"
              />
            )}
            {identity.colors?.length ? (
              <ul className={styles.palette} aria-label={labels.palette}>
                {identity.colors.map(({ name, hex }) => (
                  <li key={hex}>
                    <span
                      className={styles.swatch}
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                    <span>{name}</span>
                    <span className={styles.hex}>{hex}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {identity.note && <Annotation note={identity.note} />}
        </section>
      )}

      {highlights?.length || stack?.length ? (
        <div className={styles.notes} data-board-module="notes">
          {highlights?.length ? (
            <section aria-labelledby="engineering-title">
              <h2 className={styles.eyebrow} id="engineering-title">
                {labels.engineering}
              </h2>
              <div className={styles.highlights}>
                {highlights.map((note) => (
                  <Annotation note={note} key={note.title} />
                ))}
              </div>
            </section>
          ) : null}
          {stack?.length ? (
            <section aria-labelledby="stack-title">
              <h2 className={styles.eyebrow} id="stack-title">
                {labels.stack}
              </h2>
              <ul className={styles.stack}>
                {stack.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {artboard?.notes?.map((note) => (
        <div
          className={styles.customModule}
          key={note.title}
          data-board-module="extra"
        >
          <Annotation note={note} />
        </div>
      ))}
      {artboardContent && (
        <div className={styles.customModule} data-board-module="extra">
          {artboardContent}
        </div>
      )}
    </ShowcaseInteractions>
  )
}
