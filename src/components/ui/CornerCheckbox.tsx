/** Big checkbox for the top-right corner of a song card. */
export function CornerCheckbox({
  label,
  checked,
  onChange,
  error,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | null;
}) {
  return (
    <div className="flex shrink-0 flex-col items-end">
      {/* The label only enlarges the touch area around the checkbox. */}
      <label className="-m-2 flex h-11 w-11 cursor-pointer items-center justify-center">
        <input
          type="checkbox"
          aria-label={label}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="h-7 w-7 cursor-pointer accent-turquoise"
        />
      </label>
      {error && (
        <p role="alert" className="mt-1 max-w-32 text-right text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
