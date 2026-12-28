// npm run import-nut -- plik.mid|plik.musicxml --id moja-piosenka [--tytul "..."] [--sciezka 1] [--przesun 0] [--przedtakt 0] [--takty 9-24]
// Robi szkic piosenki (sama melodia) w folderze "szkice". Szkic wymaga opracowania: docs/jak-dodac-piosenke.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { bialychPrzed, czyCzarny } from "../src/klawisze.ts";
import { metrum, type NutaPliku, type Piosenka } from "../src/piosenka.ts";

/** Czas w ćwierćnutach, wysokość jako numer MIDI. */
export interface Dzwiek {
  start: number;
  czas: number;
  midi: number;
}
export interface Zapis {
  metrum: string;
  tempo: number;
  przedtakt: number;
  sciezki: { nazwa: string; nuty: Dzwiek[] }[];
  uwagi: string[];
}

export function czytajMidi(b: Uint8Array): Zapis {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const napis = (od: number, ile: number) => new TextDecoder().decode(b.subarray(od, od + ile));
  if (b.length < 14 || napis(0, 4) !== "MThd") throw new Error("to nie jest plik MIDI");
  const naCwierc = v.getUint16(12);
  if (naCwierc === 0 || naCwierc & 0x8000) throw new Error("ten rodzaj zapisu czasu w MIDI nie jest obsługiwany");
  const z: Zapis = { metrum: "", tempo: 0, przedtakt: 0, sciezki: [], uwagi: [] };
  let p = 8 + v.getUint32(4);
  while (p + 8 <= b.length) {
    const koniec = p + 8 + v.getUint32(p + 4);
    if (napis(p, 4) !== "MTrk") {
      p = koniec;
      continue;
    }
    if (koniec > b.length) throw new Error("plik MIDI jest ucięty");
    let q = p + 8;
    const liczba = () => {
      let x = 0;
      let bajt: number;
      do {
        if (q >= koniec) throw new Error("plik MIDI jest uszkodzony");
        bajt = b[q++]!;
        x = x * 128 + (bajt & 127);
      } while (bajt & 128);
      return x;
    };
    let tik = 0;
    let stan = 0;
    let nazwa = "";
    const nuty: Dzwiek[] = [];
    const trwa = new Map<number, number[]>();
    while (q < koniec) {
      tik += liczba();
      if (b[q]! & 128) stan = b[q++]!;
      if (stan === 0xff) {
        const typ = b[q++]!;
        const ile = liczba();
        if (typ === 0x03) nazwa = napis(q, ile);
        if (typ === 0x51 && z.tempo === 0) z.tempo = Math.round(60000000 / ((b[q]! << 16) | (b[q + 1]! << 8) | b[q + 2]!));
        if (typ === 0x58) {
          const m = `${b[q]}/${2 ** b[q + 1]!}`;
          if (z.metrum === "") z.metrum = m;
          else if (z.metrum !== m) z.uwagi.push(`metrum zmienia się na ${m} (ćwierćnuta ${tik / naCwierc})`);
        }
        q += ile;
      } else if (stan === 0xf0 || stan === 0xf7) {
        q += liczba();
      } else {
        const rodzaj = stan >> 4;
        const klucz = ((stan & 15) << 8) | b[q]!;
        const sila = rodzaj === 12 || rodzaj === 13 ? 0 : b[q + 1]!;
        q += rodzaj === 12 || rodzaj === 13 ? 1 : 2;
        if (rodzaj === 9 && sila > 0) trwa.set(klucz, [...(trwa.get(klucz) ?? []), tik]);
        else if (rodzaj === 8 || rodzaj === 9) {
          const start = trwa.get(klucz)?.shift();
          if (start !== undefined) nuty.push({ start: start / naCwierc, czas: (tik - start) / naCwierc, midi: klucz & 127 });
        }
      }
    }
    if (nuty.length > 0) z.sciezki.push({ nazwa, nuty });
    p = koniec;
  }
  if (z.metrum === "") {
    z.metrum = "4/4";
    z.uwagi.push("plik nie podaje metrum, przyjęto 4/4");
  }
  return z;
}

const POLTONY: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function czytajMusicXml(xml: string): Zapis {
  if (!xml.includes("<score-partwise")) throw new Error("to nie jest nieskompresowany plik MusicXML (score-partwise)");
  const z: Zapis = { metrum: "", tempo: 0, przedtakt: 0, sciezki: [], uwagi: [] };
  const pole = (t: string, nazwa: string) => new RegExp(`<${nazwa}(?:\\s[^>]*)?>\\s*([^<]*?)\\s*</${nazwa}>`).exec(t)?.[1];
  const tempo = /<sound[^>]*\btempo="([\d.]+)"/.exec(xml)?.[1];
  if (tempo) z.tempo = Math.round(Number(tempo));
  if (/<repeat\b|<ending\b|<sound[^>]*\b(dacapo|dalsegno)=/.test(xml)) z.uwagi.push("w nutach są powtórki, a szkic ma każdy takt tylko raz");

  [...xml.matchAll(/<part\s[^>]*>([\s\S]*?)<\/part>/g)].forEach((czesc, nr) => {
    let naCwierc = 1;
    let strojenie = 0;
    let poczatekTaktu = 0;
    const nuty: Dzwiek[] = [];
    [...czesc[1]!.matchAll(/<measure\b[^>]*>([\s\S]*?)<\/measure>/g)].forEach((takt, nrTaktu) => {
      let t = poczatekTaktu;
      let koniec = t;
      let poprzedni = t;
      for (const [caly, znacznik] of takt[1]!.matchAll(/<(note|backup|forward|attributes)\b[^>]*>[\s\S]*?<\/\1>/g)) {
        if (znacznik === "attributes") {
          naCwierc = Number(pole(caly, "divisions") ?? naCwierc);
          strojenie = Number(pole(caly, "chromatic") ?? strojenie) + 12 * Number(pole(caly, "octave-change") ?? 0);
          if (pole(caly, "beats")) {
            const m = `${pole(caly, "beats")}/${pole(caly, "beat-type")}`;
            if (z.metrum === "") z.metrum = m;
            else if (z.metrum !== m && nr === 0) z.uwagi.push(`metrum zmienia się na ${m} (takt ${nrTaktu + 1})`);
          }
          continue;
        }
        if (/<grace\b/.test(caly)) continue;
        const czas = Number(pole(caly, "duration") ?? 0) / naCwierc;
        if (znacznik === "backup") t -= czas;
        else if (znacznik === "forward") t += czas;
        else {
          const start = /<chord\b/.test(caly) ? poprzedni : t;
          const krok = pole(caly, "step");
          if (krok) {
            const midi = 12 * (Number(pole(caly, "octave")) + 1) + POLTONY[krok]! + Number(pole(caly, "alter") ?? 0) + strojenie;
            const laczona = /<tie\b[^>]*type="stop"/.test(caly) && nuty.findLast((n) => n.midi === midi && Math.abs(n.start + n.czas - start) < 0.01);
            if (laczona) laczona.czas += czas;
            else nuty.push({ start, czas, midi });
          }
          poprzedni = start;
          t = Math.max(t, start + czas);
        }
        koniec = Math.max(koniec, t);
      }
      if (nr === 0 && nrTaktu === 0 && z.metrum !== "" && koniec < metrum(z.metrum).takt - 0.01) z.przedtakt = koniec;
      poczatekTaktu = koniec;
    });
    if (nuty.length > 0) z.sciezki.push({ nazwa: `część ${nr + 1}`, nuty });
  });
  if (z.metrum === "") {
    z.metrum = "4/4";
    z.uwagi.push("plik nie podaje metrum, przyjęto 4/4");
  }
  return z;
}

/** Siatka 1/12 ćwierćnuty mieści szesnastki i triole. */
const rowno = (x: number) => Math.round(x * 12) / 12;
const zapis = (x: number) => Number(x.toFixed(9));

/** Najwyższy głos: z dźwięków zaczynających się razem najwyższy, bez niższych granych pod trzymaną nutą. */
export function melodia(nuty: Dzwiek[]): Dzwiek[] {
  const wynik: Dzwiek[] = [];
  const rowne = nuty.map((n) => ({ midi: n.midi, start: rowno(n.start), czas: Math.max(rowno(n.czas), 1 / 12) }));
  for (const n of rowne.sort((a, b) => a.start - b.start || b.midi - a.midi)) {
    const ost = wynik.at(-1);
    if (ost) {
      const zapas = ost.start + ost.czas - n.start;
      if (n.start === ost.start || (zapas > 0.25 && n.midi < ost.midi)) continue;
      // Drobne przerwy i zachodzenie na siebie to sposób grania, a nie pauzy.
      if (zapas > -0.25) ost.czas = n.start - ost.start;
    }
    wynik.push({ ...n });
  }
  return wynik;
}

/** Przesunięcie, przy którym melodia mieści się na klawiszach 13-37 i ma najmniej czarnych. */
export function dobierzPrzesuniecie(nuty: Dzwiek[]): number {
  const klawisze = nuty.map((n) => n.midi - 47);
  const min = Math.min(...klawisze);
  const max = Math.max(...klawisze);
  if (max - min > 24) throw new Error("melodia nie mieści się na klawiszach 13-37; wybierz fragment, np. --takty 1-8, albo inną ścieżkę");
  let wybor = { p: 0, koszt: Infinity };
  for (let p = 13 - min; p <= 37 - max; p++) {
    const koszt = klawisze.filter((k) => czyCzarny(k + p)).length * 100 + Math.abs(p);
    if (koszt < wybor.koszt) wybor = { p, koszt };
  }
  return wybor.p;
}

/** Palce na próbę: dłoń stoi, dopóki melodia mieści się pod pięcioma białymi klawiszami. */
function palce(klawisze: number[]): number[] {
  const wynik: number[] = [];
  for (let i = 0; i < klawisze.length; ) {
    let min = klawisze[i]!;
    let max = min;
    let j = i;
    for (; j < klawisze.length; j++) {
      const a = Math.min(min, klawisze[j]!);
      const b = Math.max(max, klawisze[j]!);
      if (bialychPrzed(b) - bialychPrzed(a) > 4) break;
      [min, max] = [a, b];
    }
    for (; i < j; i++) wynik.push(Math.min(5, bialychPrzed(klawisze[i]!) - bialychPrzed(min) + 1));
  }
  return wynik;
}

interface Opcje {
  id: string;
  tytul?: string;
  sciezka?: number;
  przesun?: number;
  przedtakt?: number;
  zrodlo?: string;
  /** Pierwszy i ostatni pełny takt do wycięcia, liczone od 1. */
  takty?: [number, number];
}

export function szkic(z: Zapis, o: Opcje): Piosenka {
  const sciezka = z.sciezki[(o.sciezka ?? 1) - 1];
  if (!sciezka) throw new Error(`nie ma ścieżki ${o.sciezka ?? 1}; plik ma ich ${z.sciezki.length}`);
  const { takt } = metrum(z.metrum);
  let przedtakt = o.przedtakt ?? z.przedtakt;
  let nuty = melodia(sciezka.nuty);
  if (o.takty) {
    const od = przedtakt + (o.takty[0] - 1) * takt;
    const koniec = przedtakt + o.takty[1] * takt;
    nuty = nuty.filter((n) => n.start >= od - 0.001 && n.start < koniec - 0.001).map((n) => ({ ...n, start: n.start - od, czas: Math.min(n.czas, koniec - n.start) }));
    przedtakt = 0;
  }
  if (nuty.length === 0) throw new Error("w wybranym miejscu nie ma dźwięków");
  // Puste takty na początku są zbędne.
  const puste = Math.max(0, Math.floor((nuty[0]!.start - przedtakt + 0.001) / takt)) * takt;
  const poczatek = nuty[0]!.start < przedtakt ? 0 : puste;
  const przesun = o.przesun ?? dobierzPrzesuniecie(nuty);
  const klawisze = nuty.map((n) => n.midi - 47 + przesun);
  const reka = palce(klawisze);
  const ost = nuty.at(-1)!;
  const dlugosc = Math.ceil((ost.start - poczatek + ost.czas - przedtakt) / takt - 0.001) * takt + przedtakt;
  ost.czas = dlugosc + poczatek - ost.start;
  const prawa: NutaPliku[] = nuty.map((n, i) => ({ start: zapis(n.start - poczatek), czas: zapis(n.czas), klawisze: [klawisze[i]!], palce: [reka[i]!] }));
  return {
    wersjaFormatu: 1,
    id: o.id,
    tytul: o.tytul ?? o.id,
    obrazek: "nuta",
    poziom: 2,
    kategoria: "dzieciece",
    zrodlo: "DO UZUPEŁNIENIA: autor lub melodia tradycyjna",
    zrodlaNut: [o.zrodlo ?? "DO UZUPEŁNIENIA: adres strony z nutami"],
    status: "do-sprawdzenia",
    metrum: z.metrum,
    tempo: z.tempo || 90,
    przedtakt: zapis(przedtakt),
    keyboard: { brzmienie: 1, oktawa: 0, transpozycja: 0, sustain: false },
    prawa,
    lewa: [],
  } as Piosenka;
}

function uruchom() {
  const { values: o, positionals } = parseArgs({
    allowPositionals: true,
    options: { id: { type: "string" }, tytul: { type: "string" }, sciezka: { type: "string" }, przesun: { type: "string" }, przedtakt: { type: "string" }, takty: { type: "string" }, zrodlo: { type: "string" } },
  });
  const plik = positionals[0];
  if (!plik || !o.id || !/^[a-z0-9-]+$/.test(o.id))
    throw new Error("podaj plik i id (małe litery bez polskich znaków), np. npm run import-nut -- nuty.mid --id moja-piosenka");
  const typ = extname(plik).toLowerCase();
  if (typ === ".mxl") throw new Error("plik .mxl jest spakowany: w programie nutowym zapisz go jako .musicxml");
  if (![".mid", ".midi", ".xml", ".musicxml"].includes(typ)) throw new Error("obsługiwane pliki: .mid, .midi, .musicxml, .xml");
  const z = typ.startsWith(".mid") ? czytajMidi(readFileSync(plik)) : czytajMusicXml(readFileSync(plik, "utf8"));
  console.log(`${basename(plik)}: metrum ${z.metrum}, tempo ${z.tempo || "nie podano"}, przedtakt ${z.przedtakt}`);
  z.sciezki.forEach((s, i) => console.log(`  ścieżka ${i + 1}: ${s.nazwa || "bez nazwy"}, dźwięków ${s.nuty.length}`));
  for (const u of z.uwagi) console.log(`  UWAGA: ${u}`);
  const liczba = (x: string | undefined) => {
    if (x === undefined) return undefined;
    if (!Number.isFinite(Number(x))) throw new Error(`"${x}" to nie liczba`);
    return Number(x);
  };
  const zakres = o.takty === undefined ? undefined : /^([1-9]\d*)-(\d+)$/.exec(o.takty);
  if (zakres === null) throw new Error("--takty podaj jako zakres, np. 9-24");
  const p = szkic(z, { ...o, id: o.id, takty: zakres && [Number(zakres[1]), Number(zakres[2])], sciezka: liczba(o.sciezka), przesun: liczba(o.przesun), przedtakt: liczba(o.przedtakt) });
  const folder = resolve(import.meta.dirname, "..", "szkice");
  mkdirSync(folder, { recursive: true });
  const cel = resolve(folder, `${p.id}.json`);
  writeFileSync(cel, JSON.stringify(p, null, 2) + "\n");
  console.log(`Szkic: ${cel}\nPalce są tylko na próbę, lewej ręki brak. Dalej: docs/jak-dodac-piosenke.md`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    uruchom();
  } catch (e) {
    console.error(`Nie udało się: ${(e as Error).message}`);
    process.exitCode = 1;
  }
}
