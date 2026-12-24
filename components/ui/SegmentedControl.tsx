"use client";

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly hint?: string;
}

interface SegmentedControlProps<T extends string> {
  name: string;
  legend: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
  className?: string;
}

const COLUMN_CLASSES: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

export function SegmentedControl<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  columns = 3,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={className}>
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div className={`grid gap-2 ${COLUMN_CLASSES[columns]}`}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <label
              key={option.value}
              className={`relative flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center transition-colors focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-surface ${
                active
                  ? "border-accent bg-accent-soft text-ink shadow-sm"
                  : "border-line bg-bg/50 text-ink hover:border-accent/60 hover:bg-accent-soft/30"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={active}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="text-sm font-semibold leading-tight">
                {option.label}
              </span>
              {option.hint && (
                <span
                  className={`mt-1 text-[11px] leading-tight ${
                    active ? "text-accent-strong" : "text-muted"
                  }`}
                >
                  {option.hint}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
