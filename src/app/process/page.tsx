import type { Metadata } from "next";
import ProcessSheet from "@/components/sheets/ProcessSheet";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Free consultation, 3D design, built in our Brampton shop and a clean installation. Here's how a custom cabinet project goes.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return <ProcessSheet />;
}
