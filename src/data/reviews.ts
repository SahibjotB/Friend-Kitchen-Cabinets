/**
 * Reviews shown on the site when live Google reviews aren't switched on.
 * Only add REAL reviews, copied word for word from Google (first name + last initial is fine).
 * Example:
 *   { name: "Priya S.", rating: 5, text: "They redid our kitchen…", when: "March 2027", source: "Google" },
 */
export type Review = { name: string; rating: number; text: string; when: string; source: "Google" };

export const manualReviews: Review[] = [];
