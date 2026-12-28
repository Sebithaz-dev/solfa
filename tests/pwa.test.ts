import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import manifest from "../app/manifest";

const root = fileURLToPath(new URL("..", import.meta.url));

function pngSize(relativePath: string): { width: number; height: number } {
  const buffer = readFileSync(`${root}${relativePath}`);
  expect(buffer.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

describe("manifest de la PWA", () => {
  it("declara una aplicación instalable en español", () => {
    const result = manifest();
    expect(result.name).toContain("SolFa");
    expect(result.short_name).toBe("SolFa");
    expect(result.lang).toBe("es");
    expect(result.display).toBe("standalone");
    expect(result.start_url).toBe("/");
    expect(result.scope).toBe("/");
  });

  it("incluye iconos 192, 512 y uno maskable", () => {
    const icons = manifest().icons ?? [];
    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: "/icons/icon-192.png",
          sizes: "192x192",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "/icons/icon-512.png",
          sizes: "512x512",
          purpose: "any",
        }),
        expect.objectContaining({
          src: "/icons/icon-maskable-512.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ]),
    );
  });

  it("ofrece accesos directos a práctica libre, niveles, repaso, ritmo y oído", () => {
    const urls = (manifest().shortcuts ?? []).map((shortcut) => shortcut.url);
    expect(urls).toEqual([
      "/lectura/libre",
      "/lectura/niveles",
      "/lectura/repaso",
      "/ritmo",
      "/oido",
    ]);
  });

  it("los iconos declarados tienen el tamaño real anunciado", () => {
    expect(pngSize("public/icons/icon-192.png")).toEqual({
      width: 192,
      height: 192,
    });
    expect(pngSize("public/icons/icon-512.png")).toEqual({
      width: 512,
      height: 512,
    });
    expect(pngSize("public/icons/icon-maskable-512.png")).toEqual({
      width: 512,
      height: 512,
    });
    expect(pngSize("public/apple-touch-icon.png")).toEqual({
      width: 180,
      height: 180,
    });
  });
});

describe("service worker", () => {
  const sw = readFileSync(`${root}public/sw.js`, "utf8");

  it("descubre los recursos estáticos del despliegue actual desde el HTML", () => {
    expect(sw).toContain("extractStaticAssets");
    expect(sw).toContain("/_next/static/");
    expect(sw).toContain("STATIC_CACHE");
    expect(sw).toContain('searchParams.get("v")');
  });

  it("precachea todas las rutas de la aplicación y los recursos musicales", () => {
    for (const route of [
      '"/"',
      '"/acerca"',
      '"/lectura"',
      '"/lectura/libre"',
      '"/lectura/niveles"',
      '"/lectura/repaso"',
      '"/ritmo"',
      '"/oido"',
    ]) {
      expect(sw).toContain(route);
    }
    for (const level of [1, 2, 3, 4, 5, 6, 7, 8]) {
      expect(sw).toContain(`"/lectura/niveles/${level}"`);
    }
    expect(sw).toContain('"/fonts/bravura.woff2"');
    expect(sw).toContain('"/fonts/academico.woff2"');
    expect(sw).toContain('"/manifest.webmanifest"');
  });

  it("sirve estáticos desde caché, navegación con red primero y admite recursos extra", () => {
    expect(sw).toContain("function cacheFirst");
    expect(sw).toContain("function handleNavigation");
    expect(sw).toContain('request.mode === "navigate"');
    expect(sw).toContain("CACHE_URLS");
    expect(sw).toContain("if (existing) return");
    expect(sw).toContain("self.skipWaiting()");
  });
});
