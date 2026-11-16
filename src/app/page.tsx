import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Motion } from "@/components/Motion";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <Motion />
      <Header />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Work />
        <About />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
