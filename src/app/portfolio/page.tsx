import type { Metadata } from "next";
import WorkSheet from "@/components/sheets/WorkSheet";

export const metadata: Metadata = {
  title: "Our Work",
  description: "Custom kitchens, vanities, closets and organizers we've built for families across Brampton and the GTA.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return <WorkSheet />;
}
