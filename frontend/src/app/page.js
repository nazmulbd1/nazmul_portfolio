import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import { getProfile } from "@/data/profile";

// Home page: every section is stacked top to bottom.
// Hero and Contact are client components, so the profile is fetched here and
// passed down as a prop. About, Skills and Projects fetch their own data.
export default async function Home() {
  const profile = await getProfile();

  return (
    <>
      <Hero profile={profile} />
      <About />
      <Skills />
      <Projects />
      <Contact profile={profile} />
    </>
  );
}
