import { company } from "@/data/company";

const MAX_FILES = 6;
const MAX_TOTAL = 4.2 * 1024 * 1024;
const ALLOWED = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const text = (v: FormDataEntryValue | null, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "We couldn't read that form." }, { status: 400 });
  }

  // Bots fill the hidden field; pretend success.
  if (text(form.get("website"))) return Response.json({ ok: true });

  const ideas = text(form.get("requestType"), 20) === "design-ideas";
  const styles = form.getAll("styles").map((v) => text(v, 40)).filter(Boolean).slice(0, 8).join(", ");
  const lead = {
    request: ideas ? "Free design ideas (photos attached)" : "Quote",
    name: text(form.get("name"), 120),
    phone: text(form.get("phone"), 40),
    email: text(form.get("email"), 160),
    projectType: text(form.get("projectType"), 60),
    city: text(form.get("city"), 80),
    styles,
    message: text(form.get("message"), 3000),
  };

  if (!lead.name || !lead.email || !lead.projectType || (!ideas && !lead.phone)) {
    return Response.json(
      { error: ideas ? "Please fill in your name, email and room." : "Please fill in your name, phone, email and project type." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return Response.json({ error: "That email address doesn't look right." }, { status: 400 });
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, MAX_FILES);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX_TOTAL) return Response.json({ error: "Those files are too large (4 MB total)." }, { status: 413 });
  if (ideas && files.length === 0) return Response.json({ error: "Please add at least one photo of your room." }, { status: 400 });
  if (files.some((f) => !ALLOWED.test(f.type))) {
    return Response.json({ error: "Please attach photos (JPG, PNG, HEIC) or PDFs only." }, { status: 415 });
  }

  const rows = Object.entries(lead)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4a5056"><b>${esc(k)}</b></td><td style="padding:4px 0">${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  const html = `<h2 style="font-family:Georgia,serif">${ideas ? "New design ideas request" : "New quote request"}</h2><table style="font-family:Arial,sans-serif;font-size:15px">${rows}</table><p style="color:#4a5056;font-family:Arial,sans-serif">${files.length} attachment(s). Reply to this email to answer ${esc(lead.name)} directly.</p>`;

  const key = process.env.RESEND_API_KEY;
  const from = process.env.QUOTE_FROM_EMAIL;
  const to = process.env.QUOTE_TO_EMAIL || company.email;

  if (!key || !from) {
    console.warn("[quote] RESEND_API_KEY / QUOTE_FROM_EMAIL not set; request logged only:", lead, `${files.length} file(s)`);
    return Response.json({ ok: true, delivered: false });
  }

  const attachments = await Promise.all(
    files.map(async (f) => ({ filename: f.name, content: Buffer.from(await f.arrayBuffer()).toString("base64") })),
  );

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${company.name} Website <${from}>`,
      to: [to],
      reply_to: lead.email,
      subject: `${ideas ? "Design ideas request" : "Quote request"}: ${lead.projectType} – ${lead.name}${lead.city ? ` (${lead.city})` : ""}`,
      html,
      attachments,
    }),
  });

  if (!res.ok) {
    console.error("[quote] Resend error", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "We couldn't send your request right now." }, { status: 502 });
  }
  return Response.json({ ok: true, delivered: true });
}
