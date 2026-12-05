import Image from "next/image";
import Link from "next/link";
import { company, designIdeasMailto } from "@/data/company";
import { buttonClass } from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";

export const ideaSteps = [
  { title: "Send a photo", text: "Snap your kitchen, washroom or closet as it is today. Upload it here or email it to us." },
  { title: "Get design ideas", text: "We email you back a few different looks for your room, so you can picture the options." },
  { title: "Pick your favourite", text: "Like one? We measure, refine it with you in 3D and give you a free quote." },
];

/** Free design ideas: a plain photo turns into the finished look as you scroll. */
export default function DesignIdeas() {
  return (
    <section id="design-ideas" aria-labelledby="ideas-title" className="overflow-hidden bg-linen py-24 sm:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <SectionHeading
            id="ideas-title"
            eyebrow="Free design ideas"
            title="Send us a photo. See your room redone."
            intro="Not sure what you want yet? Send a picture of your space and we'll send back a few design ideas. Free, with no obligation."
          />
          <ol className="reveal-group mt-9 space-y-5">
            {ideaSteps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-oak font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold">{s.title}</h3>
                  <p className="text-graphite">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="reveal mt-9 grid gap-3 sm:flex">
            <Link href="/design-ideas#send" className={buttonClass("primary", "w-full sm:w-auto")}>
              Upload room photos
            </Link>
            <a href={designIdeasMailto} className={buttonClass("secondary", "w-full sm:w-auto")}>
              Email your photos
            </a>
          </div>
          <p className="mt-3 text-sm text-graphite">
            Or send them to <span className="break-all font-semibold text-charcoal">{company.email}</span>
          </p>
        </div>

        <figure className="depth depth-2">
          <div className="redraw wipe relative aspect-[4/5] overflow-hidden rounded-2xl shadow-soft sm:aspect-[4/3] lg:aspect-[4/5]">
            <Image src="/images/kitchens/white-shaker-kitchen-island.jpg" alt="" fill sizes="(min-width:1024px) 46vw, 92vw" className="object-cover brightness-90 grayscale" />
            <div className="redraw-after absolute inset-0">
              <Image src="/images/kitchens/white-shaker-kitchen-island.jpg" alt="" fill sizes="(min-width:1024px) 46vw, 92vw" className="object-cover" />
            </div>
            <span aria-hidden="true" className="redraw-scan absolute inset-y-0 w-0.5 bg-white shadow-[0_0_16px_3px_rgb(255_255_255/0.7)]" />
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-charcoal">Your photo</span>
            <span className="absolute bottom-4 right-4 rounded-full bg-oak px-3 py-1 text-xs font-semibold text-white">Design idea</span>
          </div>
          <figcaption className="mt-3 text-sm text-graphite">Scroll to see a room go from today to the finished idea.</figcaption>
        </figure>
      </div>
    </section>
  );
}
