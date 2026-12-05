import type { Metadata } from "next";
import ContactSheet from "@/components/sheets/ContactSheet";

export const metadata: Metadata = {
  title: "Contact & Free Quote",
  description: "Call 289-505-2828 or request a free quote for custom kitchen cabinets, vanities and closets anywhere in the GTA.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return <ContactSheet />;
}
