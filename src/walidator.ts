// Sprawdzanie plików piosenek. Używane przez "npm run validate-songs" i testy.
import { bialychPrzed, czyCzarny } from "./klawisze.ts";
import { OBRAZKI } from "./obrazki.ts";
import { metrum, type NutaPliku, type Piosenka } from "./piosenka.ts";

export interface Wynik {
  bledy: string[];
  /** Rzeczy dozwolone, ale warte obejrzenia (np. pauzy w melodii). */
  uwagi: string[];
}

// Takty podkładów opisanych w docs/pss-f30.md. Nowy styl trzeba najpierw dopisać tam, potem tutaj.
const NA_3 = [153, 154, 170, 172, 173, 176];
const NA_2_LUB_4 = [116, 120, 121, 164, 166, 169];
const NA_6_8 = [117, 118, 165];

function metraStylu(styl: number): string[] | undefined {
  if (NA_3.includes(styl)) return ["3/4"];
  if (NA_2_LUB_4.includes(styl)) return ["2/4", "4/4"];
  if (NA_6_8.includes(styl)) return ["6/8"];
  return undefined;
}

const EPS = 1e-6;
const wielokrotnosc = (x: number, d: number) => Math.abs(x / d - Math.round(x / d)) < EPS;
const calkowita = (x: unknown, min: number, max: number): x is number =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;

export function sprawdzPiosenke(dane: unknown, nazwaPliku?: string): Wynik {
  const bledy: string[] = [];
  const uwagi: string[] = [];
  const wynik = { bledy, uwagi };
  if (typeof dane !== "object" || dane === null) {
    bledy.push("plik nie zawiera piosenki");
    return wynik;
  }
  const p = dane as Piosenka;

  // --- Budowa pliku. Przy błędach tutaj dalsze sprawdzanie nie ma sensu. ---
  if (p.wersjaFormatu !== 1) bledy.push("wersjaFormatu musi być równa 1");
  for (const pole of ["id", "tytul", "kategoria", "zrodlo"] as const)
    if (typeof p[pole] !== "string" || p[pole] === "") bledy.push(`brakuje pola "${pole}"`);
  if (typeof p.id === "string" && !/^[a-z0-9-]+$/.test(p.id)) bledy.push("id może mieć tylko małe litery bez polskich znaków, cyfry i myślniki");
  if (nazwaPliku !== undefined && nazwaPliku !== `${p.id}.json`) bledy.push(`plik powinien nazywać się ${p.id}.json`);
  if (!calkowita(p.poziom, 1, 5)) bledy.push("poziom musi być od 1 do 5");
  if (!["do-sprawdzenia", "zatwierdzona"].includes(p.status)) bledy.push(`nieznany status "${p.status}"`);
  if (!Array.isArray(p.zrodlaNut) || p.zrodlaNut.length === 0) bledy.push("brakuje źródła nut (zrodlaNut)");
  if (typeof p.tempo !== "number" || p.tempo < 11 || p.tempo > 280) bledy.push("tempo musi być od 11 do 280");
  let takt = 0;
  try {
    takt = metrum(p.metrum).takt;
  } catch {
    bledy.push(`nieznane metrum "${p.metrum}"`);
  }
  if (typeof p.przedtakt !== "number" || p.przedtakt < 0 || (takt > 0 && p.przedtakt >= takt))
    bledy.push("przedtakt musi być krótszy niż takt");
  for (const reka of ["prawa", "lewa"] as const) {
    if (!Array.isArray(p[reka])) {
      bledy.push(`brakuje listy nut "${reka}"`);
      continue;
    }
    p[reka].forEach((n, i) => {
      const gdzie = `${reka} ręka, nuta ${i + 1}`;
      if (!(typeof n.start === "number" && n.start >= 0)) bledy.push(`${gdzie}: zły start`);
      if (!(typeof n.czas === "number" && n.czas > 0)) bledy.push(`${gdzie}: zły czas`);
      if (!Array.isArray(n.klawisze) || n.klawisze.length === 0 || !n.klawisze.every((k) => calkowita(k, 1, 37)))
        bledy.push(`${gdzie}: klawisze muszą być od 1 do 37`);
      if (!Array.isArray(n.palce) || n.palce.length !== n.klawisze?.length || !n.palce.every((k) => calkowita(k, 1, 5)))
        bledy.push(`${gdzie}: każdy klawisz musi mieć palec od 1 do 5`);
    });
  }
  const kb = p.keyboard;
  if (typeof kb !== "object" || kb === null) bledy.push('brakuje pola "keyboard"');
  if (bledy.length === 0 && p.prawa.length === 0) bledy.push("prawa ręka nie ma żadnej nuty");
  if (bledy.length > 0) return wynik;

  // --- Ustawienia keyboardu ---
  if (!calkowita(kb.brzmienie, 0, 120)) bledy.push("brzmienie musi być od 0 do 120");
  if (!calkowita(kb.oktawa, -1, 1)) bledy.push("oktawa musi być od -1 do 1");
  if (!calkowita(kb.transpozycja, -12, 12)) bledy.push("transpozycja musi być od -12 do 12");
  if (typeof kb.sustain !== "boolean") bledy.push("sustain musi być true albo false");
  if (kb.metronom !== undefined && typeof kb.metronom !== "boolean") bledy.push("metronom musi być true albo false");
  if (p.obrazek !== undefined && !OBRAZKI.includes(p.obrazek)) bledy.push(`nieznany obrazek "${p.obrazek}"; są: ${OBRAZKI.join(", ")}`);
  if (kb.podklad) sprawdzPodklad(p, bledy);

  // --- Rytm ---
  for (const reka of ["prawa", "lewa"] as const) {
    let koniec = 0;
    p[reka].forEach((n, i) => {
      const gdzie = `${reka} ręka, nuta ${i + 1}`;
      if (n.start < koniec - EPS) bledy.push(`${gdzie}: nakłada się na poprzednią`);
      else if (n.start > koniec + EPS) uwagi.push(`${gdzie}: przed nią jest pauza (${n.start - koniec})`);
      koniec = Math.max(koniec, n.start + n.czas);
    });
  }
  const dlugosc = Math.max(...[...p.prawa, ...p.lewa].map((n) => n.start + n.czas));
  // Ostatni takt może być skrócony o przedtakt - tak zapisuje się nuty.
  if (!wielokrotnosc(dlugosc - p.przedtakt, takt) && !wielokrotnosc(dlugosc, takt))
    bledy.push(`niepełny ostatni takt: piosenka trwa ${dlugosc} ćwierćnut, takt ma ${takt}`);

  sprawdzPoziom(p, takt, bledy);
  return wynik;
}

function sprawdzPodklad(p: Piosenka, bledy: string[]) {
  const pod = p.keyboard.podklad!;
  if (!calkowita(pod.styl, 101, 214)) {
    bledy.push("styl podkładu musi być od 101 do 214");
  } else {
    const metra = metraStylu(pod.styl);
    if (!metra) bledy.push(`takt podkładu ${pod.styl} nie jest znany: dopisz go do docs/pss-f30.md i walidatora`);
    else if (!metra.includes(p.metrum)) bledy.push(`podkład ${pod.styl} nie pasuje do metrum ${p.metrum}`);
  }
  if (!/^(SP[0-7]|FL[1-7])$/.test(pod.tonacja)) bledy.push(`nieznana tonacja "${pod.tonacja}"`);
  if (!calkowita(pod.glosnosc, 0, 15)) bledy.push("głośność podkładu musi być od 0 do 15");
  if (pod.akordy !== "smart" && pod.akordy !== "multi") {
    bledy.push(`nieznany rodzaj akordów "${pod.akordy}"`);
    return;
  }
  const smart = pod.akordy === "smart";
  const granica = smart ? 12 : 19;
  if (!smart && p.poziom < 4) bledy.push('akordy "multi" są dozwolone tylko na poziomach 4-5');
  if (p.lewa.length === 0) bledy.push("podkład wymaga nut lewej ręki");
  // Podkład rusza (Sync Start) z pierwszym klawiszem lewej ręki i zawsze od początku taktu.
  else if (Math.abs(p.lewa[0]!.start - p.przedtakt) > EPS) bledy.push("przy podkładzie lewa ręka musi zacząć na początku pierwszego pełnego taktu");
  if (smart && p.lewa.some((n) => n.klawisze.length > 1)) bledy.push('przy "smart" lewa ręka gra pojedyncze klawisze');
  if (p.lewa.some((n) => n.klawisze.some((k) => k > granica)))
    bledy.push(`przy "${pod.akordy}" lewa ręka gra na klawiszach 1-${granica}`);
  if (p.prawa.some((n) => n.klawisze.some((k) => k <= granica)))
    bledy.push(`przy "${pod.akordy}" melodia gra na klawiszach ${granica + 1}-37`);
}

function sprawdzPoziom(p: Piosenka, takt: number, bledy: string[]) {
  const klawisze = p.prawa.flatMap((n) => n.klawisze);
  const najnizszy = Math.min(...klawisze);
  const najwyzszy = Math.max(...klawisze);
  const zle = (co: string) => bledy.push(`poziom ${p.poziom}: ${co}`);

  if (p.poziom <= 3 && p.prawa.some((n) => n.klawisze.length > 1)) zle("melodia ma mieć pojedyncze dźwięki");
  // Na poziomach 1-2 lewa ręka może istnieć tylko jako akordy do podkładu.
  if (p.poziom <= 2 && p.lewa.length > 0 && !p.keyboard.podklad) zle("tylko prawa ręka");
  if (p.poziom === 1) {
    if (klawisze.some(czyCzarny)) zle("tylko białe klawisze");
    if (bialychPrzed(najwyzszy) - bialychPrzed(najnizszy) > 4) zle("najwyżej 5 sąsiednich białych klawiszy");
    if (dlonSiePrzesuwa(p.prawa)) zle("dłoń się nie przesuwa, więc klawisz ma zawsze ten sam palec");
    if (p.prawa.filter((n) => n.czas === 1).length * 2 < p.prawa.length) zle("głównie ćwierćnuty");
  }
  if (p.poziom === 2) {
    if (najwyzszy - najnizszy > 12) zle("melodia najwyżej w zakresie oktawy");
    if (new Set(klawisze.filter(czyCzarny)).size > 1) zle("najwyżej jeden czarny klawisz");
  }
  if (p.poziom === 3) {
    const takty = p.lewa.map((n) => Math.floor((n.start - p.przedtakt + EPS) / takt));
    if (new Set(takty).size !== takty.length || p.lewa.some((n) => n.klawisze.length > 1))
      zle("lewa ręka gra jeden klawisz na takt");
  }
  if (p.poziom >= 3 && p.lewa.length === 0) zle("potrzebna jest lewa ręka");
}

function dlonSiePrzesuwa(nuty: NutaPliku[]): boolean {
  const palce = new Map<number, number>();
  return nuty.some((n) =>
    n.klawisze.some((k, i) => {
      const stary = palce.get(k);
      palce.set(k, n.palce[i]!);
      return stary !== undefined && stary !== n.palce[i];
    }),
  );
}
