export default function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  light = false,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  id?: string;
  light?: boolean;
}) {
  return (
    <div className="reveal max-w-2xl">
      <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${light ? "text-brass" : "text-walnut"}`}>{eyebrow}</p>
      <h2 id={id} className={`mt-2 text-[2rem] font-semibold sm:text-[2.6rem] ${light ? "text-linen" : ""}`}>
        {title}
      </h2>
      {intro && <p className={`mt-3 text-lg ${light ? "text-sage" : "text-graphite"}`}>{intro}</p>}
    </div>
  );
}
