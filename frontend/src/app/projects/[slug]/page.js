import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Button from "@/components/ui/Button";
import { getAllProjectSlugs, getProjectBySlug } from "@/data/projects";
import { cn } from "@/lib/utils";

// Next.js 16: with cacheComponents enabled, generateStaticParams must return
// at least one param, otherwise the build fails.
export async function generateStaticParams() {
  return getAllProjectSlugs();
}

export async function generateMetadata({ params }) {
  // In Next.js 16 `params` is a Promise and has to be awaited.
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: "Project not found | Nazmul Sheikh Nahid" };
  }

  return {
    title: `${project.title} | Nazmul Sheikh Nahid`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <section className="px-5 pt-32 pb-20 sm:px-8 sm:pt-36 sm:pb-28">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/projects"
          className="text-sm text-fg/50 transition-colors hover:text-fg"
        >
          ← Back to all projects
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-[11px] tracking-[0.15em] text-fg/45 uppercase">
          <span>{project.category}</span>
          <span className="h-1 w-1 rounded-full bg-fg/30" />
          <span>{project.year}</span>
          <span className="rounded-full border border-fg/15 bg-fg/5 px-3 py-1 tracking-normal text-fg/70 normal-case">
            {project.status}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold text-fg sm:text-4xl">
          {project.title}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-fg/60 sm:text-base">
          {project.summary}
        </p>

        {/* Cover image or gradient. The gradient text stays white on purpose. */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-fg/10">
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              width={960}
              height={540}
              className="h-auto w-full object-cover"
            />
          ) : (
            <div
              className={cn(
                "flex h-64 w-full items-center justify-center bg-gradient-to-br sm:h-80",
                project.gradient,
              )}
            >
              <span className="text-5xl font-black tracking-tight text-white/85">
                {project.title.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Description + features */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2 className="text-lg font-semibold text-fg">About this project</h2>
            <p className="mt-4 text-sm leading-relaxed text-fg/60">
              {project.description}
            </p>

            <h2 className="mt-10 text-lg font-semibold text-fg">Key features</h2>
            <ul className="mt-4 space-y-3">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-fg/60">
                  <span className="text-brand mt-1 text-xs">◆</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <aside className="space-y-8">
            <div className="rounded-2xl border border-fg/10 bg-fg/2 p-6">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/60 uppercase">
                Tech stack
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-fg/10 bg-fg/5 px-3 py-1 text-[11px] text-fg/70"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {(project.links.live && project.links.live !== "#") ||
            (project.links.github && project.links.github !== "#") ? (
              <div className="flex flex-col gap-3">
                {project.links.live && project.links.live !== "#" ? (
                  <Button href={project.links.live} external>
                    Live demo
                  </Button>
                ) : null}
                {project.links.github && project.links.github !== "#" ? (
                  <Button href={project.links.github} external variant="outline">
                    Source code
                  </Button>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
