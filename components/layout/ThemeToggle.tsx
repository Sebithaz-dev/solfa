"use client";

import { useSolFa } from "@/components/providers/SolFaProvider";
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/Icons";

const NEXT_THEME = {
  system: "light",
  light: "dark",
  dark: "system",
} as const;

const THEME_LABEL = {
  system: "Sistema",
  light: "Claro",
  dark: "Oscuro",
} as const;

export function ThemeToggle() {
  const { state, setTheme } = useSolFa();
  const theme = state.preferences.theme;
  const next = NEXT_THEME[theme];
  const label = `Tema: ${THEME_LABEL[theme]}. Cambiar a ${THEME_LABEL[next].toLowerCase()}`;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
    >
      {theme === "light" && <SunIcon className="h-[18px] w-[18px]" />}
      {theme === "dark" && <MoonIcon className="h-[18px] w-[18px]" />}
      {theme === "system" && <MonitorIcon className="h-[18px] w-[18px]" />}
    </button>
  );
}
