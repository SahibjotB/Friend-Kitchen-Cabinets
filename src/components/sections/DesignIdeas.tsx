import Image from "next/image";
import Link from "next/link";
import { company, designIdeasMailto } from "@/data/company";
import SheetHead, { Ticks } from "@/components/sheet/SheetHead";

export const ideaSteps = [
  { title: "Send a photo", text: "Snap your kitchen, washroom or closet as it is today. Upload it here or email it to us." },
  { title: "Get design ideas", text: "We email you back a few different looks for your room, so you can picture the options." },
  { title: "Pick your favourite", text: "Like one? We measure, refine it with you in 3D and give you a free quote." },
];

/** Free design ideas: a room photo that turns from blueprint into a finished design as you scroll. */
export default function DesignIdeas() {
  return (
    <section id="design-ideas" aria-labelledby="ideas-title" className="bp-grid relative py-20 text-white sm:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <SheetHead
            no={3}
            label="Free design ideas"
            id="ideas-title"
            dim="Free · no obligation"
            title="Send a photo. See it redone."
            intro="Not sure what you want yet? Send a picture of your room and we'll send back a few design ideas showing what it could look like."
          />
          <ol className="relative mt-9 space-y-6">
            <span aria-hidden="true" className="absolute bottom-3 left-[1.15rem] top-3 border-l border-dashed border-blueprint-line/40" />
            {ideaSteps.map((s, i) => (
              <li key={s.title} className="reveal relative flex gap-5">
                <span aria-hidden="true" className="bp-mono relative grid size-[2.35rem] shrink-0 place-items-center rounded-full border border-brass bg-blueprint text-xs text-brass">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-white">{s.title}</h3>
                  <p className="text-blueprint-line">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="reveal mt-9 grid gap-3 sm:flex">
            <Link href="/design-ideas#send" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brass px-6 font-semibold text-blueprint-900 transition-colors hover:bg-[#e2c07a]">
              Upload room photos
            </Link>
            <a href={designIdeasMailto} className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 font-semibold text-white ring-1 ring-white/40 transition-colors hover:ring-white">
              Email your photos
            </a>
          </div>
          <p className="mt-3 text-sm text-blueprint-line">
            Or send them to <span className="break-all font-semibold text-white">{company.email}</span>
          </p>
        </div>

        <figure className="reveal">
          <div className="redraw relative aspect-[4/3] overflow-hidden border border-blueprint-line/40">
            <Ticks />
            {/* "your photo" as a blueprint print */}
            <Image src="/images/kitchens/white-shaker-kitchen-island.jpg" alt="" fill sizes="(min-width:1024px) 46vw, 92vw" className="object-cover grayscale contrast-125" />
            <span aria-hidden="true" className="absolute inset-0 bg-blueprint mix-blend-color" />
            <span aria-hidden="true" className="bp-grid absolute inset-0 opacity-30 mix-blend-screen" />
            {/* the finished idea wipes across as you scroll */}
            <div className="redraw-after absolute inset-0">
              <Image src="/images/kitchens/white-shaker-kitchen-island.jpg" alt="" fill sizes="(min-width:1024px) 46vw, 92vw" className="object-cover" />
            </div>
            <span aria-hidden="true" className="redraw-scan absolute inset-y-0 w-0.5 bg-brass shadow-[0_0_18px_4px_rgb(201_164_92/0.6)]" />
            <span className="bp-mono absolute left-3 top-3 bg-blueprint-900/85 px-2 py-1 text-[0.6rem] uppercase text-blueprint-line">Your photo</span>
            <span className="bp-mono absolute bottom-3 right-3 bg-brass px-2 py-1 text-[0.6rem] uppercase text-blueprint-900">Design idea</span>
          </div>
          <figcaption className="bp-mono mt-3 text-[0.65rem] uppercase text-blueprint-line">Fig. 3.1 · From a phone photo to a finished look</figcaption>
        </figure>
      </div>
    </section>
  );
}
