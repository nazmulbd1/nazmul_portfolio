import ProjectCard from "@/components/ui/ProjectCard";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { getProjects } from "@/data/projects";

export const metadata = {
  title: "Projects | Nazmul Sheikh Nahid",
  description: "All projects built by Nazmul Sheikh Nahid while learning frontend and backend development.",
};

// Full list of projects. The home page only shows the featured ones.
export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <section className="px-5 pt-32 pb-20 sm:px-8 sm:pt-36 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Portfolio"
            title="All projects"
            description="Practice projects and real work across frontend and full-stack development."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 80} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
