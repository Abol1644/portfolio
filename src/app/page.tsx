import { Hero } from '@/features/home/Hero'
import { ProjectList } from '@/features/home/ProjectList'
import { AmbientEnvironment } from '@/features/home/AmbientEnvironment'
import { LoadingExperience } from '@/features/experience/LoadingExperience'
import { ScrollExperience } from '@/features/experience/ScrollExperience'
import environment from '@/features/home/AmbientEnvironment.module.css'
import { TechnologyCoreSection } from '@/features/technology-core/TechnologyCoreSection'
import { ProfessionalExperienceSection } from '@/features/professional-experience/ProfessionalExperienceSection'

export default function HomePage() {
  return (
    <main className={environment.home}>
      <LoadingExperience />
      <ScrollExperience />
      <AmbientEnvironment>
        <Hero />
      </AmbientEnvironment>
      <ProjectList />
      <TechnologyCoreSection />
      <ProfessionalExperienceSection />
      <section
        className="about-section"
        id="about"
        aria-labelledby="about-title"
      >
        <p className="section-label">About</p>
        <h2 id="about-title">Design, code, and curiosity.</h2>
        <p>
          I am Abolfazl, a designer and frontend developer interested in
          building thoughtful digital experiences.
        </p>
      </section>
    </main>
  )
}
