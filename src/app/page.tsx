import BuildStory from "@/components/sections/BuildStory";
import Services from "@/components/sections/Services";
import Portfolio from "@/components/sections/Portfolio";
import DesignIdeas from "@/components/sections/DesignIdeas";
import Process from "@/components/sections/Process";
import Quote from "@/components/sections/Quote";

export default function Home() {
  return (
    <>
      <BuildStory />
      {/* Phones get the builder only; the rest of the site lives on its own sheets (see the menu). */}
      <div className="hidden lg:block">
        <Services />
        <Portfolio />
        <DesignIdeas />
        <Process />
        <Quote />
      </div>
    </>
  );
}
