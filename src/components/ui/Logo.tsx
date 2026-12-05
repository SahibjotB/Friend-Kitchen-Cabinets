export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="36" height="36" rx="9" fill="#B8875A" />
        <rect x="9" y="9" width="10" height="22" rx="2" fill="none" stroke="#F6F3EE" strokeWidth="2.5" />
        <rect x="21" y="9" width="10" height="22" rx="2" fill="none" stroke="#F6F3EE" strokeWidth="2.5" />
        <line x1="17" y1="18" x2="17" y2="22" stroke="#F6F3EE" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="23" y1="18" x2="23" y2="22" stroke="#F6F3EE" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className={`font-display text-[1.15rem] font-semibold leading-none ${light ? "text-linen" : "text-charcoal"}`}>
        Friends
        <span className={`block text-[0.7rem] font-sans font-medium uppercase tracking-[0.18em] ${light ? "text-sage" : "text-graphite"}`}>
          Kitchen Cabinets
        </span>
      </span>
    </span>
  );
}
