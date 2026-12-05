import Image from "next/image";
import Link from "next/link";
import { company, designIdeasMailto } from "@/data/company";
import { buttonClass } from "@/components/ui/Button";

export const ideaSteps = [
  { title: "Send a photo", text: "Snap your kitchen, washroom or closet as it is today. Upload it here or email it to us." },
  { title: "Get design ideas", text: "We email you back a few different looks for your room, so you can picture the options." },
  { title: "Pick your favourite", text: "Like one? We measure, refine it with you in 3D and give you a free quote." },
];

const styleSamples = [
  { src: "/images/kitchens/white-shaker-kitchen-island.jpg", label: "Classic white" },
  { src: "/images/kitchens/navy-white-two-tone-kitchen.jpg", label: "Two-tone" },
  { src: "/images/organizers/concept-media-wall.jpg", label: "Warm oak" },
];

/** Home-page pitch for the free "send photos, get design ideas" offer. */
export default function DesignIdeas() {
  return (
    <section id="design-ideas" aria-labelledby="ideas-title" className="bg-charcoal py-16 text-linen sm:py-24">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brass">Free design ideas</p>
          <h2 id="ideas-title" className="mt-2 text-[2rem] font-semibold text-linen sm:text-[2.6rem]">
            Send us a photo. See your room with new cabinets.
          </h2>
          <p className="mt-3 max-w-xl text-lg text-sage">
            Not sure what you want yet? Send a picture of your space and we&apos;ll send back a few design ideas
            showing what it could look like. Free, and no obligation.
          </p>
          <ol className="reveal-group mt-7 space-y-4">
            {ideaSteps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-oak font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-linen">{s.title}</h3>
                  <p className="text-sage">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="reveal mt-8 grid gap-3 sm:flex">
            <Link href="/design-ideas#send" className={buttonClass("primary", "w-full sm:w-auto")}>
              Upload Room Photos
            </Link>
            <a href={designIdeasMailto} className={buttonClass("secondary", "w-full sm:w-auto")}>
              Email Your Photos
            </a>
          </div>
          <p className="mt-3 text-sm text-sage">
            Or send them straight to <span className="break-all font-semibold text-linen">{company.email}</span>
          </p>
        </div>

        <figure className="reveal">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="relative col-span-3 aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] ring-1 ring-white/10">
              <div className="parallax absolute inset-0">
                <Image src="/images/kitchens/gray-granite-kitchen-1.jpg" alt="" fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-charcoal">Gray + granite</span>
            </div>
            {styleSamples.map((s) => (
              <div key={s.src} className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] ring-1 ring-white/10">
                <Image src={s.src} alt="" fill sizes="(min-width:1024px) 13vw, 30vw" className="object-cover" />
                <span className="absolute inset-x-2 bottom-2 rounded-full bg-white/90 px-2 py-0.5 text-center text-[0.7rem] font-semibold text-charcoal sm:text-xs">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
          <figcaption className="mt-3 text-sm text-sage">
            A few of the styles we build. Your ideas are made for your own room.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
