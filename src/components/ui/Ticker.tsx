/** Oversized outline words that slide sideways as the page scrolls. Decorative. */
export default function Ticker({ words, dark = false, reverse = false }: { words: string[]; dark?: boolean; reverse?: boolean }) {
  const line = words.join(" · ") + " · ";
  return (
    <div aria-hidden="true" className={`overflow-hidden py-5 sm:py-8 ${dark ? "bp-grid" : "bg-linen"}`}>
      <p
        className={`ticker whitespace-nowrap font-display text-[3.4rem] font-semibold leading-none sm:text-[6.5rem] ${reverse ? "ticker-rev" : ""} ${
          dark ? "ticker-dark" : "ticker-light"
        }`}
      >
        {line}
        {line}
      </p>
    </div>
  );
}
