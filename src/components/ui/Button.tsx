import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost";
const styles: Record<Variant, string> = {
  primary:
    "bg-oak text-white hover:bg-walnut shadow-soft",
  secondary:
    "bg-white/90 text-charcoal ring-1 ring-charcoal/15 hover:bg-white",
  ghost: "text-charcoal underline-offset-4 hover:underline",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-[1.05rem] font-semibold transition-colors ${styles[variant]} ${extra}`;
}

export default function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
