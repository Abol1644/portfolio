import { Hero } from '@/features/home/Hero'
import { ProjectList } from '@/features/home/ProjectList'
import { AmbientEnvironment } from '@/features/home/AmbientEnvironment'
import { LoadingExperience } from '@/features/experience/LoadingExperience'
import { ScrollExperience } from '@/features/experience/ScrollExperience'
import { About } from '@/features/home/About'
import { HomeFooter } from '@/features/home/HomeFooter'
import environment from '@/features/home/AmbientEnvironment.module.css'
import { TechnologyCoreSection } from '@/features/technology-core/TechnologyCoreSection'
import { ProfessionalExperienceSection } from '@/features/professional-experience/ProfessionalExperienceSection'

export default function HomePage() {
  return (
    <>
      <main className={environment.home}>
        <LoadingExperience />
        <ScrollExperience />
        <AmbientEnvironment>
          <Hero />
        </AmbientEnvironment>
        <ProjectList />
        <TechnologyCoreSection />
        <ProfessionalExperienceSection />
        <About />
      </main>
      <HomeFooter />
    </>
  )
}
