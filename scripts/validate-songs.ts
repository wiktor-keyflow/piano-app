// npm run validate-songs: sprawdza wszystkie pliki w folderze songs.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { sprawdzPiosenke, type Wynik } from "../src/walidator.ts";

const folder = resolve(import.meta.dirname, "..", "songs");
const pliki = readdirSync(folder).filter((f) => f.endsWith(".json"));
let zle = 0;
if (pliki.length === 0) {
  console.error("Folder songs jest pusty.");
  zle++;
}

for (const plik of pliki) {
  let wynik: Wynik;
  try {
    wynik = sprawdzPiosenke(JSON.parse(readFileSync(join(folder, plik), "utf8")), plik);
  } catch (e) {
    wynik = { bledy: [`nie da się odczytać pliku: ${(e as Error).message}`], uwagi: [] };
  }
  console.log(`${wynik.bledy.length ? "BŁĄD" : "OK  "} ${plik}`);
  for (const b of wynik.bledy) console.log(`     - ${b}`);
  for (const u of wynik.uwagi) console.log(`     (uwaga) ${u}`);
  if (wynik.bledy.length) zle++;
}
process.exitCode = zle ? 1 : 0;
