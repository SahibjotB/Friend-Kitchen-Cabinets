/** Section heading drawn like a title on a blueprint sheet: sheet number, title, and a dimension line that draws in. */
export const SHEET_COUNT = 5;

export default function SheetHead({
  no,
  label,
  title,
  intro,
  id,
  dim,
}: {
  no: number;
  label: string;
  title: string;
  intro?: string;
  id: string;
  dim?: string;
}) {
  return (
    <div className="reveal max-w-3xl">
      <p className="bp-mono flex items-center gap-3 text-[0.68rem] uppercase text-blueprint-line sm:text-xs">
        <span className="text-brass">
          Sheet {String(no).padStart(2, "0")}/{String(SHEET_COUNT).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px w-8 bg-blueprint-line/50 sm:w-12" />
        {label}
      </p>
      <h2 id={id} className="mt-3 text-[2.3rem] font-semibold leading-[1.02] text-white sm:text-5xl lg:text-[3.6rem]">
        {title}
      </h2>
      <div aria-hidden="true" className="draw-x relative mt-6 h-px w-full max-w-md bg-blueprint-line/50">
        <span className="absolute -top-1.5 left-0 h-3 w-px bg-blueprint-line" />
        <span className="absolute -top-1.5 right-0 h-3 w-px bg-blueprint-line" />
        {dim && (
          <span className="bp-mono absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-blueprint px-2 text-[0.6rem] uppercase text-blueprint-line">
            {dim}
          </span>
        )}
      </div>
      {intro && <p className="mt-5 max-w-xl text-[1.05rem] text-blueprint-line sm:text-lg">{intro}</p>}
    </div>
  );
}

/** Drafting corner ticks for a framed box. */
export function Ticks({ className = "border-brass/80" }: { className?: string }) {
  return (
    <>
      <span aria-hidden="true" className={`pointer-events-none absolute -left-px -top-px size-3 border-l-2 border-t-2 ${className}`} />
      <span aria-hidden="true" className={`pointer-events-none absolute -bottom-px -right-px size-3 border-b-2 border-r-2 ${className}`} />
    </>
  );
}
