import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import PortfolioGrid from "./PortfolioGrid";

export default function Portfolio() {
  return (
    <section id="portfolio" aria-labelledby="portfolio-title" className="bp-grid-light py-16 sm:py-24">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading id="portfolio-title" eyebrow="Our work" title="Recent projects across the GTA" />
          <Button href="/portfolio" variant="secondary" className="self-start md:self-auto">
            View all projects
          </Button>
        </div>
        <div className="mt-8">
          <PortfolioGrid limit={6} />
        </div>
      </div>
    </section>
  );
}
