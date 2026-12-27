import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

/** Po zbudowaniu tworzy sw.js z listą wszystkich plików i numerem wersji liczonym z ich treści. */
function trybOffline(): Plugin {
  let cel = "";
  return {
    name: "tryb-offline",
    apply: "build",
    configResolved(c) {
      cel = resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const pliki = readdirSync(cel, { recursive: true, withFileTypes: true })
        .filter((w) => w.isFile() && w.name !== "sw.js")
        .map((w) => relative(cel, join(w.parentPath, w.name)).replaceAll("\\", "/"))
        .sort();
      const szablon = readFileSync(resolve(import.meta.dirname, "src/sw-szablon.js"), "utf8");
      const skrot = createHash("sha256").update(szablon);
      for (const p of pliki) skrot.update(p).update(readFileSync(join(cel, p)));
      const naglowek = `const WERSJA = "piano-${skrot.digest("hex").slice(0, 12)}";\nconst PLIKI = ${JSON.stringify(pliki.map((p) => `./${p}`))};\n`;
      writeFileSync(join(cel, "sw.js"), naglowek + szablon);
    },
  };
}

// Ścieżki względne, żeby aplikacja działała też w podkatalogu GitHub Pages.
export default defineConfig({ base: "./", plugins: [trybOffline()] });
