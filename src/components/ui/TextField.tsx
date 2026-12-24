import { useId, type InputHTMLAttributes } from "react";

export const inputClasses =
  "min-h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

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
