// Skills data, loaded from MongoDB through the backend API.
// Cached with the "skills" cache tag (invalidated by the backend webhook after
// an admin edit). FALLBACK_SKILL_GROUPS mirrors the seed data and is only used
// when the API is unreachable, so `next build` never fails.

import { cacheLife, cacheTag } from "next/cache";
import { fetchContent } from "@/lib/contentApi";

const FALLBACK_SKILL_GROUPS = [
  {
    title: "Frontend",
    description: "The stack I use to build user interfaces.",
    accent: "from-violet-500 to-indigo-500",
    status: "",
    skills: [
      { name: "HTML5", short: "HT" },
      { name: "CSS3", short: "CS" },
      { name: "Bootstrap", short: "Bs" },
      { name: "JavaScript", short: "Js" },
      { name: "React.js", short: "Re" },
      { name: "Tailwind CSS", short: "Tw" },
      { name: "Next.js", short: "Nx" },
    ],
  },
  {
    title: "Backend",
    description: "Currently learning — building APIs with the MERN stack.",
    accent: "from-cyan-500 to-emerald-500",
    status: "Learning",
    skills: [
      { name: "Node.js", short: "Nd" },
      { name: "Express.js", short: "Ex" },
      { name: "MongoDB", short: "Mg" },
    ],
  },
];

function normalizeGroup(group) {
  return {
    title: group.title,
    description: group.description || "",
    accent: group.accent || "from-violet-500 to-indigo-500",
    status: group.status || "",
    skills: Array.isArray(group.skills)
      ? group.skills.map((skill) => ({ name: skill.name, short: skill.short || "" }))
      : [],
  };
}

// All skill groups, in the order set from the admin dashboard.
export async function getSkillGroups() {
  "use cache";
  cacheTag("skills");

  const data = await fetchContent("/content/skills");
  const list = Array.isArray(data?.skillGroups) ? data.skillGroups : null;

  if (list) {
    cacheLife("hours");
    return list.map(normalizeGroup);
  }

  cacheLife("minutes");
  return FALLBACK_SKILL_GROUPS.map(normalizeGroup);
}
