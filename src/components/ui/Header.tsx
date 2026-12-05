"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { buttonClass } from "./Button";
import { company } from "@/data/company";

const nav = [
  { href: "/#services", label: "Services" },
  { href: "/portfolio", label: "Our Work" },
  { href: "/#transformations", label: "Before & After" },
  { href: "/#process", label: "Process" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
    <header
      className={`sticky top-0 z-50 transition-colors ${
        scrolled || open ? "bg-linen/95 shadow-[0_1px_0_rgb(34_38_42/0.08)] backdrop-blur" : "bg-linen"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4 md:h-18">
        <Link href="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.98rem] font-medium text-graphite">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-charcoal">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a href={company.phoneHref} className="font-semibold text-charcoal hover:text-walnut">
            {company.phone}
          </a>
          <Link href="/#quote" className={buttonClass("primary", "min-h-11 px-5")}>
            Get a Free Quote
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 grid size-12 place-items-center rounded-lg lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-linen px-5 pb-28 pt-4 lg:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="divide-y divide-charcoal/10 border-y border-charcoal/10">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center justify-between text-xl font-medium"
                >
                  {n.label}
                  <span aria-hidden="true" className="text-oak">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 grid gap-3">
          <Link href="/#quote" onClick={() => setOpen(false)} className={buttonClass("primary", "w-full")}>
            Get a Free Quote
          </Link>
          <a href={company.phoneHref} className={buttonClass("secondary", "w-full")}>
            Call {company.phone}
          </a>
        </div>
      </div>
    </header>
  );
}
