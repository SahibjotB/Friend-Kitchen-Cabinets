"use client";

import { useState } from "react";
import { categories } from "@/data/services";
import { company } from "@/data/company";
import { shrinkImage } from "@/lib/shrinkImage";

const MAX_FILES = 4;
const MAX_TOTAL = 4 * 1024 * 1024;

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "error"; message: string };

const field =
  "mt-1.5 block w-full min-h-12 rounded-xl border-0 bg-white px-4 text-base text-charcoal ring-1 ring-charcoal/20 placeholder:text-graphite/60 focus:ring-2 focus:ring-oak focus:outline-none";
const labelCls = "block text-[0.95rem] font-semibold";

export default function QuoteForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState("");

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list).slice(0, MAX_FILES);
    setFileNote("Preparing photos…");
    const shrunk = await Promise.all(picked.map((f) => shrinkImage(f)));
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
      <div role="status" className="rounded-[var(--radius-card)] bg-white p-8 shadow-soft">
        <h3 className="text-2xl font-semibold">Thank you! We got your request.</h3>
        <p className="mt-2 text-graphite">
          We&apos;ll call or email you within one business day to book your free consultation. Need us sooner? Call{" "}
          <a className="font-semibold text-walnut underline" href={company.phoneHref}>{company.phone}</a>.
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-5 min-h-11 font-semibold text-walnut underline-offset-4 hover:underline">
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[var(--radius-card)] bg-white p-5 shadow-soft sm:p-8" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="q-name" className={labelCls}>Your name</label>
          <input id="q-name" name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="q-phone" className={labelCls}>Phone</label>
          <input id="q-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={field} placeholder="289-555-0123" />
        </div>
        <div>
          <label htmlFor="q-email" className={labelCls}>Email</label>
          <input id="q-email" name="email" type="email" inputMode="email" autoComplete="email" required className={field} />
        </div>
        <div>
          <label htmlFor="q-type" className={labelCls}>Project type</label>
          <select id="q-type" name="projectType" required defaultValue="" className={field}>
            <option value="" disabled>Choose one</option>
            {categories.map((c) => (
              <option key={c.id} value={c.label}>{c.label}</option>
            ))}
            <option value="Other">Other / not sure</option>
          </select>
        </div>
        <div>
          <label htmlFor="q-city" className={labelCls}>City</label>
          <input id="q-city" name="city" list="q-cities" autoComplete="address-level2" className={field} placeholder="e.g. Brampton" />
          <datalist id="q-cities">
            {company.serviceArea.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="q-msg" className={labelCls}>Tell us about your project <span className="font-normal text-graphite">(optional)</span></label>
          <textarea id="q-msg" name="message" rows={4} className={`${field} py-3`} placeholder="Room size, style you like, timeline…" />
        </div>
        <div className="sm:col-span-2">
          <span className={labelCls}>Photos or blueprints <span className="font-normal text-graphite">(optional, up to {MAX_FILES})</span></span>
          <label htmlFor="q-files" className="mt-1.5 flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-charcoal/20 bg-linen px-4 py-5 text-center hover:border-oak">
            <svg viewBox="0 0 24 24" className="size-7 text-oak" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M12 4v12M7 9l5-5 5 5" /></svg>
            <span className="font-semibold">Tap to add photos or a PDF</span>
            <span className="text-sm text-graphite">JPG, PNG, HEIC or PDF</span>
          </label>
          <input id="q-files" name="files" type="file" multiple accept="image/*,.pdf,application/pdf" className="sr-only" onChange={(e) => onFiles(e.target.files)} />
          {(files.length > 0 || fileNote) && (
            <p className="mt-2 text-sm text-graphite" aria-live="polite">
              {files.length > 0 && `${files.length} file${files.length > 1 ? "s" : ""} ready: ${files.map((f) => f.name).join(", ")}. `}
              {fileNote}
            </p>
          )}
        </div>
        {/* honeypot for bots */}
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
        {status.kind === "sending" ? "Sending…" : "Get My Free Quote"}
      </button>
      <p className="mt-3 text-center text-sm text-graphite">No obligation. We reply within one business day.</p>
    </form>
  );
}
