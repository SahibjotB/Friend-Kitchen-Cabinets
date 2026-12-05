import { notFound } from "next/navigation";
import ConceptRender from "./ConceptRender";

// Development-only helper that renders 3D concept scenes so they can be saved as images.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ConceptRender />;
}
