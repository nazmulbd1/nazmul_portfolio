import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Takes the first letters of a title so we can show it on the cover
// when a project has no screenshot: "3D Portfolio Website" -> "3P".
function getInitials(title) {
  return title
    .split(" ")
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export default function ProjectCard({ project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-fg/8 bg-fg/2 transition-all duration-300 hover:-translate-y-1 hover:border-fg/20 hover:bg-fg/4"
    >
      {/* Cover: a real screenshot when `project.image` is set, otherwise a gradient.
          Text stays white here because the gradient is always dark and vivid. */}
      <div className="relative h-44 overflow-hidden">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={cn(
              "flex h-full w-full items-center justify-center bg-gradient-to-br transition-transform duration-500 group-hover:scale-105",
              project.gradient,
            )}
          >
            <span className="text-4xl font-black tracking-tight text-white/85">
              {getInitials(project.title)}
            </span>
          </div>
        )}

        {/* Small status badge */}
        <span className="absolute top-3 right-3 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur">
          {project.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-[11px] tracking-[0.15em] text-fg/45 uppercase">
          <span>{project.category}</span>
          <span className="h-1 w-1 rounded-full bg-fg/30" />
          <span>{project.year}</span>
        </div>

        <h3 className="mt-2 text-lg font-semibold text-fg transition-colors group-hover:text-brand">
          {project.title}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-fg/55">
          {project.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <span
              key={item}
              className="rounded-full border border-fg/10 bg-fg/5 px-2.5 py-1 text-[11px] text-fg/60"
            >
              {item}
            </span>
          ))}
        </div>

        <span className="text-brand/90 mt-5 text-sm font-medium">
          View details
          <span className="ml-1 inline-block transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
