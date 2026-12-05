import { processSteps } from "@/data/services";
import SheetHead from "@/components/sheet/SheetHead";

/** How it works: a timeline whose brass line draws down the page as you scroll, lighting each step. */
export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="bp-grid relative py-20 text-white sm:py-28">
      <div className="container-x">
        <SheetHead no={4} label="How it works" id="process-title" dim="4 steps" title="From first visit to final hinge." />
        <ol className="timeline relative mx-auto mt-14 max-w-4xl">
          <span aria-hidden="true" className="absolute bottom-0 left-[1.2rem] top-0 w-px bg-blueprint-line/25 md:left-1/2" />
          <span aria-hidden="true" className="timeline-fill absolute bottom-0 left-[1.2rem] top-0 w-0.5 -translate-x-[0.5px] bg-brass shadow-[0_0_12px_rgb(201_164_92/0.7)] md:left-1/2" />
          {processSteps.map((s, i) => (
            <li key={s.title} className={`timeline-step relative pb-12 pl-16 last:pb-0 md:w-1/2 md:pl-0 ${i % 2 ? "md:ml-auto md:pl-14" : "md:pr-14 md:text-right"}`}>
              <span
                aria-hidden="true"
                className={`timeline-node bp-mono absolute left-0 top-0 grid size-[2.4rem] place-items-center rounded-full border border-blueprint-line/60 bg-blueprint text-xs text-blueprint-line ${i % 2 ? "md:-left-[1.2rem]" : "md:-right-[1.2rem] md:left-auto"}`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <p aria-hidden="true" className="bp-mono text-[0.65rem] uppercase text-blueprint-line">
                Step {String(i + 1).padStart(2, "0")} / {String(processSteps.length).padStart(2, "0")}
              </p>
              <h3 className="mt-1 text-2xl font-semibold text-white sm:text-[1.9rem]">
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
