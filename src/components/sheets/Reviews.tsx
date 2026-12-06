import { getReviews } from "@/lib/reviews";
import { company } from "@/data/company";
import { Rail, SheetHeading } from "./kit";

function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={`${size} ${value >= i + 0.5 ? "text-brass" : "text-white/20"}`} fill="currentColor" aria-hidden="true">
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </span>
  );
}

/** Customer reviews from Google, in the blueprint sheet style. Shows nothing invented: with no reviews yet it asks for the first one. */
export default async function Reviews() {
  const { rating, count, reviews, writeUrl, readUrl } = await getReviews();
  const leave = writeUrl ?? `https://www.google.com/search?q=${encodeURIComponent(`${company.name} ${company.address.city}`)}`;
  return (
    <section aria-labelledby="reviews-title" className="bp-grid py-14 text-white lg:py-20">
      <SheetHeading dark id="reviews-title" kicker="Reviews" title="What families say about us" hint={reviews.length ? "Swipe through the reviews" : undefined} />
      {reviews.length > 0 ? (
        <>
          {rating !== null && (
            <div className="reveal sheet-x mt-5 flex items-center gap-3 lg:justify-center">
              <span className="font-display text-4xl font-semibold">{rating.toFixed(1)}</span>
              <span>
                <Stars value={rating} size="size-5" />
                <span className="bp-mono mt-1 block text-[0.62rem] uppercase text-blueprint-line">
                  {count} review{count === 1 ? "" : "s"} on Google
                </span>
              </span>
            </div>
          )}
          <div className="mt-6">
            <Rail label="Customer reviews" dark>
              {reviews.map((r, i) => (
                <figure key={i} className="flex h-full min-h-[16rem] flex-col rounded-2xl border border-blueprint-line/30 bg-blueprint-900/80 p-6">
                  <Stars value={r.rating} />
                  <blockquote className="mt-4 line-clamp-[8] flex-1 text-[1.02rem] leading-relaxed text-white/90">&ldquo;{r.text}&rdquo;</blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-blueprint-line/20 pt-4">
                    <span className="font-semibold">{r.name}</span>
                    <span className="bp-mono text-[0.6rem] uppercase text-blueprint-line">
                      {r.source}
                      {r.when ? ` · ${r.when}` : ""}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </Rail>
          </div>
        </>
      ) : (
        <div className="reveal sheet-x mt-6 max-w-xl">
          <div className="rounded-2xl border border-brass/50 bg-blueprint-900/80 p-6 text-center">
            <Stars value={5} size="size-6" />
            <p className="mt-3 font-display text-[1.5rem] font-semibold">Be one of our first reviews</p>
            <p className="mt-1 text-white/70">Did we build something for your home? A quick Google review helps other families find us.</p>
          </div>
        </div>
      )}
      <div className="sheet-x mt-8 flex flex-wrap justify-center gap-3">
        <a href={leave} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brass px-6 font-semibold text-blueprint-900 transition-transform active:scale-[0.97] lg:hover:-translate-y-0.5">
          Leave a Google review <span aria-hidden="true">↗</span>
        </a>
        {readUrl && reviews.length > 0 && (
          <a href={readUrl} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center rounded-xl px-6 font-semibold text-white ring-1 ring-white/35">
            Read all reviews
          </a>
        )}
      </div>
    </section>
  );
}
