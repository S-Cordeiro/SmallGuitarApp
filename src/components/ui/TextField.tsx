import { useId, type InputHTMLAttributes } from "react";

export const inputClasses =
  "min-h-11 w-full rounded-xl border border-fg/25 bg-surface px-3 text-base text-fg placeholder:text-fg/50 focus:border-turquoise focus:ring-2 focus:ring-turquoise/40 focus:outline-none";

export function TextField({
  label,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input id={id} className={`${inputClasses} ${className}`} {...props} />
    </div>
  );
}
