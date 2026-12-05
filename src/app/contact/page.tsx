import type { Metadata } from "next";
import MobileContact from "@/components/mobile/MobileContact";
import Quote from "@/components/sections/Quote";
import Process from "@/components/sections/Process";

export const metadata: Metadata = {
  title: "Contact & Free Quote",
  description: "Call 289-505-2828 or request a free quote for custom kitchen cabinets, vanities and closets anywhere in the GTA.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <MobileContact />
      <div className="hidden lg:block">
        <h1 className="sr-only">Contact Friends Kitchen Cabinets</h1>
        <Quote />
        <Process />
      </div>
    </>
  );
}
