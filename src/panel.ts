// Własny, uproszczony rysunek PSS-F30. Położenie przycisków odwzorowuje prawdziwy panel.
// Jednostki: szerokość całego instrumentu to około 1090.
import { czyCzarny, LICZBA_KLAWISZY, polozenie } from "./klawisze.ts";
import type { Przycisk } from "./kroki.ts";

type Miejsce = { x: number; y: number; okragly?: number; napis?: string[]; podpisPod?: boolean };

const RZAD_1 = 114;
const RZAD_2 = 139;
const X_CYFR = [473, 506, 540, 574, 607, 648] as const;

const maly = (x: number, y: number, ...napis: string[]): Miejsce => ({ x, y, napis });

// Przyciski, których aplikacja nigdy nie każe naciskać, też są narysowane, żeby rysunek pasował do instrumentu.
const MIEJSCA: Record<string, Miejsce> = {
  wlacznik: { x: 377, y: 75, okragly: 15 },
  glosniej: maly(377, RZAD_1, "MASTER", "VOLUME"),
  ciszej: maly(377, RZAD_2),
  funkcja: maly(377, 176, "FUNCTION"),
  tempo: maly(433, RZAD_1, "TEMPO/", "TAP"),
  mute: maly(433, RZAD_2, "MUTE"),
  pauza: maly(433, 176, "PAUSE/", "AUTO FILL"),
  songStyle: { x: 473, y: 75, okragly: 10, napis: ["SONG/STYLE"] },
  voice: { x: 607, y: 75, okragly: 10, napis: ["VOICE"] },
  startStop: { x: 473, y: 176, okragly: 10, napis: ["START/STOP"], podpisPod: true },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((c, i) => [`cyfra${c}`, maly(X_CYFR[i]!, RZAD_1, String(c))])),
  ...Object.fromEntries([6, 7, 8, 9, 0].map((c, i) => [`cyfra${c}`, maly(X_CYFR[i]!, RZAD_2, String(c))])),
  plus: maly(X_CYFR[5], RZAD_1, "+"),
  minus: maly(X_CYFR[5], RZAD_2, "−"),
  oktawaLewo: maly(704, 177, "◂"),
  oktawaPrawo: maly(737, 177, "▸"),
  piano: { x: 770, y: 177, okragly: 10, napis: ["PIANO/", "DRUM KIT"] },
};

const KLAWIATURA = { x: 85, y: 235, w: 922, h: 195 };

export interface Podswietlenie {
  przycisk?: Przycisk;
  /** Wszystkie cyfry numeru naraz; kolejność pokazuje duży napis nad rysunkiem. */
  cyfry?: number[];
  /** Krok z FUNCTION: przycisk trzyma lewa ręka, klawisz naciska prawa. */
  klawisz?: number;
}

export function rysujPanel({ przycisk, cyfry = [], klawisz }: Podswietlenie): string {
  const zKlawiatura = klawisz !== undefined;
  const swieci = zKlawiatura ? "funkcja" : przycisk;
  // Bez klawiszy pokazujemy sam panel w dużym powiększeniu, bo prawdziwe przyciski są malutkie.
  const widok = zKlawiatura ? "0 0 1090 445" : "345 44 464 172";
  return `<svg class="panel" viewBox="${widok}" role="img" aria-hidden="true">
    <rect width="1090" height="445" rx="34" fill="#4b5660"/>
    <g class="tlo">
      <rect x="84" y="51" width="263" height="153" rx="8" fill="#fff"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="96" y="${92 + i * 13}" width="${i % 3 ? 210 : 235}" height="4" fill="#ccd3d9"/>`).join("")}
      <rect x="351" y="51" width="55" height="153" rx="8" fill="#fff"/>
      <path d="M354.500 57a3 3 0 1 0 4 0M356.500 55v4" fill="none" stroke="#4b5660"/>
      <rect x="410" y="51" width="130" height="153" rx="8" fill="#f1d684"/>
      <rect x="543" y="51" width="130" height="153" rx="8" fill="#f6bd9d"/>
      <rect x="455" y="95" width="210" height="56" rx="8" fill="#fff" stroke="#8a98a5" stroke-width="2"/>
      <rect x="677" y="51" width="126" height="93" rx="8" fill="#fff"/>
      <rect x="677" y="148" width="126" height="56" rx="8" fill="#fff"/>
      <text x="721" y="164" class="p-napis">OCTAVE</text>
      <rect x="822" y="54" width="190" height="146" rx="8" fill="#3a4550"/>
      <rect x="693" y="70" width="85" height="44" fill="#2b333b"/>
    </g>
    ${Object.entries(MIEJSCA).map(([id, m]) => rysujPrzycisk(m, id === swieci || cyfry.some((c) => id === `cyfra${c}`), zKlawiatura)).join("")}
    ${zKlawiatura ? klawisze(klawisz) : ""}
    ${swieci ? dlon(MIEJSCA[swieci]!, zKlawiatura) : ""}
  </svg>`;
}

function rysujPrzycisk(m: Miejsce, swieci: boolean, trzymany: boolean): string {
  const klasa = swieci ? (trzymany ? "p-swieci trzymaj" : "p-swieci") : "p-szary";
  const r = m.okragly;
  const ksztalt = (o: number) =>
    r ? `<circle cx="${m.x}" cy="${m.y}" r="${r + o}"/>` : `<rect x="${m.x - 13 - o}" y="${m.y - 5 - o}" width="${26 + 2 * o}" height="${10 + 2 * o}" rx="${2 + o}"/>`;
  const napis = m.napis ?? [];
  const yNapisu = m.podpisPod ? m.y + 19 : m.y - (r ?? 5) - 3 - (napis.length - 1) * 7;
  return `<g class="${klasa}">
    ${swieci ? `<g class="obrys">${ksztalt(5)}</g>` : ""}
    <g class="guzik">${ksztalt(0)}</g>
    ${napis.map((n, i) => `<text x="${m.x}" y="${yNapisu + i * 7}" class="p-napis${/^\d$/.test(n) ? " cyfra" : ""}">${n}</text>`).join("")}
  </g>`;
}

function klawisze(ktory: number): string {
  const wszystkie = Array.from({ length: LICZBA_KLAWISZY }, (_, i) => i + 1);
  const rysuj = (k: number) => {
    const { lewo, szerokosc } = polozenie(k);
    const x = KLAWIATURA.x + (lewo / 100) * KLAWIATURA.w;
    const w = (szerokosc / 100) * KLAWIATURA.w;
    const czarny = czyCzarny(k);
    const wypelnienie = k === ktory ? "#2b7de0" : czarny ? "#7b868f" : "#fff";
    return `<rect x="${x}" y="${KLAWIATURA.y}" width="${w}" height="${czarny ? 118 : KLAWIATURA.h}" rx="3" fill="${wypelnienie}" stroke="#8a98a5"/>`;
  };
  const { lewo, szerokosc } = polozenie(ktory);
  const srodek = KLAWIATURA.x + ((lewo + szerokosc / 2) / 100) * KLAWIATURA.w;
  const y = czyCzarny(ktory) ? KLAWIATURA.y + 95 : KLAWIATURA.y + 165;
  return (
    wszystkie.filter((k) => !czyCzarny(k)).map(rysuj).join("") +
    wszystkie.filter(czyCzarny).map(rysuj).join("") +
    `<circle cx="${srodek}" cy="${y}" r="17" fill="#fff" stroke="#1259ad" stroke-width="3"/><text x="${srodek}" y="${y + 8}" class="p-kolej">2</text>`
  );
}

/** Dłoń z palcem na przycisku. Przy FUNCTION jest pomarańczowa (lewa) i ma numer 1: najpierw trzymaj. */
function dlon(m: Miejsce, trzymany: boolean): string {
  const y = m.y + (m.okragly ?? 5) + 1;
  const skala = trzymany ? 1.5 : 1;
  const kolor = trzymany ? "#ea7f12" : "#2b7de0";
  // Podpis pod przyciskiem musi zostać widoczny: wtedy palec wskazuje z prawej strony.
  const miejsce = m.podpisPod ? `translate(${m.x + (m.okragly ?? 5) + 1} ${m.y}) rotate(-90)` : `translate(${m.x} ${y})`;
  return `<g transform="${miejsce} scale(${skala})" class="dlon">
    <path d="M-4 22V4a4 4 0 0 1 8 0v12l12 3q5 2 4 7l-3 12H-6l-9-13q-2-4 2-5 3-1 5 2z" fill="#fff" stroke="${kolor}" stroke-width="2.500" stroke-linejoin="round"/>
    ${trzymany ? `<text x="5" y="33" class="p-kolej" style="font-size:15px;fill:${kolor}">1</text>` : ""}
  </g>`;
}

// --- Wyświetlacz: cyfry z kresek, jak w keyboardzie ---
const KRESKI: Record<string, string> = {
  "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
  S: "afgcd", o: "gcde", n: "gce", F: "afge", r: "eg", L: "fed", P: "abfge", t: "fged", m: "ace",
};
const KSZTALTY: Record<string, string> = {
  a: "M4 2h16", b: "M22 4v16", c: "M22 24v16", d: "M4 42h16", e: "M2 24v16", f: "M2 4v16", g: "M4 22h16",
};

export function rysujWyswietlacz(tekst: string, miga = false): string {
  const pola: { znak: string; kropka: boolean }[] = [];
  for (const z of tekst) {
    if (z === ".") pola.at(-1)!.kropka = true;
    else pola.push({ znak: z, kropka: false });
  }
  const znaki = pola.map(({ znak, kropka }, i) => {
    const kreski = [...(KRESKI[znak] ?? "")].map((k) => `<path d="${KSZTALTY[k]}"/>`).join("");
    return `<g transform="translate(${14 + i * 38} 12)">${kreski}${kropka ? '<circle cx="29" cy="42" r="2.600"/>' : ""}</g>`;
  });
  return `<svg class="wyswietlacz${miga ? " miga" : ""}" viewBox="0 0 128 68" role="img" aria-label="${tekst}">
    <rect width="128" height="68" rx="8" fill="#20262c"/><g class="led">${znaki.join("")}</g></svg>`;
}
