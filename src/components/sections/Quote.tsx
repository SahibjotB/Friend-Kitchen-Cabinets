import { company, fullAddress } from "@/data/company";
import SectionHeading from "@/components/ui/SectionHeading";
import QuoteForm from "./QuoteForm";

export default function Quote() {
  return (
    <section id="quote" aria-labelledby="quote-title" className="py-16 sm:py-24">
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHeading
            id="quote-title"
            eyebrow="Free quote"
            title="Tell us about your space"
            intro="Share a few details and, if you like, some photos or a floor plan. We'll get back to you within one business day."
          />
          <dl className="reveal mt-8 space-y-5">
            <div>
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite">Call</dt>
              <dd><a href={company.phoneHref} className="text-2xl font-semibold text-charcoal hover:text-walnut">{company.phone}</a></dd>
            </div>
            <div>
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite">Email</dt>
              <dd><a href={`mailto:${company.email}`} className="break-all text-lg font-semibold text-charcoal hover:text-walnut">{company.email}</a></dd>
            </div>
            <div>
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite">Shop</dt>
              <dd><a href={company.mapsUrl} target="_blank" rel="noopener" className="text-lg text-charcoal underline-offset-4 hover:underline">{fullAddress}</a></dd>
            </div>
            {company.hours && (
              <div>
                <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite">Hours</dt>
                <dd className="text-lg">{company.hours}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite">Service area</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {company.serviceArea.map((c) => (
                  <span key={c} className="rounded-full bg-sage-50 px-3 py-1 text-[0.95rem]">{c}</span>
                ))}
                <span className="rounded-full bg-sage-50 px-3 py-1 text-[0.95rem]">+ the rest of the GTA</span>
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
