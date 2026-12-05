import Hero from "@/components/sections/Hero";
import BuildStory from "@/components/sections/BuildStory";
import Services from "@/components/sections/Services";
import Portfolio from "@/components/sections/Portfolio";
import DesignIdeas from "@/components/sections/DesignIdeas";
import Process from "@/components/sections/Process";
import Quote from "@/components/sections/Quote";
import Ticker from "@/components/ui/Ticker";

export default function Home() {
  return (
    <>
      <BuildStory />
      <Hero />
      <Services />
      <Ticker words={["Shaker", "Slab", "Walnut", "Quartz", "Brass", "Sage", "Oak", "Calacatta"]} />
      <Portfolio />
      <DesignIdeas />
      <Ticker dark reverse words={["Measured", "Drafted", "Built", "Installed", "Loved"]} />
      <Process />
      <Quote />
    </>
  );
}
