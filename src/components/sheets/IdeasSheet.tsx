import { ideaSteps } from "@/data/ideas";
import QuoteForm from "@/components/sections/QuoteForm";
import { company, designIdeasMailto } from "@/data/company";
import { ChapterHero, NextChapter, SheetHeading } from "./kit";
import StylePicker from "./StylePicker";

export default function IdeasSheet({ faqs, tips }: { faqs: { q: string; a: string }[]; tips: string[] }) {
  return (
    <div>
      <ChapterHero
        href="/design-ideas"
        eyebrow="Free design ideas"
        title="See your room with new cabinets first"
        intro="Send a photo of your kitchen, washroom or closet. We send back a few design ideas, free."
        img="/images/kitchens/white-shaker-glass-kitchen-2.jpg"
        alt="White shaker kitchen with glass uppers and a marble-look island"
      >
        <a href="#send-photos" className="inline-flex min-h-12 items-center rounded-xl bg-brass px-6 font-semibold text-blueprint-900 active:scale-[0.97]">
          Send room photos
        </a>
      </ChapterHero>

      <section className="bp-grid py-14 text-white">
        <SheetHeading dark kicker="30-second quiz" title="Find your style" hint="Tap the one you like more" />
        <div className="mt-6">
          <StylePicker />
        </div>
      </section>

      <section className="bg-linen py-14">
        <SheetHeading kicker="How it works" title="Three steps, no cost" />
        <ol className="m-stack sheet-x mt-6 space-y-4 lg:grid lg:max-w-6xl lg:grid-cols-3 lg:gap-5 lg:space-y-0 lg:[&>li]:static">
          {ideaSteps.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as React.CSSProperties} className="rounded-2xl bg-white p-6 shadow-[0_18px_40px_-22px_rgb(8_26_46/0.45)] ring-1 ring-charcoal/5">
              <span aria-hidden="true" className="font-display text-5xl font-semibold text-oak-light">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-sans text-xl font-semibold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mt-1.5 text-graphite">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="send-photos" className="scroll-mt-20 bg-white py-14">
        <SheetHeading kicker="Upload" title="Send your photos" />
        <ul className="sheet-x mt-4 max-w-2xl space-y-1.5 text-[0.95rem] text-graphite">
          {tips.slice(0, 3).map((t) => (
            <li key={t} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-oak" />
              {t}
            </li>
          ))}
        </ul>
        <div className="sheet-x mt-6 max-w-2xl">
          <QuoteForm variant="ideas" />
          <a href={designIdeasMailto} className="mt-4 block text-center font-semibold text-walnut underline-offset-4">
            Or email them to {company.email}
          </a>
        </div>
      </section>

      <section className="bg-linen py-14">
        <SheetHeading kicker="Questions" title="Good to know" />
        <div className="sheet-x mt-5 max-w-3xl space-y-2.5">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white p-5 shadow-soft">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[1.05rem] font-semibold">
                {f.q}
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-linen text-xl text-oak transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-graphite">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <NextChapter from="/design-ideas" />
    </div>
  );
}
