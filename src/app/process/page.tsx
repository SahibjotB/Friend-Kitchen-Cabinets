import type { Metadata } from "next";
import Process from "@/components/sections/Process";
import Quote from "@/components/sections/Quote";
import MobileProcess from "@/components/mobile/MobileProcess";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Free consultation, 3D design, built in our Brampton shop and a clean installation. Here's how a custom cabinet project goes.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return (
    <>
      <MobileProcess />
      <div className="hidden lg:block">
        <h1 className="sr-only">How it works</h1>
        <Process />
        <Quote />
      </div>
    </>
  );
}
