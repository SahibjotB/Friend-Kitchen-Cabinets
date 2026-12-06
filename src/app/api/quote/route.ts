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

  // Quick forms: a quote needs one way to reach the person; design ideas need an email to send them to.
  if (ideas ? !lead.email : !lead.phone && !lead.email) {
    return Response.json(
      { error: ideas ? "Add your email so we can send the ideas back." : "Add a phone number or an email so we can reach you." },
      { status: 400 },
    );
  }
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return Response.json({ error: "That email address doesn't look right." }, { status: 400 });
  }

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, MAX_FILES);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX_TOTAL) return Response.json({ error: "Those files are too large (4 MB total)." }, { status: 413 });
  if (ideas && files.length === 0) return Response.json({ error: "Add a photo of your room first." }, { status: 400 });
  // some phones send HEIC photos with no type; judge those by the file name
  if (files.some((f) => !ALLOWED.test(f.type) && !(f.type === "" && /\.(jpe?g|png|webp|heic|heif|pdf)$/i.test(f.name)))) {
    return Response.json({ error: "Please attach photos (JPG, PNG, HEIC) or PDFs only." }, { status: 415 });
  }

  const rows = Object.entries(lead)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4a5056"><b>${esc(k)}</b></td><td style="padding:4px 0">${esc(v).replace(/\n/g, "<br>")}</td></tr>`)
    .join("");
  const html = `<h2 style="font-family:Georgia,serif">${ideas ? "New design ideas request" : "New quote request"}</h2><table style="font-family:Arial,sans-serif;font-size:15px">${rows}</table><p style="color:#4a5056;font-family:Arial,sans-serif">${files.length} attachment(s). ${lead.email ? `Reply to this email to answer ${esc(lead.name || lead.email)} directly.` : `Call ${esc(lead.phone)} to follow up.`}</p>`;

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
      ...(lead.email ? { reply_to: lead.email } : {}),
      subject: `${ideas ? "Design ideas request" : "Quote request"}: ${[lead.projectType, lead.name || lead.email || lead.phone].filter(Boolean).join(" – ")}${lead.city ? ` (${lead.city})` : ""}`,
      html,
      attachments,
    }),
  });

  if (!res.ok) {
    // keep the lead in the logs so a failed send never loses a customer
    console.error("[quote] Resend error", res.status, await res.text().catch(() => ""), lead, `${files.length} file(s)`);
    return Response.json({ error: "We couldn't send your request right now." }, { status: 502 });
  }
  return Response.json({ ok: true, delivered: true });
}
