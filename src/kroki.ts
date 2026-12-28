// Generator kroków ustawiania keyboardu. Kroków nigdy nie piszemy ręcznie.
// Fakty o przyciskach i funkcjach: docs/pss-f30.md.
import { bialychPrzed, bialyKlawisz } from "./klawisze.ts";
import type { Piosenka, Reka } from "./piosenka.ts";
import { tempoKeyboardu } from "./tempa.ts";

export type Tryb = "ucze" | "zespol";

export type Przycisk =
  | "wlacznik"
  | "funkcja"
  | "tempo"
  | "songStyle"
  | "voice"
  | "startStop"
  | "oktawaLewo"
  | "oktawaPrawo"
  | `cyfra${number}`;

export type Krok =
  | { typ: "nacisnij"; napis: string; przycisk: Przycisk; dlugo?: boolean; razy?: number }
  /** Cały numer na jednym ekranie. "czytaj": wersja dla głosu, żeby nie przeczytał 040 jako czterdzieści. */
  | { typ: "wpisz"; napis: string; czytaj: string; cyfry: number[]; najpierw?: { przycisk: Przycisk; podpis: string } }
  /** Przytrzymaj FUNCTION i naciśnij klawisz. "tylkoPoNie": krok pojawia się dopiero, gdy dziecko odpowie "Nie". */
  | { typ: "trzymaj"; napis: string; klawisz: number; razy: number; tylkoPoNie?: boolean }
  | { typ: "sprawdz"; napis: string; wyswietlacz: string; miga?: boolean; wrocDo: number }
  | { typ: "rece"; napis: string; dlonie: { reka: Reka; palce: number[] }[] };

/** Rzeczy, które keyboard pamięta po wyłączeniu, więc wyłącz-włącz ich nie przywraca. */
export interface PamiecKeyboardu {
  akordy: "smart" | "multi";
}

const WZGLEDNE = { transpozycja: 0, oktawa: 0, glosnosc: 12, tonacja: "SP0", brzmienie: 1 };
const SLOWNIE = ["zero", "jeden", "dwa", "trzy", "cztery", "pięć", "sześć", "siedem", "osiem", "dziewięć"];
const slownie = (cyfry: number[]) => cyfry.map((c) => SLOWNIE[c]).join(", ");
const WIDZISZ = "Widzisz takie cyferki?";
const TRZYMAJ = "Trzymaj ten i naciśnij ten";

export function krokiUstawiania(
  p: Piosenka,
  tryb: Tryb,
  mnoznik: number,
  rece: Reka[],
  pamiec: PamiecKeyboardu = { akordy: "smart" },
): Krok[] {
  const k = p.keyboard;
  const podklad = tryb === "zespol" ? k.podklad : undefined;
  const kroki: Krok[] = [
    { typ: "nacisnij", napis: "Przytrzymaj, aż cyferki zgasną", przycisk: "wlacznik", dlugo: true },
    { typ: "nacisnij", napis: "Teraz naciśnij i włącz", przycisk: "wlacznik" },
  ];

  const numer = (przycisk: Przycisk, liczba: number, wyswietlacz: (cyfry: string) => string) => {
    const poczatek = kroki.length;
    const cyfry = String(liczba).padStart(3, "0");
    kroki.push({ typ: "nacisnij", napis: "Teraz naciśnij to", przycisk });
    const lista = [...cyfry].map(Number);
    kroki.push({
      typ: "wpisz",
      napis: `Wpisz ${lista.join(" ")}`,
      czytaj: `Wpisz: ${slownie(lista)}`,
      cyfry: lista,
    });
    kroki.push({ typ: "sprawdz", napis: WIDZISZ, wyswietlacz: wyswietlacz(cyfry), wrocDo: poczatek });
  };
  const funkcja = (klawisz: number, razy: number, wyswietlacz?: string, resetPoNie?: number) => {
    const wrocDo = kroki.length;
    if (resetPoNie) kroki.push({ typ: "trzymaj", napis: TRZYMAJ, klawisz: resetPoNie, razy: 1, tylkoPoNie: true });
    kroki.push({ typ: "trzymaj", napis: TRZYMAJ, klawisz, razy });
    if (wyswietlacz) kroki.push({ typ: "sprawdz", napis: WIDZISZ, wyswietlacz, wrocDo });
  };

  // Kropka: "1.72" to numer podkładu, "04.0" to numer brzmienia.
  if (podklad) numer("songStyle", podklad.styl, (c) => `${c[0]}.${c.slice(1)}`);
  if (k.brzmienie !== WZGLEDNE.brzmienie) numer("voice", k.brzmienie, (c) => `${c.slice(0, 2)}.${c[2]}`);
  // Bez podkładu i metronomu tempo keyboardu niczego nie zmienia.
  if (podklad || k.metronom) {
    // Keyboard czeka na cyfry tempa tylko chwilę, więc przycisk i liczba są na jednym ekranie.
    // Nie ma też pytania o wyświetlacz: tempo zaraz znika i wraca numer podkładu.
    const cyfry = [...String(tempoKeyboardu(p, mnoznik)).padStart(3, "0")].map(Number);
    kroki.push({
      typ: "wpisz",
      napis: `Naciśnij TEMPO i szybko wpisz ${cyfry.join(" ")}`,
      czytaj: `Naciśnij tempo i szybko wpisz: ${slownie(cyfry)}`,
      cyfry,
      najpierw: { przycisk: "tempo", podpis: "TEMPO" },
    });
  }

  if (k.oktawa !== WZGLEDNE.oktawa)
    kroki.push({
      typ: "nacisnij",
      napis: "Teraz naciśnij to",
      przycisk: k.oktawa > 0 ? "oktawaPrawo" : "oktawaLewo",
      razy: Math.abs(k.oktawa),
    });
  if (k.transpozycja !== WZGLEDNE.transpozycja) funkcja(k.transpozycja > 0 ? 5 : 3, Math.abs(k.transpozycja));
  if (k.sustain) funkcja(1, 1, "Son");

  if (podklad) {
    if (podklad.akordy !== pamiec.akordy) funkcja(18, 1, podklad.akordy === "smart" ? "Smr" : "mLt");
    if (podklad.akordy === "smart" && podklad.tonacja !== WZGLEDNE.tonacja)
      funkcja(podklad.tonacja.startsWith("FL") ? 20 : 22, Number(podklad.tonacja[2]), podklad.tonacja, 21);
    const roznica = podklad.glosnosc - WZGLEDNE.glosnosc;
    if (roznica !== 0) funkcja(roznica > 0 ? 15 : 13, Math.abs(roznica));
    // Sync Start na samym końcu: od tej chwili pierwszy klawisz uruchamia podkład.
    const { wlacz, czyMiga } = krokiSyncStart(podklad.styl);
    kroki.push(wlacz, { ...czyMiga, wrocDo: kroki.length });
  } else if (k.metronom) {
    funkcja(9, 1);
  }

  const dlonie = rece.filter((r) => p[r].length > 0).map((reka) => ({ reka, palce: ulozenieDloni(p, reka) }));
  kroki.push({ typ: "rece", napis: dlonie.length > 1 ? "Połóż tak obie ręce" : "Połóż tak prawą rękę", dlonie });
  return kroki;
}

/** Ponowne przygotowanie Sync Start. START/STOP go wyłącza (sprawdzone na keyboardzie). */
export function krokiSyncStart(numerStylu: number) {
  const styl = String(numerStylu);
  return {
    wlacz: { typ: "trzymaj", napis: TRZYMAJ, klawisz: 17, razy: 1 },
    czyMiga: { typ: "sprawdz", napis: "Czy te cyferki migają?", wyswietlacz: `${styl[0]}.${styl.slice(1)}`, miga: true, wrocDo: 0 },
  } satisfies Record<string, Krok>;
}

export const krokStop = (brawo: boolean): Krok => ({
  typ: "nacisnij",
  napis: brawo ? "Brawo! Teraz ucisz zespół" : "Naciśnij to, żeby zespół ucichł",
  przycisk: "startStop",
});

/** Klawisze pod palcami 1-5 na początku piosenki: pięć sąsiednich białych klawiszy wokół pierwszej nuty. */
export function ulozenieDloni(p: Piosenka, reka: Reka): number[] {
  const pierwsza = p[reka][0]!;
  const klawisz = pierwsza.klawisze[0]!;
  const palec = pierwsza.palce[0]!;
  const kierunek = reka === "prawa" ? 1 : -1;
  const kciuk = bialychPrzed(klawisz) - kierunek * (palec - 1);
  return [0, 1, 2, 3, 4].map((i) => bialyKlawisz(kciuk + kierunek * i)).filter((x) => x !== undefined);
}

/** Następny krok do pokazania; kroki "tylko po Nie" omijamy. */
export function nastepnyKrok(kroki: Krok[], i: number): number {
  let n = i + 1;
  while (czyUkryty(kroki[n])) n++;
  return n;
}

export function poprzedniKrok(kroki: Krok[], i: number): number {
  let n = i - 1;
  while (czyUkryty(kroki[n])) n--;
  return n;
}

const czyUkryty = (k: Krok | undefined) => k?.typ === "trzymaj" && k.tylkoPoNie === true;
