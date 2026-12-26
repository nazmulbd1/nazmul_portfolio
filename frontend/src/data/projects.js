// Project data, loaded from MongoDB through the backend API.
//
// The functions below are cached with the "projects" cache tag. When the admin
// changes a project, the backend calls the frontend's /api/revalidate webhook,
// which invalidates this tag so the pages update instantly.
//
// FALLBACK_PROJECTS is only used when the API is unreachable (for example a
// production build on a machine where the backend is not running). It mirrors
// the seed data in backend/src/scripts/seed.js.

import { cacheLife, cacheTag } from "next/cache";
import { fetchContent } from "@/lib/contentApi";

// Number of projects shown on the home page.
export const featuredProjectCount = 3;

const FALLBACK_PROJECTS = [
  {
    slug: "e-commerce-website",
    title: "Ecobazar",
    category: "Frontend",
    year: "2026",
    status: "Completed",
    summary:
      "An organic e-commerce storefront with category filtering, product browsing and a responsive shopping interface.",
    description:
      "Built with React.js, Next.js and Tailwind CSS to deliver a clean online grocery shopping experience.",
    tech: ["Next.js", "React.js", "Tailwind CSS"],
    features: [
      "Responsive product catalog and category filters",
      "Clean, modern storefront UI",
    ],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    image: "/images/Ecobazar-Organic.webp",
    links: { live: "https://nazmulbd.vercel.app/", github: "https://github.com/nazmulbd1/ecobazar" },
  },
  {
    slug: "kahalur-uttorsuri",
    title: "Kahalur Uttorsuri",
    category: "Full-stack",
    year: "2026",
    status: "Completed",
    summary:
      "A community organization web platform with activities, archive, team, membership and bilingual support.",
    description:
      "Built with Next.js on the frontend and Node.js, Express.js and MongoDB on the backend, featuring member authentication and dark mode.",
    tech: ["Next.js", "React.js", "Tailwind CSS", "Node.js", "Express.js", "MongoDB"],
    features: [
      "Member authentication and join flow",
      "Bilingual Bangla/English interface with dark mode",
    ],
    gradient: "from-violet-600 via-indigo-600 to-cyan-500",
    image: "/images/kahalur_uttorsuri.webp",
    links: {
      live: "https://kahalur-uttorsuri.vercel.app/",
      github: "https://github.com/nazmulbd1/kahalur_uttorsuri",
    },
  },
  {
    slug: "business-website",
    title: "Slate",
    category: "Frontend",
    year: "2026",
    status: "Completed",
    summary: "A modern responsive business website with clean typography and interactive sections.",
    description:
      "Designed and built with Next.js and Tailwind CSS focusing on visual polish and responsive layout.",
    tech: ["Next.js", "React.js", "Tailwind CSS"],
    features: [
      "Responsive multi-section landing layout",
      "Fast static rendering with Next.js",
    ],
    gradient: "from-sky-500 via-blue-500 to-indigo-500",
    image: "/images/slate.webp",
    links: { live: "https://slatebd.vercel.app/", github: "https://github.com/nazmulbd1/slate" },
  },
];

// Fills in safe defaults so components never have to guard against missing fields.
function normalizeProject(project) {
  return {
    slug: project.slug,
    title: project.title,
    category: project.category || "Frontend",
    year: project.year || "",
    status: project.status || "In progress",
    summary: project.summary || "",
    description: project.description || "",
    tech: Array.isArray(project.tech) ? project.tech : [],
    features: Array.isArray(project.features) ? project.features : [],
    gradient: project.gradient || "from-violet-600 via-indigo-600 to-cyan-500",
    image: project.image || null,
    links: {
      live: project.links?.live || "#",
      github: project.links?.github || "#",
    },
  };
}

// All projects, newest ordering controlled by the `order` field.
export async function getProjects() {
  "use cache";
  cacheTag("projects");

  const data = await fetchContent("/content/projects");
  const list = Array.isArray(data?.projects) ? data.projects : null;

  if (list) {
    cacheLife("hours");
    return list.map(normalizeProject);
  }

  // Keep fallback cache short while remaining eligible for the static App Shell.
  cacheLife("minutes");
  return FALLBACK_PROJECTS.map(normalizeProject);
}

// The projects shown on the home page.
export async function getFeaturedProjects() {
  const projects = await getProjects();
  return projects.slice(0, featuredProjectCount);
}

// One project by its URL slug, or null when nothing matches.
export async function getProjectBySlug(slug) {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

// The slugs used by generateStaticParams for /projects/[slug].
export async function getAllProjectSlugs() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}
