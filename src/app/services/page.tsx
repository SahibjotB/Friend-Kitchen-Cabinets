import type { Metadata } from "next";
import Services from "@/components/sections/Services";
import Quote from "@/components/sections/Quote";
import MobileServices from "@/components/mobile/MobileServices";

export const metadata: Metadata = {
  title: "Custom Kitchens, Vanities, Closets & Organizers",
  description: "Custom kitchen cabinets, washroom vanities, closets and home organizers, designed in 3D and built in our Brampton shop.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <MobileServices />
      <div className="hidden lg:block">
        <h1 className="sr-only">What we build</h1>
        <div className="pt-8">
          <Services />
        </div>
        <Quote />
      </div>
    </>
  );
}
