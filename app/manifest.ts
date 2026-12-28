import type { MetadataRoute } from "next";

const SHORTCUT_ICON = {
  src: "/icons/icon-192.png",
  sizes: "192x192",
  type: "image/png",
} as const;

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SolFa · Lectura, oído y ritmo musical",
    short_name: "SolFa",
    description:
      "Practica lectura musical, entrena el oído y trabaja el ritmo con figuras, compases y metrónomo local. Niveles progresivos, repaso adaptativo y audio local, sin cuentas ni anuncios.",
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
      {
        name: "Modo ritmo",
        short_name: "Ritmo",
        description: "Figuras, compases y lectura a tempo con metrónomo.",
        url: "/ritmo",
        icons: [SHORTCUT_ICON],
      },
      {
        name: "Entrenamiento auditivo",
        short_name: "Oído",
        description: "Entrena el oído reconociendo notas e intervalos.",
        url: "/oido",
        icons: [SHORTCUT_ICON],
      },
    ],
  };
}
