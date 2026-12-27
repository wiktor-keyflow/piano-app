// Format pliku piosenki (songs/<id>.json). Czas w ćwierćnutach.

export interface NutaPliku {
  start: number;
  czas: number;
  klawisze: number[];
  palce: number[];
}

export interface Podklad {
  styl: number;
  akordy: "smart" | "multi";
  tonacja: string;
  glosnosc: number;
}

export interface Piosenka {
  wersjaFormatu: 1;
  id: string;
  tytul: string;
  poziom: 1 | 2 | 3 | 4 | 5;
  kategoria: string;
  /** Nazwa rysunku z src/obrazki.ts; bez niej kafelek pokazuje nutę. */
  obrazek?: string;
  grupa?: string;
  zrodlo: string;
  zrodlaNut: string[];
  status: "do-sprawdzenia" | "zatwierdzona";
  metrum: string;
  tempo: number;
  przedtakt: number;
  keyboard: {
    brzmienie: number;
    oktawa: number;
    transpozycja: number;
    sustain: boolean;
    metronom?: boolean;
    podklad?: Podklad;
  };
  prawa: NutaPliku[];
  lewa: NutaPliku[];
}

export const POZIOMY = ["Bardzo łatwe", "Łatwe", "Średnie", "Trudne", "Bardzo trudne"] as const;

export type Reka = "prawa" | "lewa";

export function metrum(zapis: string): { licznik: number; mianownik: number; takt: number } {
  const m = /^(\d+)\/(2|4|8)$/.exec(zapis);
  const licznik = Number(m?.[1]);
  const mianownik = Number(m?.[2]);
  if (!m || licznik < 1) throw new Error(`Nieznane metrum: ${zapis}`);
  return { licznik, mianownik, takt: (licznik * 4) / mianownik };
}

/** Które ręce pokazać w trybie "Uczę się": na poziomach 1-2 tylko prawa. */
export const receDoNauki = (p: Piosenka): Reka[] => (p.poziom <= 2 ? ["prawa"] : ["prawa", "lewa"]);
