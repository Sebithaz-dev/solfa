import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PwaProvider } from "@/components/providers/PwaProvider";
import { SolFaProvider } from "@/components/providers/SolFaProvider";
import { PwaNotices } from "@/components/pwa/PwaNotices";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SolFa · Lectura, oído y ritmo musical",
    template: "%s · SolFa",
  },
  description:
    "Practica lectura musical, entrenamiento auditivo y ritmo a tu ritmo: claves de Sol, Do y Fa, figuras y compases, metrónomo local, práctica libre, niveles progresivos, repaso adaptativo y progreso en tu navegador.",
  applicationName: "SolFa",
  authors: [{ name: "Comunidad SolFa" }],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "SolFa",
    statusBarStyle: "default",
  },
  keywords: [
    "lectura musical",
    "pentagrama",
    "clave de sol",
    "clave de fa",
    "clave de do",
    "solfeo",
    "práctica musical",
    "entrenamiento auditivo",
    "intervalos musicales",
    "ritmo musical",
    "figuras musicales",
    "metrónomo",
    "código abierto",
  ],
  openGraph: {
    title: "SolFa · Lectura, oído y ritmo musical",
    description:
      "Practica lectura musical, entrena el oído y trabaja el ritmo con figuras y metrónomo local. Gratis y de código abierto.",
    locale: "es_ES",
    type: "website",
    siteName: "SolFa",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f1e7" },
    { media: "(prefers-color-scheme: dark)", color: "#101512" },
  ],
};

/**
 * Aplica el tema guardado antes del primer pintado para evitar destellos al
 * cargar. Es tolerante a errores: si LocalStorage falla, usa el tema del sistema.
 */
const THEME_INIT_SCRIPT = `(function(){try{var raw=window.localStorage.getItem("solfa:v1");var theme="system";if(raw){var data=JSON.parse(raw);var saved=data&&data.preferences&&data.preferences.theme;if(saved==="light"||saved==="dark"||saved==="system"){theme=saved;}}}catch(e){}var dark=theme==="dark"||(theme==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var resolved=dark?"dark":"light";document.documentElement.dataset.theme=resolved;document.documentElement.style.colorScheme=resolved;})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-hidden">
        <SolFaProvider>
          <PwaProvider>
            <a
              href="#contenido"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent-solid focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-accent"
            >
              Saltar al contenido
            </a>
            <SiteHeader />
            <main id="contenido" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <PwaNotices />
          </PwaProvider>
        </SolFaProvider>
      </body>
    </html>
  );
}
