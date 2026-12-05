"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStoryActive } from "@/lib/useStoryActive";
import Logo from "./Logo";
import { buttonClass } from "./Button";
import { company } from "@/data/company";
import Image from "next/image";
import { chapters } from "@/data/chapters";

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
  const path = usePathname();
  const home = path === "/";
  const hidden = useStoryActive(home) && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // the phone builder has its own menu button; it asks the header to open the drawer
  useEffect(() => {
    const onMenu = () => setOpen(true);
    window.addEventListener("fkc:menu", onMenu);
    return () => window.removeEventListener("fkc:menu", onMenu);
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
          id="mobile-menu"
          inert={!open}
          className="drawer-panel bp-grid fixed inset-x-0 bottom-0 top-16 z-[60] flex flex-col overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 text-white"
        >
          <div className="drawer-item flex items-center justify-between" style={{ "--i": 0 } as React.CSSProperties}>
            <p className="bp-mono text-[0.66rem] uppercase text-blueprint-line">Sheet index</p>
            <p className="bp-mono text-[0.66rem] uppercase text-brass">Tap a sheet</p>
          </div>
          <nav aria-label="Mobile" className="mt-3">
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5">
              {chapters.map((c, i) => {
                const here = c.href === path;
                return (
                  <li key={c.href} className="drawer-item" style={{ "--i": i + 1 } as React.CSSProperties}>
                    <Link
                      href={c.href}
                      onClick={() => {
                        setOpen(false);
                        navigator.vibrate?.(6);
                      }}
                      aria-current={here ? "page" : undefined}
                      className={`group relative flex min-h-[4.75rem] items-center gap-3.5 overflow-hidden border bg-blueprint-900/55 p-2 pr-4 backdrop-blur-sm transition-[transform,border-color] duration-200 active:scale-[0.97] ${
                        here ? "border-brass" : "border-blueprint-line/35"
                      }`}
                    >
                      <span aria-hidden="true" className="absolute left-1 top-1 size-2 border-l border-t border-brass/70" />
                      <span aria-hidden="true" className="absolute bottom-1 right-1 size-2 border-b border-r border-brass/70" />
                      <span className="relative block h-[3.75rem] w-[4.75rem] shrink-0 overflow-hidden">
                        <Image src={c.img} alt="" fill sizes="80px" className="object-cover" />
                        <span aria-hidden="true" className="absolute inset-0 bg-blueprint/25 mix-blend-multiply" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="bp-mono block text-[0.6rem] uppercase text-blueprint-line">
                          {String(i + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
                          {here && <span className="ml-2 text-brass">· You are here</span>}
                        </span>
                        <span className="mt-0.5 block font-display text-[1.35rem] font-semibold leading-tight">{c.label}</span>
                        <span className="block truncate text-[0.85rem] text-blueprint-line">{c.sub}</span>
                      </span>
                      <span aria-hidden="true" className="text-xl text-brass transition-transform group-active:translate-x-1">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="drawer-item mt-4 grid grid-cols-2 gap-2.5" style={{ "--i": chapters.length + 1 } as React.CSSProperties}>
            <a
              href={company.phoneHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl font-semibold text-white ring-1 ring-white/40 active:scale-[0.97]"
            >
              Call us
            </a>
            <Link href="/contact#get-quote" onClick={() => setOpen(false)} className={buttonClass("primary", "w-full active:scale-[0.97]")}>
              Free Quote
            </Link>
          </div>
          <p className="drawer-item bp-mono mt-auto pt-6 text-center text-[0.6rem] uppercase text-blueprint-line/80" style={{ "--i": chapters.length + 2 } as React.CSSProperties}>
            Brampton, ON · {company.phone} · Scale 1:1
          </p>
        </div>
      </div>
    </>
  );
}
