"use client";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start justify-between gap-4 rounded-2xl border border-line bg-bg/60 p-4 text-left transition-colors hover:border-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && (
          <span className="mt-1 block text-xs leading-relaxed text-muted sm:text-sm">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? "bg-accent-solid" : "bg-line"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full shadow-sm transition-transform duration-200 ${
            checked
              ? "translate-x-6 bg-on-accent"
              : "translate-x-1 bg-surface"
          }`}
        />
      </span>
    </button>
  );
}
