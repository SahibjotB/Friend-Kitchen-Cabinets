/**
 * Friends Kitchen Cabinets mark: an "F" built from cabinetry —
 * a tall pantry door (the stem) and two drawers (the arms), on a blueprint tile.
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="37" rx="9" fill="#0d2742" stroke="#c9a45c" strokeWidth="1.6" />
      {/* tall door = stem of the F */}
      <rect x="10" y="8.5" width="7.5" height="23" rx="1.2" fill="#c9a45c" />
      <line x1="15.2" y1="17" x2="15.2" y2="22" stroke="#0d2742" strokeWidth="1.3" strokeLinecap="round" />
      {/* top drawer = upper arm */}
      <rect x="19.5" y="8.5" width="11.5" height="6.5" rx="1.2" fill="#c9a45c" />
      <line x1="23" y1="11.75" x2="27.5" y2="11.75" stroke="#0d2742" strokeWidth="1.3" strokeLinecap="round" />
      {/* middle drawer = lower arm */}
      <rect x="19.5" y="17" width="8" height="6.5" rx="1.2" fill="#c9a45c" />
      <line x1="21.8" y1="20.25" x2="25.2" y2="20.25" stroke="#0d2742" strokeWidth="1.3" strokeLinecap="round" />
      {/* floor line */}
      <line x1="8" y1="31.5" x2="32" y2="31.5" stroke="#7fb2e5" strokeWidth="0.8" strokeDasharray="1.6 1.4" />
    </svg>
  );
}

export default function Logo({ light = true, large = false }: { light?: boolean; large?: boolean }) {
  return (
    <span className={`flex items-center ${large ? "gap-4" : "gap-2.5"}`}>
      <LogoMark className={large ? "size-16 sm:size-20" : "size-9"} />
      <span className={`font-display font-semibold leading-none ${large ? "text-[2.1rem] sm:text-[2.6rem]" : "text-[1.15rem]"} ${light ? "text-white" : "text-charcoal"}`}>
        Friends
        <span className={`bp-mono block font-medium uppercase ${large ? "mt-1.5 text-[0.72rem] sm:text-[0.8rem]" : "mt-0.5 text-[0.6rem]"} tracking-[0.2em] ${light ? "text-blueprint-line" : "text-graphite"}`}>
          Kitchen Cabinets
        </span>
      </span>
    </span>
  );
}
