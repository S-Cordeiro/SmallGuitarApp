import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "subtle" | "danger";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:opacity-90 active:opacity-80",
  secondary: "bg-fg/10 text-fg hover:bg-fg/15 active:bg-fg/20",
  ghost: "text-fg hover:bg-fg/10",
  subtle: "text-sm font-medium text-fg/60 hover:bg-fg/10",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export const buttonClasses = (variant: Variant = "primary", className = "") =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-colors disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`;

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClasses(variant, className)} {...props} />;
}
