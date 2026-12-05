import { company, fullAddress } from "@/data/company";
import SheetHead, { Ticks } from "@/components/sheet/SheetHead";
import QuoteForm from "./QuoteForm";

export default function Quote() {
  const rows: [string, React.ReactNode][] = [
    ["Call", <a key="c" href={company.phoneHref} className="text-2xl font-semibold text-white hover:text-brass">{company.phone}</a>],
    ["Email", <a key="e" href={`mailto:${company.email}`} className="break-all text-base font-semibold text-white hover:text-brass sm:text-lg">{company.email}</a>],
    ["Shop", <a key="s" href={company.mapsUrl} target="_blank" rel="noopener" className="text-lg text-white underline-offset-4 hover:underline">{fullAddress}</a>],
  ];
  if (company.hours) rows.push(["Hours", <span key="h" className="text-lg text-white">{company.hours}</span>]);
  return (
    <section id="quote" aria-labelledby="quote-title" className="bp-grid relative py-20 text-white sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div>
          <SheetHead
            no={5}
            label="Free quote"
            id="quote-title"
            dim="Reply in 1 business day"
            title="Let's draw up your room."
            intro="Share a few details and, if you like, some photos or a floor plan. We'll get back to you within one business day."
          />
          <dl className="reveal mt-10 divide-y divide-blueprint-line/20 border-y border-blueprint-line/20">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[4.25rem_1fr] items-baseline sm:grid-cols-[6.5rem_1fr] gap-4 py-4">
                <dt className="bp-mono text-[0.68rem] uppercase text-blueprint-line">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[4.25rem_1fr] items-baseline sm:grid-cols-[6.5rem_1fr] gap-4 py-4">
              <dt className="bp-mono text-[0.68rem] uppercase text-blueprint-line">Area</dt>
              <dd className="flex flex-wrap gap-2">
                {company.serviceArea.map((c) => (
                  <span key={c} className="bp-mono border border-blueprint-line/40 px-2.5 py-1 text-[0.65rem] uppercase text-white/85">{c}</span>
                ))}
                <span className="bp-mono border border-dashed border-blueprint-line/40 px-2.5 py-1 text-[0.65rem] uppercase text-blueprint-line">+ the GTA</span>
              </dd>
            </div>
          </dl>
        </div>
        <div className="reveal relative">
          <p className="bp-mono mb-3 flex items-center gap-3 text-[0.65rem] uppercase text-brass">
            Form Q-01 · Free quote request
            <span aria-hidden="true" className="h-px flex-1 bg-blueprint-line/30" />
          </p>
          <div className="relative">
            <Ticks />
            <QuoteForm />
          </div>
        </div>
      </div>
    </section>
  );
}
