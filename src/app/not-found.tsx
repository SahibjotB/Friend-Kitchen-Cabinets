import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-x py-24 text-center">
      <h1 className="text-4xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="mt-3 text-lg text-graphite">It may have moved. Try our latest work or get in touch.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button href="/portfolio">See our work</Button>
        <Button href="/contact" variant="secondary">Contact us</Button>
      </div>
    </section>
  );
}
