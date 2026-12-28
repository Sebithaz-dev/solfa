export interface SetupSummaryRow<T extends string> {
  readonly step: T;
  readonly label: string;
  readonly value: string;
}

interface SetupSummaryListProps<T extends string> {
  rows: readonly SetupSummaryRow<T>[];
  onEdit: (step: T) => void;
}

export function SetupSummaryList<T extends string>({
  rows,
  onEdit,
}: SetupSummaryListProps<T>) {
  return (
    <ul className="mt-5 divide-y divide-line/70 overflow-hidden rounded-[1.6rem] border border-line/75 bg-bg/25">
      {rows.map((row) => (
        <li
          key={row.step}
          className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              {row.label}
            </p>
            <p className="mt-1 text-sm font-semibold leading-snug text-ink sm:text-[0.95rem]">
              {row.value}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEdit(row.step)}
            aria-label={`Cambiar ${row.label.toLowerCase()}`}
            className="shrink-0 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent-strong transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Cambiar
          </button>
        </li>
      ))}
    </ul>
  );
}
