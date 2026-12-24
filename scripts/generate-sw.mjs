import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(root, ".next");
const staticDir = path.join(nextDir, "static");
const swPath = path.join(root, "public", "sw.js");

const STATIC_EXTENSIONS = new Set([
  ".js",
  ".css",
  ".woff2",
  ".woff",
  ".svg",
  ".png",
  ".ico",
  ".json",
  ".txt",
]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

function toPublicPath(file) {
  const relative = path.relative(staticDir, file).split(path.sep).join("/");
  return `/_next/static/${relative}`;
}

async function readBuildId() {
  try {
    const buildId = (await readFile(path.join(nextDir, "BUILD_ID"), "utf8")).trim();
    if (buildId) return buildId;
  } catch {
    // Sin BUILD_ID usamos una versión basada en la fecha.
  }
  return `dev-${Date.now()}`;
}

async function main() {
  // Comprobamos que el build existe antes de intentar leer nada.
  await stat(staticDir);

  const buildId = await readBuildId();
  const files = await walk(staticDir);
  const staticPaths = files
    .filter((file) => STATIC_EXTENSIONS.has(path.extname(file)))
    .map(toPublicPath)
    .sort();

  const vexflowChunks = [];
  for (const file of files) {
    if (!file.endsWith(".js")) continue;
    const content = await readFile(file, "utf8");
    if (
      content.length > 200_000 &&
      content.includes("Bravura") &&
      content.includes("Academico")
    ) {
      vexflowChunks.push(toPublicPath(file));
    }
  }
  vexflowChunks.sort();

  if (vexflowChunks.length === 0) {
    console.warn(
      "[generate-sw] Aviso: no se identificó el chunk de VexFlow; se precargarán igualmente todos los chunks estáticos.",
    );
  } else {
    console.log(
      `[generate-sw] VexFlow precacheado: ${vexflowChunks.join(", ")}`,
    );
  }

  const generated = [
    "// <generated-precache>",
    `const BUILD_ID = ${JSON.stringify(buildId)};`,
    `const PRECACHE_VEXFLOW = ${JSON.stringify(vexflowChunks, null, 2)};`,
    `const PRECACHE_STATIC = ${JSON.stringify(staticPaths, null, 2)};`,
    "// </generated-precache>",
  ].join("\n");

  const source = await readFile(swPath, "utf8");
  const pattern = /\/\/ <generated-precache>[\s\S]*?\/\/ <\/generated-precache>/;
  if (!pattern.test(source)) {
    throw new Error("No se encontraron los marcadores de precache en public/sw.js");
  }

  const nextSource = source.replace(pattern, generated);
  await writeFile(swPath, nextSource, "utf8");
  console.log(
    `[generate-sw] public/sw.js actualizado (${staticPaths.length} archivos estáticos, build ${buildId}).`,
  );
}

main().catch((error) => {
  console.error("[generate-sw] Error:", error);
  process.exitCode = 1;
});
