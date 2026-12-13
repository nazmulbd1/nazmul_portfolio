import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSkillGroups } from "@/data/skills";
import { cn } from "@/lib/utils";

export default async function Skills() {
  const skillGroups = await getSkillGroups();

  return (
    <section id="skills" className="relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Skills"
            title="Technologies I work with"
            description="The frontend tools I use every day, plus the backend stack I am currently learning."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {skillGroups.map((group, index) => (
            <Reveal key={group.title} delay={index * 120} className="h-full">
              <div className="h-full rounded-3xl border border-fg/10 bg-fg/2 p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-fg">{group.title}</h3>
                  {group.status ? (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] text-emerald-500 dark:text-emerald-300">
                      {group.status}
                    </span>
                  ) : null}
                </div>

                <p className="mt-2 text-sm text-fg/50">{group.description}</p>

                <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center gap-3 rounded-2xl border border-fg/10 bg-fg/3 p-3 transition-colors hover:border-fg/25 hover:bg-fg/6"
                    >
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-xs font-bold text-white",
                          group.accent,
                        )}
                      >
                        {skill.short}
                      </span>
                      <span className="text-sm text-fg/75">{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
