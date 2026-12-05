"use client";

import { useEffect, useRef, useState } from "react";
import { categories } from "@/data/services";
import { company } from "@/data/company";
import { shrinkImage } from "@/lib/shrinkImage";

const MAX_TOTAL = 4 * 1024 * 1024;
const STYLES = ["Modern / flat panel", "Classic shaker", "Two-tone", "Warm wood", "Bright white", "Dark and moody", "Not sure yet"];

type Variant = "quote" | "ideas";

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

const field =
  "mt-1.5 block w-full min-h-12 rounded-xl border-0 bg-white px-4 text-base text-charcoal ring-1 ring-charcoal/20 placeholder:text-graphite/60 focus:ring-2 focus:ring-oak focus:outline-none";
const labelCls = "block text-[0.95rem] font-semibold";

export default function QuoteForm({ variant = "quote" }: { variant?: Variant }) {
  const ideas = variant === "ideas";
  const MAX_FILES = ideas ? 6 : 4;
  const id = (n: string) => `${variant}-${n}`;
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState("");
  const msgRef = useRef<HTMLTextAreaElement>(null);

  // "Quote this design" in the landing studio drops the chosen design into the message.
  // On phones, the style picker on the design ideas sheet does the same for that form.
  useEffect(() => {
    const key = ideas ? "fkc-style" : "fkc-design";
    const fill = (text: string | null) => {
      const el = msgRef.current;
      if (!el || !text) return;
      if (!el.value || el.value.startsWith("My design")) el.value = text;
    };
    try {
      fill(sessionStorage.getItem(key));
    } catch {}
    const on = (e: Event) => fill((e as CustomEvent<string>).detail);
    window.addEventListener(`fkc:${ideas ? "style" : "design"}`, on);
    return () => window.removeEventListener(`fkc:${ideas ? "style" : "design"}`, on);
  }, [ideas]);

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list).slice(0, MAX_FILES);
    setFileNote("Preparing photos…");
    const shrunk = await Promise.all(picked.map((f) => (ideas ? shrinkImage(f, 1600, 0.78) : shrinkImage(f))));
    const total = shrunk.reduce((n, f) => n + f.size, 0);
    if (total > MAX_TOTAL) {
      setFiles([]);
      setFileNote("Those files are too large together (4 MB max). Try fewer, or email them to us.");
      return;
    }
    setFiles(shrunk);
    setFileNote(list.length > MAX_FILES ? `Only the first ${MAX_FILES} files will be sent.` : "");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (ideas && files.length === 0) {
      setStatus({ kind: "error", message: "Please add at least one photo of your room." });
      return;
    }
    data.delete("files");
    files.forEach((f) => data.append("files", f, f.name));
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/quote", { method: "POST", body: data });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setStatus({ kind: "sent" });
      form.reset();
      setFiles([]);
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div role="status" className="rounded-[var(--radius-card)] bg-white p-8 text-charcoal shadow-soft">
        <h3 className="text-2xl font-semibold">{ideas ? "Thank you! We got your photos." : "Thank you! We got your request."}</h3>
        <p className="mt-2 text-graphite">
          {ideas
            ? "We'll put together design ideas for your space and email them to you. Questions in the meantime? Call "
            : "We'll call or email you within one business day to book your free consultation. Need us sooner? Call "}
          <a className="font-semibold text-walnut underline" href={company.phoneHref}>{company.phone}</a>.
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-5 min-h-11 font-semibold text-walnut underline-offset-4 hover:underline">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[var(--radius-card)] bg-white p-5 text-charcoal shadow-soft sm:p-8" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={id("name")} className={labelCls}>Your name</label>
          <input id={id("name")} name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor={id("phone")} className={labelCls}>Phone {ideas && <span className="font-normal text-graphite">(optional)</span>}</label>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" required={!ideas} className={field} placeholder="289-555-0123" />
        </div>
        <div>
          <label htmlFor={id("email")} className={labelCls}>Email</label>
          <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" required className={field} />
        </div>
        <div>
          <label htmlFor={id("type")} className={labelCls}>{ideas ? "Which room?" : "Project type"}</label>
          <select id={id("type")} name="projectType" required defaultValue="" className={field}>
            <option value="" disabled>Choose one</option>
            {categories.map((c) => (
              <option key={c.id} value={c.label}>{c.label}</option>
            ))}
            <option value="Other">Other / not sure</option>
          </select>
        </div>
        <div>
          <label htmlFor={id("city")} className={labelCls}>City</label>
          <input id={id("city")} name="city" list={id("cities")} autoComplete="address-level2" className={field} placeholder="e.g. Brampton" />
          <datalist id={id("cities")}>
            {company.serviceArea.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        {ideas && (
          <fieldset className="sm:col-span-2">
            <legend className={labelCls}>Styles you like <span className="font-normal text-graphite">(pick any)</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {STYLES.map((st) => (
                <label key={st} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-linen px-4 text-[0.95rem] ring-1 ring-charcoal/15 has-[:checked]:bg-oak has-[:checked]:text-white has-[:checked]:ring-oak">
                  <input type="checkbox" name="styles" value={st} className="sr-only" />
                  {st}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="sm:col-span-2">
          <label htmlFor={id("msg")} className={labelCls}>Tell us about your project <span className="font-normal text-graphite">(optional)</span></label>
          <textarea ref={msgRef} id={id("msg")} name="message" rows={4} className={`${field} py-3`} placeholder={ideas ? "What would you change? Colours, budget, what bugs you about the room now…" : "Room size, style you like, timeline…"} />
        </div>
        <div className="sm:col-span-2">
          <span className={labelCls}>
            {ideas ? "Photos of your room" : "Photos or blueprints"}{" "}
            <span className="font-normal text-graphite">({ideas ? "1 to" : "optional, up to"} {MAX_FILES})</span>
          </span>
          <label htmlFor={id("files")} className="mt-1.5 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-charcoal/20 bg-linen px-4 py-5 text-center hover:border-oak">
            <svg viewBox="0 0 24 24" className="size-7 text-oak" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M12 4v12M7 9l5-5 5 5" /></svg>
            <span className="font-semibold">{ideas ? "Tap to add photos" : "Tap to add photos or a PDF"}</span>
            <span className="text-sm text-graphite">{ideas ? "JPG, PNG or HEIC" : "JPG, PNG, HEIC or PDF"}</span>
          </label>
          <input id={id("files")} name="files" type="file" multiple accept={ideas ? "image/*" : "image/*,.pdf,application/pdf"} className="sr-only" onChange={(e) => onFiles(e.target.files)} />
          {(files.length > 0 || fileNote) && (
            <p className="mt-2 text-sm text-graphite" aria-live="polite">
              {files.length > 0 && `${files.length} file${files.length > 1 ? "s" : ""} ready: ${files.map((f) => f.name).join(", ")}. `}
              {fileNote}
            </p>
          )}
        </div>
        {/* honeypot for bots */}
        <input type="hidden" name="requestType" value={ideas ? "design-ideas" : "quote"} />
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Company website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-[0.95rem] text-red-800">
          {status.message} You can also call <a className="font-semibold underline" href={company.phoneHref}>{company.phone}</a> or email{" "}
          <a className="font-semibold underline" href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      )}

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="mt-6 inline-flex min-h-13 w-full items-center justify-center rounded-xl bg-oak px-6 text-lg font-semibold text-white shadow-soft transition-colors hover:bg-walnut disabled:opacity-60"
      >
        {status.kind === "sending" ? "Sending…" : ideas ? "Send My Photos" : "Get My Free Quote"}
      </button>
      <p className="mt-3 text-center text-sm text-graphite">
        {ideas ? "Free, no obligation. We only use your photos to design for you." : "No obligation. We reply within one business day."}
      </p>
    </form>
  );
}
