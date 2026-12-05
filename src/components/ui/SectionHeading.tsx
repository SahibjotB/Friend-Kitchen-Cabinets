import RevealText from "@/components/motion/RevealText";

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
    <div className="max-w-2xl">
      <p className={`flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.18em] ${light ? "text-brass" : "text-walnut"}`}>
        {eyebrow}
        {/* blueprint dimension line that draws itself in */}
        <span aria-hidden="true" className="draw-x relative block h-px w-16 bg-current opacity-60 sm:w-24">
          <span className="absolute -top-1 left-0 h-2 w-px bg-current" />
          <span className="absolute -top-1 right-0 h-2 w-px bg-current" />
        </span>
      </p>
      <h2 id={id} className={`mt-2 text-[2rem] font-semibold sm:text-[2.6rem] ${light ? "text-linen" : ""}`}>
        <RevealText text={title} />
      </h2>
      {intro && <p className={`reveal mt-3 text-lg ${light ? "text-sage" : "text-graphite"}`}>{intro}</p>}
    </div>
  );
}
