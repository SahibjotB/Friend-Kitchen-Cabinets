import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { company, fullAddress } from "@/data/company";
import { services } from "@/data/services";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import MobileCtaBar from "@/components/ui/MobileCtaBar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: {
    default: "Friends Kitchen Cabinets | Custom Kitchens, Vanities & Closets in the GTA",
    template: "%s | Friends Kitchen Cabinets",
  },
  description:
    "Custom kitchen cabinets, washroom vanities, closets and home organizers, designed in 3D and built in our Brampton shop. Serving families across the GTA. Free quotes.",
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: company.name,
    images: [{ url: "/images/brand/og-image.jpg", width: 1200, height: 630, alt: company.name }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#22262a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: company.name,
  url: company.url,
  telephone: "+1-289-505-2828",
  email: company.email,
  image: `${company.url}/images/brand/og-image.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.country,
  },
  areaServed: company.serviceArea.map((c) => ({ "@type": "City", name: `${c}, ON` })),
  makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  description: `Custom cabinetry from ${fullAddress}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-charcoal focus:px-4 focus:py-2 focus:text-linen"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        {/* phones move between sheets with the menu, so the footer is desktop only */}
        <div className="hidden lg:block">
          <Footer />
        </div>
        <MobileCtaBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
