import Link from "next/link";
import Logo from "./Logo";
import { company, fullAddress } from "@/data/company";
import { services } from "@/data/services";

/** Footer drawn as the title block in the corner of a blueprint. */
export default function Footer() {
  const socials = [
    { label: "Instagram", href: company.social.instagram },
    { label: "Facebook", href: company.social.facebook },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));
  const cell = "border-blueprint-line/25 p-5 sm:p-6";
  const head = "bp-mono text-[0.62rem] uppercase text-blueprint-line";

  return (
    <footer className="bp-grid pb-24 pt-10 text-white md:pb-10">
      <div className="container-x">
        <div className="grid border border-blueprint-line/40 bg-blueprint-900/60 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className={`${cell} border-b md:border-b-0 md:border-r`}>
            <Link href="/" aria-label={`${company.name} home`} className="inline-block">
              <Logo light />
            </Link>
            <p className="mt-4 max-w-sm text-[0.98rem] text-blueprint-line">
              Custom cabinetry designed in 3D and built in our Brampton shop for families across the GTA.
            </p>
            {socials.length > 0 && (
              <ul className="mt-4 flex gap-4">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="text-white underline-offset-4 hover:text-brass hover:underline" rel="noopener" target="_blank">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={`${cell} border-b md:border-b-0 md:border-r`}>
            <h2 className={`${head} font-sans`}>Services</h2>
            <ul className="mt-3 space-y-2 text-[0.98rem]">
              {services.map((s) => (
                <li key={s.id}>
                  <Link href={`/portfolio?category=${s.id}`} className="text-white/85 hover:text-brass">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={cell}>
            <h2 className={`${head} font-sans`}>Contact</h2>
            <ul className="mt-3 space-y-2 text-[0.98rem]">
              <li><a href={company.phoneHref} className="font-semibold text-white hover:text-brass">{company.phone}</a></li>
              <li><a href={`mailto:${company.email}`} className="break-all text-white/85 hover:text-brass">{company.email}</a></li>
              <li><a href={company.mapsUrl} target="_blank" rel="noopener" className="text-white/85 hover:text-brass">{fullAddress}</a></li>
              {company.hours && <li className="text-white/85">{company.hours}</li>}
            </ul>
          </div>
          {/* title-block strip */}
          <dl className="bp-mono grid grid-cols-2 border-t border-blueprint-line/40 text-[0.6rem] uppercase sm:grid-cols-4 md:col-span-3">
            {[
              ["Project", "Your dream home"],
              ["Drawn by", company.name],
              ["Area", "Brampton & the GTA"],
              ["Sheet", "05/05 · Scale 1:1"],
            ].map(([k, v], i) => (
              <div key={k} className={`border-blueprint-line/25 px-5 py-3 ${i % 2 ? "" : "border-r"} ${i < 2 ? "border-b sm:border-b-0" : ""} sm:border-r sm:last:border-r-0`}>
                <dt className="text-blueprint-line/80">{k}</dt>
                <dd className="mt-0.5 text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="bp-mono mt-5 text-[0.6rem] uppercase text-blueprint-line/80">
          © {company.name}. Serving {company.serviceArea.slice(0, 5).join(", ")} and the rest of the GTA.
        </p>
      </div>
    </footer>
  );
}
