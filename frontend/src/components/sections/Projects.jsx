import Button from "@/components/ui/Button";
import ProjectCard from "@/components/ui/ProjectCard";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { getFeaturedProjects } from "@/data/projects";

export default async function Projects() {
  const featuredProjects = await getFeaturedProjects();

  return (
    <section id="projects" className="relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Portfolio"
            title="Featured projects"
            description="A few things I have built while learning frontend and backend development."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProjects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 100} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button href="/projects" variant="outline" size="lg">
            View all projects
          </Button>
        </div>
      </div>
    </section>
  );
}
