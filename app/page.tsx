import Hero from '@/components/Hero';
import Intro from '@/components/Intro';
import {
  ExperienceSection,
  Footer,
  HonorsEducationSection,
  ProjectsSection,
  ResearchSection,
  WritingSection,
} from '@/components/Sections';

export default function Home() {
  return (
    <>
      <Intro />
      <main>
        <Hero />
        <ExperienceSection />
        <ResearchSection />
        <ProjectsSection />
        <WritingSection />
        <HonorsEducationSection />
      </main>
      <Footer />
    </>
  );
}
