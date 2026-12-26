// Profile data, loaded from MongoDB through the backend API.
// Cached with the "profile" cache tag (invalidated by the backend webhook after
// an admin edit). FALLBACK_PROFILE mirrors the seed data and is only used when
// the API is unreachable, so `next build` never fails.

import { cacheLife, cacheTag } from "next/cache";
import { fetchContent } from "@/lib/contentApi";

const FALLBACK_PROFILE = {
  name: "Nazmul Sheikh Nahid",
  initials: "NSN",
  role: "Frontend Developer",
  tagline: "I build fast, modern and animated web interfaces.",
  description:
    "Frontend developer focused on React.js and Next.js. Currently learning backend development with Node.js, Express.js and MongoDB to become a full-stack (MERN) developer.",
  availability: "Open to freelance & remote work",
  email: "nazmulsheikhnahid@gmail.com",
  resumeUrl: "/resume.pdf",
  avatar: "/images/avatar.webp",
  avatarPosition: { x: 50, y: 0 },
  socials: [
    { label: "GitHub", href: "https://github.com/nazmulbd1" },
    { label: "Facebook", href: "https://www.facebook.com/nazmulsheikhnahid.1" },
    { label: "WhatsApp", href: "https://wa.me/8801748052136" },
  ],
  aboutParagraphs: [
    "I am Nazmul Sheikh Nahid, a frontend developer who enjoys turning ideas into clean, interactive interfaces. I started with HTML and CSS, then moved on to JavaScript, React.js, Tailwind CSS and Next.js.",
    "Right now I am learning backend development with Node.js, Express.js and MongoDB, so I can build complete full-stack applications from the database to the user interface.",
  ],
  aboutHighlights: [
    {
      title: "Frontend",
      text: "Comfortable building responsive pages with React.js, Next.js and Tailwind CSS.",
      accent: "from-violet-500 to-indigo-500",
    },
    {
      title: "Backend (learning)",
      text: "Building REST APIs step by step with Node.js, Express.js and MongoDB.",
      accent: "from-cyan-500 to-emerald-500",
    },
    {
      title: "Goal",
      text: "Become a full-stack MERN developer and ship complete products end to end.",
      accent: "from-pink-500 to-orange-400",
    },
  ],
};

function normalizeProfile(raw) {
  return {
    name: raw.name || "",
    initials: raw.initials || "",
    role: raw.role || "",
    tagline: raw.tagline || "",
    description: raw.description || "",
    availability: raw.availability || "",
    email: raw.email || "",
    resumeUrl: raw.resumeUrl || "/resume.pdf",
    avatar: raw.avatar || "",
    avatarPosition: {
      x: raw.avatarPosition?.x ?? 50,
      y: raw.avatarPosition?.y ?? 50,
    },
    socials: Array.isArray(raw.socials)
      ? raw.socials.map((social) => ({ label: social.label, href: social.href }))
      : [],
    aboutParagraphs: Array.isArray(raw.aboutParagraphs) ? raw.aboutParagraphs : [],
    aboutHighlights: Array.isArray(raw.aboutHighlights)
      ? raw.aboutHighlights.map((item) => ({
          title: item.title,
          text: item.text,
          accent: item.accent || "from-violet-500 to-indigo-500",
        }))
      : [],
  };
}

// The single profile document used by the whole site.
export async function getProfile() {
  "use cache";
  cacheTag("profile");

  const data = await fetchContent("/content/profile");
  if (data?.profile) {
    cacheLife("hours");
    return normalizeProfile(data.profile);
  }

  // Keep fallback cache short so transient backend outages recover quickly,
  // while keeping stale >= 300s so Next.js 16 Cache Components can prerender the App Shell.
  cacheLife("minutes");
  return normalizeProfile(FALLBACK_PROFILE);
}
