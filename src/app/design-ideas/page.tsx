import type { Metadata } from "next";
import IdeasSheet from "@/components/sheets/IdeasSheet";
import { faqs, tips } from "@/data/ideas";

export const metadata: Metadata = {
  title: "Free Design Ideas From a Photo of Your Room",
  description:
    "Send a photo of your kitchen, washroom or closet and get free design ideas showing new custom cabinets in your space. Serving Brampton and the GTA.",
  alternates: { canonical: "/design-ideas" },
};

export default function DesignIdeasPage() {
  return <IdeasSheet faqs={faqs} tips={tips} />;
}
