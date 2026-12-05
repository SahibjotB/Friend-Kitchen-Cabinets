import Hero from "@/components/sections/Hero";
import BuildStory from "@/components/sections/BuildStory";
import Services from "@/components/sections/Services";
import Portfolio from "@/components/sections/Portfolio";
import DesignIdeas from "@/components/sections/DesignIdeas";
import Process from "@/components/sections/Process";
import Quote from "@/components/sections/Quote";

export default function Home() {
  return (
    <>
      <Hero />
      <BuildStory />
      <Services />
      <Portfolio />
      <DesignIdeas />
      <Process />
      <Quote />
    </>
  );
}
