import type { Metadata } from "next";
import ServicesSheet from "@/components/sheets/ServicesSheet";

export const metadata: Metadata = {
  title: "Custom Kitchens, Vanities, Closets & Organizers",
  description: "Custom kitchen cabinets, washroom vanities, closets and home organizers, designed in 3D and built in our Brampton shop.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return <ServicesSheet />;
}
