// One-off seeder: copies the portfolio's original content into MongoDB.
//
// Usage (from the backend folder):
//   npm run seed          -> creates anything that is missing (safe, non-destructive)
//   npm run seed -- --force -> wipes the content collections and re-inserts everything
//
// Run this once after setting up the database so the site is never empty.

const mongoose = require("mongoose");

const connectDatabase = require("../config/db");
const Project = require("../models/Project");
const SkillGroup = require("../models/SkillGroup");
const Profile = require("../models/Profile");

const SEED_PROJECTS = [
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
    image: "",
    links: { live: "#", github: "#" },
    order: 0,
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
      "A practice project for learning the MERN stack. The frontend is built with React.js and Tailwind CSS, and the backend exposes REST endpoints built with Express.js and MongoDB. This project is where I practise connecting a real database to a React interface.",
    tech: ["React.js", "Tailwind CSS", "Node.js", "Express.js", "MongoDB"],
    features: [
      "Create, read, update and delete tasks",
      "REST API built with Express.js",
      "Data stored in MongoDB",
      "Loading and error states on the frontend",
    ],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    image: "",
    links: { live: "#", github: "#" },
    order: 1,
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
    image: "",
    links: { live: "#", github: "#" },
    order: 2,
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
    image: "",
    links: { live: "#", github: "#" },
    order: 3,
  },
];

const SEED_SKILL_GROUPS = [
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
    order: 0,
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
    order: 1,
  },
];

const SEED_PROFILE = {
  name: "Nazmul Sheikh Nahid",
  initials: "NSN",
  role: "Frontend Developer",
  tagline: "I build fast, modern and animated web interfaces.",
  description:
    "Frontend developer focused on React.js and Next.js. Currently learning backend development with Node.js, Express.js and MongoDB to become a full-stack (MERN) developer.",
  availability: "Open to freelance & remote work",
  email: "your-email@example.com",
  resumeUrl: "/resume.pdf",
  avatar: "",
  socials: [
    { label: "GitHub", href: "https://github.com/your-username" },
    { label: "LinkedIn", href: "https://linkedin.com/in/your-username" },
    { label: "Facebook", href: "https://facebook.com/your-username" },
    { label: "Twitter", href: "https://twitter.com/your-username" },
    { label: "WhatsApp", href: "https://wa.me/your-number" },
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

async function seedProjects(force) {
  if (force) {
    await Project.deleteMany({});
    await Project.insertMany(SEED_PROJECTS);
    return `${SEED_PROJECTS.length} projects re-created`;
  }

  let created = 0;
  for (const project of SEED_PROJECTS) {
    const exists = await Project.exists({ slug: project.slug });
    if (!exists) {
      await Project.create(project);
      created += 1;
    }
  }
  return `${created} new project(s) added`;
}

async function seedSkillGroups(force) {
  if (force) {
    await SkillGroup.deleteMany({});
    await SkillGroup.insertMany(SEED_SKILL_GROUPS);
    return `${SEED_SKILL_GROUPS.length} skill groups re-created`;
  }

  const total = await SkillGroup.estimatedDocumentCount();
  if (total > 0) return "skill groups already present, skipped";

  await SkillGroup.insertMany(SEED_SKILL_GROUPS);
  return `${SEED_SKILL_GROUPS.length} skill groups added`;
}

async function seedProfile(force) {
  const existing = await Profile.findOne();

  if (!existing) {
    await Profile.create(SEED_PROFILE);
    return "profile created";
  }

  if (force) {
    await Profile.findByIdAndUpdate(existing._id, SEED_PROFILE, { runValidators: true });
    return "profile overwritten";
  }

  return "profile already present, skipped";
}

async function main() {
  const force = process.argv.includes("--force");

  await connectDatabase();
  console.log(`Seeding content${force ? " (force mode)" : ""}...`);

  console.log(`- ${await seedProjects(force)}`);
  console.log(`- ${await seedSkillGroups(force)}`);
  console.log(`- ${await seedProfile(force)}`);

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
