import Image from "next/image";
import { company, fullAddress } from "@/data/company";
import QuoteForm from "./QuoteForm";

export default function Quote() {
  return (
    <section id="quote" aria-labelledby="quote-title" className="relative overflow-hidden py-24 text-white sm:py-32">
      {/* photo backdrop drifts slower than the page */}
      <div aria-hidden="true" className="absolute inset-0">
        <div className="parallax-deep absolute inset-0">
          <Image src="/images/kitchens/navy-white-two-tone-kitchen.jpg" alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-blueprint-900/85" />
      </div>
      <div className="container-x relative grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="reveal">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brass">Free quote</p>
          <h2 id="quote-title" className="mt-2 text-[2.2rem] font-semibold text-white sm:text-[3rem]">Tell us about your space</h2>
          <p className="mt-4 max-w-md text-lg text-white/75">
            Share a few details and, if you like, some photos or a floor plan. We&apos;ll get back to you within one business day.
          </p>
          <dl className="mt-10 space-y-6">
            <div>
              <dt className="text-sm text-white/60">Call</dt>
              <dd><a href={company.phoneHref} className="text-2xl font-semibold text-white hover:text-brass">{company.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">Email</dt>
              <dd><a href={`mailto:${company.email}`} className="break-all text-lg font-semibold text-white hover:text-brass">{company.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm text-white/60">Shop</dt>
              <dd><a href={company.mapsUrl} target="_blank" rel="noopener" className="text-lg text-white underline-offset-4 hover:underline">{fullAddress}</a></dd>
            </div>
            {company.hours && (
              <div>
                <dt className="text-sm text-white/60">Hours</dt>
                <dd className="text-lg">{company.hours}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-white/60">Service area</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {[...company.serviceArea, "+ the rest of the GTA"].map((c) => (
                  <span key={c} className="rounded-full bg-white/10 px-3 py-1 text-[0.92rem] text-white/90">{c}</span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        <div className="reveal">
          <QuoteForm />
        </div>
      </div>
    </section>
  );
}
