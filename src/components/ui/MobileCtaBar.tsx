"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStoryActive } from "@/lib/useStoryActive";
import { company } from "@/data/company";

/** Thumb-reachable call + quote bar, phones only. */
export default function MobileCtaBar() {
  const hidden = useStoryActive(usePathname() === "/");
  return (
    <div
      inert={hidden}
      className={`${hidden ? "translate-y-full" : ""} fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-charcoal/10 bg-linen/95 px-3 pt-2 backdrop-blur transition-transform duration-500 ease-out md:hidden`}
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <a
        href={company.phoneHref}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white font-semibold text-charcoal ring-1 ring-charcoal/15"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
        </svg>
        Call us
      </a>
      <Link href="/#quote" className="flex min-h-12 items-center justify-center rounded-xl bg-oak font-semibold text-white">
        Free Quote
      </Link>
    </div>
  );
}
