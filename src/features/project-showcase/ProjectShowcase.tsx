import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import OpenInFullIcon from '@mui/icons-material/OpenInFull'
import { ShowcaseInteractions } from './ShowcaseInteractions'
import {
  showcaseLabels as labels,
  type ProjectNote,
  type ProjectPresentation,
} from './presentation'
import styles from './ProjectShowcase.module.css'

function Annotation({ note }: { note: ProjectNote }) {
  return (
    <details className={styles.annotation} data-project-note>
      <summary>
        <span className={styles.noteIcon} aria-hidden="true" />
        {note.title}
      </summary>
      <p>{note.text}</p>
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
    nextProject?: { slug: string; title: string }
  }
}) {
  const { category, scope, summary, artboard, highlights, stack } = presentation
  const media = artboard?.media ?? []
  const identity = artboard?.identity
  const notes = artboard?.notes
  const { backHref, nextProject } = navigation ?? {}
  const hasArtboard =
    media.length > 0 || identity || notes?.length || artboardContent

  return (
    <ShowcaseInteractions media={media}>
      {backHref && (
        <nav
          className={styles.rail}
          aria-label={labels.archive}
          data-showcase-meta
        >
          <Link className={styles.backLink} href={backHref} prefetch={false}>
            <ArrowBackIcon className={styles.directional} aria-hidden="true" />
            {labels.back}
          </Link>
          <span className={styles.railLabel}>
            <span aria-hidden="true" />
            {labels.archive}
          </span>
        </nav>
      )}

      <header className={styles.header}>
        <div>
          {category && (
            <p className={styles.eyebrow} data-showcase-meta>
              {category}
            </p>
          )}
          <h1 className={styles.title} data-showcase-title>
            {title}
          </h1>
        </div>
        {(scope || summary) && (
          <div className={styles.intro} data-showcase-meta>
            {scope && <p className={styles.scope}>{scope}</p>}
            {summary && <p>{summary}</p>}
          </div>
        )}
      </header>

      {hasArtboard ? (
        <section className={styles.artboard} aria-labelledby="artboard-title">
          <div
            className={styles.dotField}
            data-showcase-dots
            aria-hidden="true"
          />
          <header className={styles.artboardHeader}>
            <h2 id="artboard-title">{labels.artboard}</h2>
            {media.length > 0 && <p>{labels.inspectHint}</p>}
          </header>
          <div className={styles.composition}>
            {media.map(({ image, label, alt, placement, note }, index) => {
              const primary = index === 0
              return (
                <figure
                  className={styles.media}
                  key={label}
                  data-placement={placement}
                  data-showcase-module={primary ? 'primary' : 'support'}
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
                    <Image
                      src={image}
                      alt={alt}
                      loading={primary ? 'eager' : 'lazy'}
                    />
                    <span className={styles.expand} aria-hidden="true">
                      <OpenInFullIcon />
                    </span>
                  </a>
                  {note && <Annotation note={note} />}
                </figure>
              )
            })}
            {identity && (
              <section
                className={styles.identity}
                aria-labelledby="identity-title"
                data-showcase-module="support"
              >
                <h3 id="identity-title" className={styles.caption}>
                  {labels.identity}
                </h3>
                <div className={styles.identityContent}>
                  {identity.image && (
                    <Image src={identity.image} alt={identity.alt ?? ''} />
                  )}
                  {identity.colors?.length ? (
                    <div className={styles.palette}>
                      <h4>{labels.palette}</h4>
                      <ul>
                        {identity.colors.map(({ name, hex }) => (
                          <li key={hex}>
                            <span
                              className={styles.swatch}
                              style={{ backgroundColor: hex }}
                              aria-hidden="true"
                            />
                            <span>{name}</span>
                            <span>{hex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
                {identity.note && <Annotation note={identity.note} />}
              </section>
            )}
            {notes?.map((note) => (
              <div
                className={styles.customModule}
                key={note.title}
                data-showcase-module="support"
              >
                <Annotation note={note} />
              </div>
            ))}
            {artboardContent && (
              <div
                className={styles.customModule}
                data-showcase-module="support"
              >
                {artboardContent}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {highlights?.length || stack?.length ? (
        <div className={styles.projectDetails} data-showcase-details>
          {highlights?.length ? (
            <section aria-labelledby="engineering-title">
              <h2 className={styles.eyebrow} id="engineering-title">
                {labels.engineering}
              </h2>
              <dl className={styles.highlights}>
                {highlights.map(({ title, text }) => (
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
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

      {nextProject && (
        <nav className={styles.nextNav} aria-label={labels.next}>
          <Link
            className={styles.nextLink}
            href={`/projects/${nextProject.slug}/`}
            prefetch={false}
          >
            <span>
              <span className={styles.eyebrow}>{labels.next}</span>
              <span className={styles.nextTitle}>{nextProject.title}</span>
            </span>
            <ArrowForwardIcon
              className={styles.directional}
              aria-hidden="true"
            />
          </Link>
        </nav>
      )}
    </ShowcaseInteractions>
  )
}
