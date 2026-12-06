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
  const moreRef = useRef<HTMLDetailsElement>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);

  // small previews of the picked photos
  useEffect(() => {
    const urls = files.filter((f) => f.type.startsWith("image/")).map((f) => URL.createObjectURL(f));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThumbs(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  // "Quote this design" in the landing studio drops the chosen design into the message.
  // On phones, the style picker on the design ideas sheet does the same for that form.
  useEffect(() => {
    const key = ideas ? "fkc-style" : "fkc-design";
    const fill = (text: string | null) => {
      const el = msgRef.current;
      if (!el || !text) return;
      if (!el.value || el.value.startsWith("My design")) el.value = text;
      if (moreRef.current) moreRef.current.open = true;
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
    const has = (k: string) => String(data.get(k) ?? "").trim() !== "";
    if (ideas && files.length === 0) {
      setStatus({ kind: "error", message: "Add a photo of your room first." });
      return;
    }
    if (ideas && !has("email")) {
      setStatus({ kind: "error", message: "Add your email so we can send the ideas back." });
      return;
    }
    if (!ideas && !has("phone") && !has("email")) {
      setStatus({ kind: "error", message: "Add a phone number or an email so we can reach you." });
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

  const optional = <span className="font-normal text-graphite">(optional)</span>;

  const photoPicker = (
    <div>
      <span className={labelCls}>
        {ideas ? "A photo of your room" : "Photos or a floor plan"} {!ideas && optional}
      </span>
      <label
        htmlFor={id("files")}
        className={`mt-1.5 flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed bg-linen px-4 transition-colors hover:border-oak ${ideas ? "min-h-28 border-oak/50 py-5" : "min-h-16 border-charcoal/20 py-3"}`}
      >
        <span className={`grid shrink-0 place-items-center rounded-full bg-oak text-white ${ideas ? "size-12" : "size-10"}`}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M12 4v12M7 9l5-5 5 5" /></svg>
        </span>
        <span className="text-left">
          <span className="block font-semibold">{files.length ? "Add or change photos" : ideas ? "Take or choose a photo" : "Add photos"}</span>
          <span className="block text-sm text-graphite">Up to {MAX_FILES}. Straight from your phone is fine.</span>
        </span>
      </label>
      <input id={id("files")} name="files" type="file" multiple accept={ideas ? "image/*" : "image/*,.pdf,application/pdf"} className="sr-only" onChange={(e) => onFiles(e.target.files)} />
      {thumbs.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Photos ready to send">
          {thumbs.map((u) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={u}><img src={u} alt="" className="size-16 rounded-lg object-cover ring-1 ring-charcoal/10" /></li>
          ))}
        </ul>
      )}
      {(files.length > 0 || fileNote) && (
        <p className="mt-2 text-sm text-graphite" aria-live="polite">
          {files.length > 0 && `${files.length} file${files.length > 1 ? "s" : ""} ready. `}
          {fileNote}
        </p>
      )}
    </div>
  );

  const roomChips = (
    <fieldset>
      <legend className={labelCls}>{ideas ? "Which room?" : "What are we building?"} {optional}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {[...categories.map((c) => c.label), "Something else"].map((c) => (
          <label key={c} className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-linen px-4 text-[0.95rem] ring-1 ring-charcoal/15 transition-colors has-[:checked]:bg-oak has-[:checked]:text-white has-[:checked]:ring-oak">
            <input type="radio" name="projectType" value={c} className="sr-only" />
            {c}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-[var(--radius-card)] bg-white p-5 text-charcoal shadow-soft sm:p-8">
      <p className="bp-mono inline-flex items-center gap-2 rounded-full bg-linen px-3 py-1 text-[0.62rem] uppercase text-walnut">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-oak" /> Takes about 30 seconds
      </p>
      <div className="mt-4 grid gap-5">
        {ideas ? (
          <>
            {photoPicker}
            <div>
              <label htmlFor={id("email")} className={labelCls}>Your email</label>
              <p className="text-sm text-graphite">We&apos;ll send your design ideas here.</p>
              <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" className={field} placeholder="you@example.com" />
            </div>
            <div>
              <label htmlFor={id("name")} className={labelCls}>Your name {optional}</label>
              <input id={id("name")} name="name" autoComplete="name" className={field} />
            </div>
            {roomChips}
          </>
        ) : (
          <>
            <div>
              <label htmlFor={id("name")} className={labelCls}>Your name {optional}</label>
              <input id={id("name")} name="name" autoComplete="name" className={field} />
            </div>
            <div>
              <span className={labelCls}>How can we reach you?</span>
              <p className="text-sm text-graphite">A phone number or an email. One is enough.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" aria-label="Phone" className={field} placeholder="Phone" />
                <input id={id("email")} name="email" type="email" inputMode="email" autoComplete="email" aria-label="Email" className={field} placeholder="Email" />
              </div>
            </div>
            {roomChips}
            {photoPicker}
          </>
        )}

        <details ref={moreRef} className="group rounded-xl bg-linen/70 ring-1 ring-charcoal/10">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold">
            Add more details {optional}
            <span aria-hidden="true" className="text-xl text-oak transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="grid gap-4 px-4 pb-4">
            {ideas && (
              <div>
                <label htmlFor={id("phone")} className={labelCls}>Phone</label>
                <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} />
              </div>
            )}
            <div>
              <label htmlFor={id("city")} className={labelCls}>City</label>
              <input id={id("city")} name="city" list={id("cities")} autoComplete="address-level2" className={field} placeholder="e.g. Brampton" />
              <datalist id={id("cities")}>
                {company.serviceArea.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            {ideas && (
              <fieldset>
                <legend className={labelCls}>Styles you like</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {STYLES.map((st) => (
                    <label key={st} className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-white px-4 text-[0.95rem] ring-1 ring-charcoal/15 has-[:checked]:bg-oak has-[:checked]:text-white has-[:checked]:ring-oak">
                      <input type="checkbox" name="styles" value={st} className="sr-only" />
                      {st}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div>
              <label htmlFor={id("msg")} className={labelCls}>Anything else?</label>
              <textarea ref={msgRef} id={id("msg")} name="message" rows={3} className={`${field} py-3`} placeholder={ideas ? "Colours you like, budget, what bugs you about the room now…" : "Room size, style you like, timeline…"} />
            </div>
          </div>
        </details>

        <input type="hidden" name="requestType" value={ideas ? "design-ideas" : "quote"} />
        {/* honeypot for bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Company website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-[0.95rem] text-red-800">
          {status.message} You can also call <a className="font-semibold underline" href={company.phoneHref}>{company.phone}</a>.
        </p>
      )}

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="mt-6 inline-flex min-h-13 w-full items-center justify-center rounded-xl bg-oak px-6 text-lg font-semibold text-white shadow-soft transition-colors hover:bg-walnut disabled:opacity-60"
      >
        {status.kind === "sending" ? "Sending…" : ideas ? "Send My Photo" : "Get My Free Quote"}
      </button>
      <p className="mt-3 text-center text-sm text-graphite">
        {ideas ? "Free, no obligation. We only use your photos to design for you." : "No obligation. We reply within one business day."}
      </p>
    </form>
  );
}
