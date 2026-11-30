
import Hero from "../sections/Hero";
import About from "../sections/About";
import Skills from "../sections/Skills";
import Projects from "../sections/Projects";
import Achievements from "../sections/Achievements";
import Contact from "../sections/Contact";
import Education from "../sections/Education";

function Home() {
  return (
    <main className="overflow-hidden bg-[#0B0B14]">
      <Hero />
      <About />
      <Education/>
      <Skills />
      <Projects />
      <Achievements />
      <Contact />
    </main>
  );
}

export default Home;
