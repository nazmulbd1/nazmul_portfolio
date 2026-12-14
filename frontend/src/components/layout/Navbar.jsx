"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { cn } from "@/lib/utils";

// The ids must match the section ids used on the home page.
const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

// Kept outside the component so the array reference never changes.
const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export default function Navbar({ profile }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const scrollActiveId = useScrollSpy(SECTION_IDS);

  // On non-home routes the scroll-spy has no sections to observe, so derive
  // the active id from the pathname instead of relying on scroll position.
  const activeId = pathname === "/"
    ? scrollActiveId
    : pathname.startsWith("/projects")
      ? "projects"
      : "";

  // Give the navbar a background once the page is scrolled a little.
  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 20);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isScrolled
          ? "border-b border-fg/10 bg-ink/80 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-xs font-bold text-white">
            {profile.initials}
          </span>
          <span className="hidden text-sm font-semibold text-fg sm:block">
            {profile.name}
          </span>
        </Link>

        {/* Desktop menu */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;

            return (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  className={cn(
                    "relative block rounded-full px-4 py-2 text-sm transition-colors",
                    isActive ? "text-fg" : "text-fg/60 hover:text-fg",
                  )}
                >
                  {item.label}
                  {isActive ? (
                    <span className="absolute inset-x-4 bottom-0.5 h-px bg-gradient-to-r from-violet-500 to-cyan-400" />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          {/* Light / dark switch */}
          <ThemeToggle />

          {/* Desktop resume link */}
          <a
            href={profile.resumeUrl}
            download
            className="hidden rounded-full border border-fg/15 px-5 py-2 text-sm text-fg/85 transition-colors hover:border-fg/40 hover:bg-fg/5 md:block"
          >
            Resume
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-fg/10 md:hidden"
          >
            <span className="relative block h-4 w-5">
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-5 rounded bg-fg transition-all duration-300",
                  isOpen ? "top-2 rotate-45" : "top-0.5",
                )}
              />
              <span
                className={cn(
                  "absolute top-2 left-0 h-0.5 w-5 rounded bg-fg transition-all duration-300",
                  isOpen ? "opacity-0" : "opacity-100",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-5 rounded bg-fg transition-all duration-300",
                  isOpen ? "top-2 -rotate-45" : "top-3.5",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {isOpen ? (
        <div className="border-t border-fg/10 bg-ink/95 backdrop-blur-xl md:hidden">
          <ul className="space-y-1 px-5 py-4">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "block rounded-xl px-4 py-3 text-sm transition-colors",
                    activeId === item.id
                      ? "bg-fg/5 text-fg"
                      : "text-fg/65 hover:bg-fg/5 hover:text-fg",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={profile.resumeUrl}
                download
                onClick={() => setIsOpen(false)}
                className="mt-2 block rounded-xl border border-fg/15 px-4 py-3 text-center text-sm text-fg/85"
              >
                Download Resume
              </a>
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
