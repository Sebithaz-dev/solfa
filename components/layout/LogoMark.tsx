export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="10" fill="var(--accent-solid)" />
      <path
        d="M6.5 11.5h19M5 16h22M6.5 20.5h19"
        stroke="var(--on-accent)"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.72"
      />
      <circle cx="16" cy="16" r="5.4" fill="var(--on-accent)" />
      <circle cx="16" cy="16" r="2.2" fill="var(--accent-solid)" />
    </svg>
  );
}
