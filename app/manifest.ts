import type { MetadataRoute } from "next";

const SHORTCUT_ICON = {
  src: "/icons/icon-192.png",
  sizes: "192x192",
  type: "image/png",
} as const;

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SolFa · Lectura musical libre",
    short_name: "SolFa",
    description:
      "Practica lectura musical a tu ritmo con claves de Sol, Do y Fa. Práctica libre, niveles progresivos y repaso adaptativo, sin cuentas ni anuncios.",
    lang: "es",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f1e7",
    theme_color: "#a84925",
    categories: ["education", "music"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Práctica libre",
        short_name: "Práctica libre",
        description: "Empieza una sesión de práctica libre.",
        url: "/lectura/libre",
        icons: [SHORTCUT_ICON],
      },
      {
        name: "Niveles",
        short_name: "Niveles",
        description: "Avanza por los ocho niveles progresivos.",
        url: "/lectura/niveles",
        icons: [SHORTCUT_ICON],
      },
      {
        name: "Repaso adaptativo",
        short_name: "Repaso",
        description: "Repasa las notas y posiciones que has fallado.",
        url: "/lectura/repaso",
        icons: [SHORTCUT_ICON],
      },
    ],
  };
}
