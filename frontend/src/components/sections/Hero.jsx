import Button from "@/components/ui/Button";
import SocialLinks from "@/components/ui/SocialLinks";
import HeroOrbit from "@/components/sections/HeroOrbit";

export default function Hero({ profile }) {
  return (
    <section
      id="home"
      className="relative scroll-mt-24 overflow-hidden pt-32 pb-20 sm:pt-36 sm:pb-28"
    >
      {/* Background decorations */}
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="animate-glow pointer-events-none absolute -top-40 -left-32 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-20 -right-32 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-8">
        {/* Text */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-fg/10 bg-fg/5 px-4 py-1.5 text-xs text-fg/70">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {profile.availability}
          </span>

          <p className="mt-6 text-xs tracking-[0.3em] text-fg/45 uppercase">
            Hello, I am
          </p>

          <h1 className="mt-3 text-4xl leading-tight font-bold text-fg sm:text-5xl lg:text-6xl">
            {profile.name}
          </h1>

          <p className="mt-4 text-xl font-semibold sm:text-2xl">
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
              {profile.role}
            </span>
          </p>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-fg/60 sm:text-base">
            {profile.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/#projects" size="lg">
              View my projects
            </Button>
            <Button href={profile.resumeUrl} download variant="outline" size="lg">
              Download resume
            </Button>
          </div>

          {/* Social icons: email + profiles, each with a brand-tinted hover */}
          <SocialLinks socials={profile.socials} email={profile.email} className="mt-8" />
        </div>

        {/* Orbiting skill badges around the profile photo */}
        <HeroOrbit profile={profile} />
      </div>
    </section>
  );
}
