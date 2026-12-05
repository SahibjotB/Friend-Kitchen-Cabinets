import type { Metadata } from "next";
import MobileWork from "@/components/mobile/MobileWork";
import PortfolioGrid from "@/components/sections/PortfolioGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import DesignIdeas from "@/components/sections/DesignIdeas";
import Button from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Custom kitchens, vanities, closets and organizers we've built for families across Brampton and the GTA.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <MobileWork />
      <div className="hidden lg:block">
        <section className="py-12 sm:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="Portfolio" title="Projects we're proud of" intro="Filter by room to find ideas for your own home. Every photo is a real job built by our team." />
            <div className="mt-8">
              <PortfolioGrid syncUrl />
            </div>
          </div>
        </section>
        <DesignIdeas />
        <section className="py-14 text-center">
          <div className="container-x">
            <h2 className="text-3xl font-semibold">Like what you see?</h2>
            <p className="mt-2 text-lg text-graphite">Get a free, no-obligation quote for your space.</p>
            <Button href="/#quote" className="mt-6">Get a Free Quote</Button>
          </div>
        </section>
      </div>
    </>
  );
}
