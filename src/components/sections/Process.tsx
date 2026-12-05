import { processSteps } from "@/data/services";
import SectionHeading from "@/components/ui/SectionHeading";
import ScrollSketch from "@/components/motion/ScrollSketch";

export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="relative overflow-hidden bg-white py-24 sm:py-32">
      {/* a full kitchen elevation sketched across the section while you read the steps */}
      <ScrollSketch sketch="kitchen" start={1.1} end={-0.1} strokeWidth={1} className="pointer-events-none absolute -right-[10%] bottom-0 w-[80%] max-w-5xl text-oak/15 lg:w-[60%]">
        <div className="aspect-[400/260]" />
      </ScrollSketch>
      <div className="container-x relative">
        <SectionHeading id="process-title" eyebrow="How it works" title="From first visit to final hinge in four steps" />
        <ol className="reveal-group unfold-group mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {processSteps.map((s, i) => (
            <li key={s.title} className="relative border-t border-charcoal/15 pt-6">
              <span aria-hidden="true" className="draw-x absolute -top-px left-0 block h-0.5 w-full bg-oak" />
              <span aria-hidden="true" className="block font-display text-5xl font-semibold text-oak-light">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-sans text-xl font-semibold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 text-graphite">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
