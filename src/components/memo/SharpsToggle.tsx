"use client";

/** Checkbox to add the sharp notes (C♯, D♯…) to a mini game. */
export function SharpsToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="mx-auto mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm font-medium">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 accent-turquoise"
      />
      Inclure les dièses (♯)
    </label>
  );
}
