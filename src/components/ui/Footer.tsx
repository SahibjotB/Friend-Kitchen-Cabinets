import Link from "next/link";
import Logo from "./Logo";
import { company, fullAddress } from "@/data/company";
import { services } from "@/data/services";

export default function Footer() {
  const socials = [
    { label: "Instagram", href: company.social.instagram },
    { label: "Facebook", href: company.social.facebook },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="bg-blueprint-900 pb-24 pt-16 text-white/70 md:pb-10">
      <div className="container-x grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={`${company.name} home`} className="inline-block">
            <Logo light />
          </Link>
          <p className="mt-4 max-w-sm text-[0.98rem]">
            Custom cabinetry designed in 3D and built in our Brampton shop for families across the GTA.
          </p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-4">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} className="text-white underline-offset-4 hover:underline" rel="noopener" target="_blank">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-white">Services</h2>
          <ul className="mt-4 space-y-2 text-[0.98rem]">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/portfolio?category=${s.id}`} className="hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-white">Contact</h2>
          <ul className="mt-4 space-y-2 text-[0.98rem]">
            <li><a href={company.phoneHref} className="font-semibold text-white hover:underline">{company.phone}</a></li>
            <li><a href={`mailto:${company.email}`} className="break-all hover:text-white">{company.email}</a></li>
            <li><a href={company.mapsUrl} target="_blank" rel="noopener" className="hover:text-white">{fullAddress}</a></li>
            {company.hours && <li>{company.hours}</li>}
          </ul>
        </div>
      </div>
      <div className="container-x mt-12 border-t border-white/10 pt-6 text-sm text-white/50">
        © {company.name}. Serving {company.serviceArea.slice(0, 5).join(", ")} and the rest of the GTA.
      </div>
    </footer>
  );
}
