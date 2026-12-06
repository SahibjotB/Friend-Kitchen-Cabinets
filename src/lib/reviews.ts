import { manualReviews, type Review } from "@/data/reviews";

/**
 * Real customer reviews, never made up.
 * - With GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID set in Vercel, the newest Google reviews
 *   (Google returns up to 5) and the star rating are fetched once a day.
 * - Without them, the reviews typed into src/data/reviews.ts are shown (copied from Google).
 * - With neither, the section just invites customers to leave the first review.
 */
export type ReviewSummary = { rating: number | null; count: number; reviews: Review[]; writeUrl: string | null; readUrl: string | null };

type PlaceReview = {
  rating?: number;
  relativePublishTimeDescription?: string;
  publishTime?: string;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: { displayName?: string };
};

export async function getReviews(): Promise<ReviewSummary> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const place = process.env.GOOGLE_PLACE_ID;
  const writeUrl = place ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(place)}` : process.env.GOOGLE_REVIEW_URL || null;
  const fallback: ReviewSummary = {
    rating: manualReviews.length ? manualReviews.reduce((n, r) => n + r.rating, 0) / manualReviews.length : null,
    count: manualReviews.length,
    reviews: manualReviews,
    writeUrl,
    readUrl: place ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(place)}` : null,
  };
  if (!key || !place) return fallback;
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}?languageCode=en`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) throw new Error(`Places ${res.status}`);
    const data = (await res.json()) as { rating?: number; userRatingCount?: number; googleMapsUri?: string; reviews?: PlaceReview[] };
    const google: Review[] = (data.reviews ?? [])
      .map((r) => ({
        name: r.authorAttribution?.displayName ?? "Google user",
        rating: r.rating ?? 5,
        text: r.originalText?.text ?? r.text?.text ?? "",
        when: r.relativePublishTimeDescription ?? "",
        source: "Google" as const,
      }))
      .filter((r) => r.text);
    return {
      rating: data.rating ?? fallback.rating,
      count: data.userRatingCount ?? google.length,
      reviews: google.length ? google : manualReviews,
      writeUrl,
      readUrl: data.googleMapsUri ?? fallback.readUrl,
    };
  } catch (e) {
    console.error("[reviews] Google Places fetch failed", e);
    return fallback;
  }
}
