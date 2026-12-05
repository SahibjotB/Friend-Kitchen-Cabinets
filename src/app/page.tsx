import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Portfolio from "@/components/sections/Portfolio";
import BeforeAfter from "@/components/sections/BeforeAfter";
import Process from "@/components/sections/Process";
import Quote from "@/components/sections/Quote";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Portfolio />
      <BeforeAfter />
      <Process />
      <Quote />
    </>
  );
}
