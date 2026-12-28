// Ustawienia, postęp i zatwierdzenia. Wszystko zostaje tylko na tym tablecie (localStorage).
import type { SystemNazw } from "./klawisze.ts";
import type { Piosenka } from "./piosenka.ts";

export interface Ustawienia {
  nazwy: SystemNazw;
  czytanie: boolean;
  dzwiek: boolean;
  tempo: number;
}

export interface Ocena {
  status: Piosenka["status"];
  uwaga: string;
  /** Odcisk nut w chwili oceny: gdy nuty się zmienią, trzeba zatwierdzić od nowa. */
  odcisk: string;
}

export interface Dane {
  ustawienia: Ustawienia;
  zagrane: string[];
  oceny: Record<string, Ocena>;
  wlasne: Piosenka[];
  /** Keyboard pamięta rodzaj akordów po wyłączeniu, więc aplikacja też musi. Fabrycznie: smart. */
  akordy: "smart" | "multi";
}

const KLUCZ = "piano-dane";

export const DOMYSLNE: Dane = {
  ustawienia: { nazwy: "litery", czytanie: true, dzwiek: false, tempo: 0.5 },
  zagrane: [],
  oceny: {},
  wlasne: [],
  akordy: "smart",
};

export function wczytaj(magazyn: Pick<Storage, "getItem"> = localStorage): Dane {
  try {
    const d = JSON.parse(magazyn.getItem(KLUCZ) ?? "{}") as Partial<Dane>;
    return { ...structuredClone(DOMYSLNE), ...d, ustawienia: { ...DOMYSLNE.ustawienia, ...d.ustawienia } };
  } catch {
    return structuredClone(DOMYSLNE);
  }
}

export function zapisz(dane: Dane, magazyn: Pick<Storage, "setItem"> = localStorage) {
  magazyn.setItem(KLUCZ, JSON.stringify(dane));
}

export function odcisk(p: Piosenka): string {
  let h = 0;
  for (const z of JSON.stringify([p.prawa, p.lewa, p.metrum, p.tempo])) h = (Math.imul(h, 31) + z.charCodeAt(0)) | 0;
  return (h >>> 0).toString(36);
}

/** Decyzja rodzica na tablecie jest ważniejsza niż status w pliku, o ile nuty się nie zmieniły. */
export function status(p: Piosenka, dane: Dane): Piosenka["status"] {
  const o = dane.oceny[p.id];
  return o && o.odcisk === odcisk(p) ? o.status : p.status;
}

export function ocen(p: Piosenka, dane: Dane, zmiana: Partial<Pick<Ocena, "status" | "uwaga">>) {
  dane.oceny[p.id] = {
    status: zmiana.status ?? status(p, dane),
    uwaga: zmiana.uwaga ?? dane.oceny[p.id]?.uwaga ?? "",
    odcisk: odcisk(p),
  };
}

export const eksport = (piosenki: Piosenka[], dane: Dane) =>
  JSON.stringify(
    {
      wersjaEksportu: 1,
      zatwierdzenia: piosenki.map((p) => ({ id: p.id, status: status(p, dane), uwaga: dane.oceny[p.id]?.uwaga ?? "" })),
      piosenki,
    },
    null,
    2,
  );
