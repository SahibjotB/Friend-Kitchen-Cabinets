import type { Metadata } from "next";
import Image from "next/image";
import { company, designIdeasMailto } from "@/data/company";
import { ideaSteps } from "@/components/sections/DesignIdeas";
import QuoteForm from "@/components/sections/QuoteForm";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Free Design Ideas From a Photo of Your Room",
  description:
    "Send a photo of your kitchen, washroom or closet and get free design ideas showing new custom cabinets in your space. Serving Brampton and the GTA.",
  alternates: { canonical: "/design-ideas" },
};

const tips = [
  "Stand in a corner or doorway so we can see as much of the room as possible.",
  "Turn the lights on and take photos in the daytime if you can.",
  "Add one photo from each side of the room.",
  "Rough measurements help, but they aren't required.",
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. Design ideas are free with no obligation. If you like one, we'll book a free consultation and quote.",
  },
  {
    q: "What will I get back?",
    a: "A few design ideas made from your photos, in different styles and colours, sent to your email. They're AI-assisted previews to help you picture the options, so details like exact sizes and hardware are worked out with you before anything is built.",
  },
  {
    q: "What do you do with my photos?",
    a: "We only use them to design for you. We never post your photos or your home without your permission.",
  },
  {
    q: "Which rooms can I send?",
    a: "Kitchens, washrooms, closets, laundry rooms, mudrooms, home offices and living room walls. If it needs cabinets, send it.",
  },
];

export default function DesignIdeasPage() {
  return (
    <>
      <section className="bg-sage-50 py-12 sm:py-20">
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-walnut">Free design ideas</p>
            <h1 className="mt-2 text-[2.3rem] font-semibold leading-tight sm:text-5xl">
              See your room with new cabinets before you spend a dollar
            </h1>
            <p className="mt-4 max-w-xl text-lg text-graphite">
              Send us a photo of your kitchen, washroom or closet. We&apos;ll send back a few design ideas showing
              what {company.name} could build in your space.
            </p>
            <div className="mt-7 grid gap-3 sm:flex">
              <a href="#send" className={buttonClass("primary", "w-full sm:w-auto")}>Upload Room Photos</a>
              <a href={designIdeasMailto} className={buttonClass("secondary", "w-full sm:w-auto")}>Email Your Photos</a>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] shadow-soft">
            <div className="parallax absolute inset-0">
              <Image
              src="/images/kitchens/gray-granite-kitchen-2.jpg"
              alt="Gray kitchen with a granite island built by Friends Kitchen Cabinets"
              fill
              preload
              sizes="(min-width:1024px) 45vw, 92vw"
              className="object-cover"
            />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how" className="py-14 sm:py-20">
        <div className="container-x">
          <h2 id="how" className="reveal text-[2rem] font-semibold sm:text-[2.4rem]">How it works</h2>
          <ol className="reveal-group mt-8 grid gap-5 md:grid-cols-3">
            {ideaSteps.map((s, i) => (
              <li key={s.title} className="rounded-[var(--radius-card)] bg-white p-6 shadow-soft">
                <span aria-hidden="true" className="font-display text-5xl font-semibold text-oak">{String(i + 1).padStart(2, "0")}</span>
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

      <section id="send" aria-labelledby="send-title" className="scroll-mt-20 bg-white py-14 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="send-title" className="text-[2rem] font-semibold sm:text-[2.4rem]">Send your photos</h2>
            <p className="mt-3 text-lg text-graphite">Upload up to 6 photos here, or email as many as you like.</p>

            <div className="reveal mt-6 rounded-[var(--radius-card)] bg-linen p-5 ring-1 ring-charcoal/5">
              <h3 className="font-sans text-lg font-semibold">Prefer email?</h3>
              <p className="mt-1 text-graphite">Attach your photos and send them to:</p>
              <a href={designIdeasMailto} className="mt-2 block break-all text-xl font-semibold text-walnut underline-offset-4 hover:underline">
                {company.email}
              </a>
              <p className="mt-2 text-sm text-graphite">Tell us the room, the styles you like and your city.</p>
            </div>

            <h3 className="mt-8 font-sans text-lg font-semibold">Tips for great photos</h3>
            <ul className="mt-3 space-y-2 text-graphite">
              {tips.map((t) => (
                <li key={t} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-oak" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal">
            <QuoteForm variant="ideas" />
          </div>
        </div>
      </section>

      <section aria-labelledby="faq" className="py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <h2 id="faq" className="text-[2rem] font-semibold sm:text-[2.4rem]">Questions</h2>
          <div className="reveal mt-6 divide-y divide-charcoal/10 rounded-[var(--radius-card)] bg-white shadow-soft">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5 sm:p-6">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl text-oak transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-graphite">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
