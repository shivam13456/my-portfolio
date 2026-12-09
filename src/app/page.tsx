import { About } from "@/components/About";
import { AmbientField } from "@/components/AmbientField";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Motion } from "@/components/Motion";
import { Play } from "@/components/Play";
import { Services } from "@/components/Services";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <AmbientField />
      <Motion />
      <Header />
      <main tabIndex={-1}>
        <Hero />
        <About />
        <Services />
        <Work />
        <Experience />
        <Play />
        <Contact />
      </main>
    </>
  );
}
