import { processSteps } from "@/data/services";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="bg-sage-50 py-16 sm:py-24">
      <div className="container-x">
        <SectionHeading id="process-title" eyebrow="How it works" title="From first visit to final hinge in four steps" />
        <ol className="reveal-group mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((s, i) => (
            <li key={s.title} className="relative rounded-[var(--radius-card)] bg-white p-6 shadow-soft">
              <span className="font-display text-5xl font-semibold text-oak" aria-hidden="true">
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
