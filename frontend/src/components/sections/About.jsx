import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { getProfile } from "@/data/profile";
import { cn } from "@/lib/utils";

export default async function About() {
  const profile = await getProfile();

  return (
    <section id="about" className="relative scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="About me"
            title="Turning ideas into clean interfaces"
            description="A short introduction about who I am and what I am working on right now."
          />
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Text */}
          <Reveal className="space-y-5">
            {profile.aboutParagraphs.map((paragraph, index) => (
              <p key={index} className="text-sm leading-relaxed text-fg/60 sm:text-base">
                {paragraph}
              </p>
            ))}

            <Button href={profile.resumeUrl} download variant="outline" className="mt-2">
              Download resume
            </Button>
          </Reveal>

          {/* Highlight cards */}
          <div className="space-y-4">
            {profile.aboutHighlights.map((item, index) => (
              <Reveal key={item.title} delay={index * 120}>
                <div className="rounded-2xl border border-fg/10 bg-fg/2 p-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn("h-9 w-1.5 rounded-full bg-gradient-to-b", item.accent)}
                    />
                    <h3 className="font-semibold text-fg">{item.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-fg/55">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
