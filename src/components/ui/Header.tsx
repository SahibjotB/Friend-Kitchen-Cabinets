"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStoryActive } from "@/lib/useStoryActive";
import Logo from "./Logo";
import { buttonClass } from "./Button";
import { company } from "@/data/company";

const nav = [
  { href: "/#services", label: "Services" },
  { href: "/portfolio", label: "Our Work" },
  { href: "/design-ideas", label: "Free Design Ideas" },
  { href: "/#process", label: "Process" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = usePathname() === "/";
  const hidden = useStoryActive(home) && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Scroll "measuring tape": a brass rule that runs the length of the page */}
      <div aria-hidden="true" className={`scroll-tape pointer-events-none fixed inset-x-0 top-16 z-40 h-[3px] transition-opacity duration-500 ${hidden ? "opacity-0" : ""}`} />
      <header
        inert={hidden}
        className={`${home ? "fixed inset-x-0" : "sticky"} top-0 z-50 transition-[background-color,transform] duration-500 ease-out ${hidden ? "-translate-y-full" : ""} ${
          scrolled || open || !home
            ? "border-b border-blueprint-line/20 bg-blueprint-900/85 backdrop-blur-md"
            : "border-b border-transparent bg-blueprint-900/40 backdrop-blur-sm"
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-18">
          <Link href="/" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-7 text-[0.98rem] font-medium text-blueprint-line">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="transition-colors hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <a
              href={company.phoneHref}
              className="font-semibold text-white hover:text-brass"
            >
              {company.phone}
            </a>
            <Link
              href="/#quote"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brass px-5 font-semibold text-blueprint-900 transition-colors hover:bg-[#e2c07a]"
            >
              Get a Free Quote
            </Link>
          </div>

          <button
            type="button"
            className="-mr-2 grid size-12 place-items-center rounded-lg text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </header>
      <div className={`lg:hidden ${open ? "drawer-open" : ""}`}>
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="drawer-scrim fixed inset-0 top-16 z-[55] bg-blueprint-900/60 backdrop-blur-[2px]"
        />
        <div
          id="mobile-menu"
          inert={!open}
          className="drawer-panel bp-grid fixed bottom-0 right-0 top-16 z-[60] flex w-[88vw] max-w-sm flex-col overflow-y-auto px-6 pb-28 pt-6 text-white shadow-[-24px_0_60px_-20px_rgb(0_0_0/0.5)]"
        >
          <p
            className="drawer-item bp-mono text-[0.7rem] uppercase text-blueprint-line"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            Sheet A-01 · Site plan
          </p>
          <nav aria-label="Mobile" className="mt-4">
            <ul>
              {nav.map((n, i) => (
                <li key={n.href} className="relative">
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="drawer-item flex min-h-16 items-center gap-4 font-display text-[1.65rem] font-semibold"
                    style={{ "--i": i + 1 } as React.CSSProperties}
                  >
                    <span className="bp-mono text-xs font-normal text-blueprint-line">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {n.label}
                    <span aria-hidden="true" className="ml-auto text-brass">
                      →
                    </span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className="drawer-rule absolute inset-x-0 bottom-0 block h-px bg-blueprint-line/40"
                    style={{ "--i": i + 1 } as React.CSSProperties}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <div
            className="drawer-item mt-8 grid gap-3"
            style={{ "--i": nav.length + 1 } as React.CSSProperties}
          >
            <Link
              href="/#quote"
              onClick={() => setOpen(false)}
              className={buttonClass("primary", "w-full")}
            >
              Get a Free Quote
            </Link>
            <a
              href={company.phoneHref}
              className="inline-flex min-h-12 items-center justify-center rounded-xl px-6 font-semibold text-white ring-1 ring-white/40"
            >
              Call {company.phone}
            </a>
          </div>
          <p
            className="drawer-item bp-mono mt-auto pt-10 text-[0.65rem] uppercase text-blueprint-line/80"
            style={{ "--i": nav.length + 2 } as React.CSSProperties}
          >
            Friends Kitchen Cabinets · Brampton, ON · Scale 1:1
          </p>
        </div>
      </div>
    </>
  );
}
