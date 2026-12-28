"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstallButton } from "@/components/pwa/InstallButton";
import { LogoMark } from "./LogoMark";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Inicio", ariaLabel: "Inicio" },
  { href: "/lectura", label: "Lectura", ariaLabel: "Lectura musical" },
  { href: "/ritmo", label: "Ritmo", ariaLabel: "Modo ritmo" },
  { href: "/oido", label: "Oído", ariaLabel: "Oído musical" },
  { href: "/acerca", label: "Acerca", ariaLabel: "Acerca de SolFa" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3 sm:px-8 md:flex-nowrap md:justify-between">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
          aria-label="SolFa, ir al inicio"
        >
          <LogoMark className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6" />
          <span className="font-display text-[1.65rem] font-semibold leading-none tracking-[-0.03em] text-ink">
            SolFa
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="order-3 flex w-full flex-wrap items-center gap-1 border-t border-line/70 pt-2 md:order-none md:w-auto md:border-0 md:pt-0"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-label={link.ariaLabel}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? "bg-accent-soft text-accent-strong"
                    : "text-muted hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <InstallButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
