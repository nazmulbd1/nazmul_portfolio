import Link from "next/link";
import { cacheLife } from "next/cache";

// The copyright year is read inside a cached function because `new Date()`
// counts as an unstable value during prerendering in Next.js 16.
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

const FOOTER_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#contact", label: "Contact" },
  { href: "/projects", label: "All projects" },
];

export default async function Footer({ profile }) {
  const year = await getCurrentYear();

  return (
    <footer className="border-t border-fg/10 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-x-2 gap-y-10 px-5 py-14 sm:px-8 grid-cols-2 md:grid-cols-3 md:gap-x-10">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-xs font-bold text-white">
              {profile.initials}
            </span>
            <span className="text-sm font-semibold text-fg">{profile.name}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg/50">
            {profile.tagline}
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/70 uppercase">
            Navigate
          </h3>
          <ul className="mt-4 space-y-2">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm text-fg/50 transition-colors hover:text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="min-w-0">
          <h3 className="text-xs font-semibold tracking-[0.2em] text-fg/70 uppercase">
            Get in touch
          </h3>
          <ul className="mt-4 space-y-2">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="text-sm text-fg/50 transition-colors hover:text-fg truncate block"
              >
                {profile.email}
              </a>
            </li>
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-fg/50 transition-colors hover:text-fg"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-fg/5 px-5 py-6 sm:px-8">
        <p className="mx-auto max-w-6xl text-center text-xs text-fg/35">
          © {year} {profile.name}. Built with Next.js, Tailwind CSS and React Three Fiber.
        </p>
      </div>
    </footer>
  );
}
