import { technologies, technologyCoreCopy as copy } from '@/data/technologies'
import { OrbitalSystem } from './OrbitalSystem'
import { orbitConfig } from './technologyCoreConfig'
import styles from './TechnologyCore.module.css'

export function TechnologyCoreSection() {
  return (
    <section
      id="technology-core"
      className={styles.section}
      aria-labelledby="technology-core-title"
    >
      <div className={styles.heading}>
        <p className="section-label">{copy.eyebrow}</p>
        <h2 id="technology-core-title">{copy.title}</h2>
      </div>
      <div className={styles.composition}>
        <div className={styles.editorial}>
          <h3>{copy.headline}</h3>
          <p>{copy.summary}</p>
          <ol className={styles.legend}>
            {orbitConfig.map((orbit, index) => (
              <li key={orbit.id}>
                <span>0{index + 1}</span>
                {copy.categories[orbit.id]}
              </li>
            ))}
          </ol>
        </div>
        <OrbitalSystem technologies={technologies} copy={copy} />
      </div>
      <div className={styles.readable} aria-labelledby="technology-list-title">
        <h3 id="technology-list-title">{copy.listTitle}</h3>
        <div className={styles.categories}>
          {orbitConfig.map((orbit) => (
            <div key={orbit.id}>
              <h4>{copy.categories[orbit.id]}</h4>
              <ul>
                {technologies
                  .filter((technology) => technology.orbit === orbit.id)
                  .map((technology) => (
                    <li key={technology.id}>
                      <strong>{technology.name}</strong>
                      <p>{technology.description}</p>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
