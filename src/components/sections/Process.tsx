import { processSteps } from "@/data/services";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="bp-grid relative overflow-hidden py-16 sm:py-24">
      <div className="container-x">
        <SectionHeading light id="process-title" eyebrow="How it works" title="From first visit to final hinge in four steps" />
        <ol className="reveal-group unfold-group relative mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((s, i) => (
            <li key={s.title} className="relative border border-blueprint-line/40 bg-blueprint-900/40 p-6 backdrop-blur-[1px]">
              {/* drafting corner marks */}
              <span aria-hidden="true" className="absolute -left-px -top-px size-3 border-l-2 border-t-2 border-brass" />
              <span aria-hidden="true" className="absolute -bottom-px -right-px size-3 border-b-2 border-r-2 border-brass" />
              <p className="bp-mono text-[0.7rem] uppercase text-blueprint-line" aria-hidden="true">
                Step {String(i + 1).padStart(2, "0")} / {String(processSteps.length).padStart(2, "0")}
              </p>
              <span className="mt-1 block font-display text-5xl font-semibold text-brass" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-sans text-xl font-semibold text-white">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-2 text-blueprint-line">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
