// Klawisze PSS-F30: numery 1-37 od lewej, razem z czarnymi (docs/pss-f30.md).

export const LICZBA_KLAWISZY = 37;
export const LICZBA_BIALYCH = 22;

const NAZWY = ["C", "", "D", "", "E", "F", "", "G", "", "A", "", "H"] as const;

/** Nazwa białego klawisza; czarne mają pustą nazwę. */
export const nazwa = (klawisz: number): string => NAZWY[(klawisz - 1) % 12] ?? "";

export const czyCzarny = (klawisz: number) => nazwa(klawisz) === "";

export const midi = (klawisz: number) => klawisz + 47;

export const czestotliwosc = (klawisz: number) => 440 * 2 ** ((midi(klawisz) - 69) / 12);

/** Ile białych klawiszy leży na lewo od danego klawisza. */
export function bialychPrzed(klawisz: number): number {
  let ile = 0;
  for (let k = 1; k < klawisz; k++) if (!czyCzarny(k)) ile++;
  return ile;
}

const SZER_BIALEGO = 100 / LICZBA_BIALYCH;
const SZER_CZARNEGO = SZER_BIALEGO * 0.62;

/** Położenie i szerokość klawisza w procentach szerokości klawiatury. */
export function polozenie(klawisz: number): { lewo: number; szerokosc: number } {
  const granica = bialychPrzed(klawisz) * SZER_BIALEGO;
  return czyCzarny(klawisz)
    ? { lewo: granica - SZER_CZARNEGO / 2, szerokosc: SZER_CZARNEGO }
    : { lewo: granica, szerokosc: SZER_BIALEGO };
}
