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
    slug: "portfolio-website",
    title: "3D Portfolio Website",
    category: "Frontend",
    year: "2026",
    status: "In progress",
    summary:
      "A modern personal portfolio with a 3D hero animation, smooth scrolling and a responsive layout.",
    description:
      "This portfolio is built with Next.js App Router and Tailwind CSS. The hero section uses React Three Fiber to render an animated 3D object, and every section animates into view as you scroll. A contact form posts messages to an Express + MongoDB backend.",
    tech: ["Next.js", "React.js", "Tailwind CSS", "React Three Fiber"],
    features: [
      "3D animated hero rendered with React Three Fiber",
      "Scroll-reveal animations with the IntersectionObserver API",
      "Fully responsive layout with a mobile navigation menu",
      "Contact form connected to an Express.js API",
    ],
    gradient: "from-violet-600 via-indigo-600 to-cyan-500",
    image: null,
    links: { live: "#", github: "#" },
  },
  {
    slug: "task-manager",
    title: "Task Manager App",
    category: "Full-stack",
    year: "2026",
    status: "In progress",
    summary:
      "A CRUD task manager where users can create, update and delete their daily tasks.",
    description:
      "A practice project for learning the MERN stack. The frontend is built with React.js and Tailwind CSS, and the backend exposes REST endpoints built with Express.js and MongoDB.",
    tech: ["React.js", "Tailwind CSS", "Node.js", "Express.js", "MongoDB"],
    features: [
      "Create, read, update and delete tasks",
      "REST API built with Express.js",
      "Data stored in MongoDB",
      "Loading and error states on the frontend",
    ],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    image: null,
    links: { live: "#", github: "#" },
  },
  {
    slug: "product-landing-page",
    title: "Product Landing Page",
    category: "Frontend",
    year: "2025",
    status: "Completed",
    summary:
      "A responsive one-page landing site built with plain HTML, CSS and Bootstrap.",
    description:
      "One of my early practice projects. The goal was to get comfortable with semantic HTML, the Bootstrap grid system and responsive breakpoints before moving on to React.js.",
    tech: ["HTML5", "CSS3", "Bootstrap"],
    features: [
      "Mobile-first responsive layout",
      "Bootstrap grid and components",
      "Sticky navigation bar with smooth scrolling",
      "Reusable section styling",
    ],
    gradient: "from-orange-500 via-amber-500 to-yellow-400",
    image: null,
    links: { live: "#", github: "#" },
  },
  {
    slug: "weather-app",
    title: "Weather App",
    category: "Frontend",
    year: "2025",
    status: "Completed",
    summary: "A small weather app that fetches live data from a public REST API.",
    description:
      "Built to practise working with APIs in React.js: fetching data with async/await, handling loading and error states, and rendering the result with Tailwind CSS.",
    tech: ["React.js", "Tailwind CSS", "REST API"],
    features: [
      "Search weather by city name",
      "Async data fetching with loading and error states",
      "Clean card based layout with Tailwind CSS",
    ],
    gradient: "from-sky-500 via-blue-500 to-indigo-500",
    image: null,
    links: { live: "#", github: "#" },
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
  cacheLife("hours");

  const data = await fetchContent("/content/projects");
  const list = Array.isArray(data?.projects) ? data.projects : null;

  return (list ?? FALLBACK_PROJECTS).map(normalizeProject);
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
