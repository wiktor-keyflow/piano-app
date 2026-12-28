// Silnik odtwarzania. Nie zna ekranu ani dźwięku; czas dostaje z zewnątrz
// (w aplikacji jest to zegar AudioContext), dzięki czemu da się go testować.
import { metrum, type Piosenka, type Reka } from "./piosenka.ts";

export interface Nuta {
  klawisz: number;
  palec: number;
  reka: Reka;
  start: number;
  czas: number;
}

/** Wszystko, co zaczyna się w tej samej chwili (jedno "naciśnij teraz"). */
export interface Zdarzenie {
  start: number;
  koniec: number;
  nuty: Nuta[];
}

export type Stan = "pauza" | "odliczanie" | "gra" | "koniec";

const EPS = 1e-6;

export class Silnik {
  readonly zdarzenia: Zdarzenie[] = [];
  readonly dlugosc: number;
  /** Rośnie przy każdym skoku, pauzie i starcie: zaplanowane dźwięki są wtedy nieaktualne. */
  wersja = 0;

  private readonly zegar: () => number;
  private readonly bpm: number;
  private readonly granice: number[] = [];
  private readonly ileOdliczyc: number;
  private readonly jednostka: number;
  private _stan: Stan = "pauza";
  private _mnoznik = 1;
  private _czekaj = false;
  /** W trybie "Czekaj na mnie": co ile sekund samo "Dalej"; 0 = tylko przyciskiem. */
  private _samoCo = 0;
  private samoOd = 0;
  /** Miejsce w piosence; w stanie "gra" jest to miejsce w chwili kotwicaCzas. */
  private kotwicaPoz = 0;
  /** W stanie "odliczanie" jest to chwila, w której ruszy piosenka. */
  private kotwicaCzas = 0;

  constructor(piosenka: Piosenka, rece: Reka[], zegar: () => number) {
    this.zegar = zegar;
    this.bpm = piosenka.tempo;
    const m = metrum(piosenka.metrum);
    this.jednostka = 4 / m.mianownik;
    // Na 2/4 liczymy dwa takty, bo samo "1, 2" to za krótko, żeby się przygotować.
    this.ileOdliczyc = m.licznik === 2 ? 4 : m.licznik;

    const nuty: Nuta[] = rece.flatMap((reka) =>
      piosenka[reka].flatMap((n) =>
        n.klawisze.map((klawisz, i) => ({
          klawisz,
          palec: n.palce[i] ?? 0,
          reka,
          start: n.start,
          czas: n.czas,
        })),
      ),
    );
    nuty.sort((a, b) => a.start - b.start || a.klawisz - b.klawisz);
    for (const n of nuty) {
      const ostatnie = this.zdarzenia.at(-1);
      if (ostatnie && Math.abs(ostatnie.start - n.start) < EPS) {
        ostatnie.nuty.push(n);
        ostatnie.koniec = Math.max(ostatnie.koniec, n.start + n.czas);
      } else {
        this.zdarzenia.push({ start: n.start, koniec: n.start + n.czas, nuty: [n] });
      }
    }
    this.dlugosc = Math.max(0, ...this.zdarzenia.map((z) => z.koniec));

    if (piosenka.przedtakt > 0) this.granice.push(0);
    for (let b = piosenka.przedtakt; b < this.dlugosc - EPS; b += m.takt) this.granice.push(b);
  }

  get stan(): Stan {
    this.odswiez();
    return this._stan;
  }
  get mnoznik() {
    return this._mnoznik;
  }
  get czekaj() {
    return this._czekaj;
  }

  get samoCo() {
    return this._samoCo;
  }

  /** Jaka część czasu do samego "Dalej" już minęła (0-1). */
  get postepSamo(): number {
    if (this._samoCo === 0 || this.stan === "koniec") return 0;
    return Math.min(1, (this.zegar() - this.samoOd) / this._samoCo + EPS);
  }

  get pozycja(): number {
    return this.stan === "gra" ? this.obliczPozycje() : this.kotwicaPoz;
  }

  /** Która liczba odliczania ma być teraz widoczna (1, 2, 3...), albo 0. */
  get odliczanie(): number {
    if (this.stan !== "odliczanie") return 0;
    const zostalo = Math.ceil((this.kotwicaCzas - this.zegar()) / this.sekundNaLiczbe() - EPS);
    return Math.min(this.ileOdliczyc, Math.max(1, this.ileOdliczyc - zostalo + 1));
  }

  /** Chwile (wg zegara), w których wypadają kolejne liczby odliczania. */
  get chwileOdliczania(): number[] {
    if (this.stan !== "odliczanie") return [];
    return Array.from(
      { length: this.ileOdliczyc },
      (_, i) => this.kotwicaCzas - (this.ileOdliczyc - i) * this.sekundNaLiczbe(),
    );
  }

  /** Numer ostatniego rozpoczętego zdarzenia; -1 przed pierwszym. */
  get indeks(): number {
    const p = this.pozycja + EPS;
    return this.zdarzenia.findLastIndex((z) => z.start <= p);
  }

  /** Nuty, które trzeba teraz trzymać. */
  get aktywne(): Nuta[] {
    if (this.stan === "koniec") return [];
    const p = this.pozycja + EPS;
    return this.zdarzenia.flatMap((z) => z.nuty.filter((n) => n.start <= p && n.start + n.czas > p));
  }

  get nastepne(): Nuta[] {
    return this.stan === "koniec" ? [] : (this.zdarzenia[this.indeks + 1]?.nuty ?? []);
  }

  /** Chwila (wg zegara), w której wypada dane miejsce. Ma sens tylko, gdy piosenka gra lub odlicza. */
  chwilaDla(miejsce: number): number {
    return this.kotwicaCzas + this.sekundy(miejsce - this.kotwicaPoz);
  }

  sekundy(cwiercnuty: number): number {
    return cwiercnuty / this.cwiercNaSekunde();
  }

  cwiercnuty(sekundy: number): number {
    return sekundy * this.cwiercNaSekunde();
  }

  graj() {
    const stan = this.stan;
    if (this._czekaj || this.zdarzenia.length === 0 || stan === "gra" || stan === "odliczanie") return;
    // Ruszamy od początku nuty, a nie z jej środka: dziecko i tak naciska klawisz od nowa.
    this.kotwicaPoz = stan === "koniec" ? 0 : this.poczatekNuty();
    this.zacznijOdliczanie();
  }

  pauza() {
    const stan = this.stan;
    if (stan !== "gra" && stan !== "odliczanie") return;
    this.kotwicaPoz = this.pozycja;
    this._stan = "pauza";
    this.wersja++;
  }

  /** Tryb "Czekaj na mnie": dziecko zagrało nutę, pokaż następną. */
  dalej() {
    if (!this._czekaj || this.stan === "koniec") return;
    const nastepne = this.zdarzenia[this.indeks + 1];
    if (nastepne) this.skocz(nastepne.start);
    else this.zakoncz();
  }

  /** Czas liczy się od nowa przy każdej zmianie nuty, także ręcznej. */
  ustawSamo(sekundy: number) {
    this._samoCo = this._czekaj ? sekundy : 0;
    this.samoOd = this.zegar();
  }

  ustawCzekaj(wlacz: boolean) {
    this.pauza();
    this._samoCo = 0;
    this._czekaj = wlacz;
    if (this._stan !== "koniec") this.kotwicaPoz = this.poczatekNuty();
    this.wersja++;
  }

  ustawTempo(mnoznik: number) {
    const stan = this.stan;
    const miejsce = this.pozycja;
    this._mnoznik = mnoznik;
    if (stan === "gra") {
      this.kotwicaPoz = miejsce;
      this.kotwicaCzas = this.zegar();
      this.wersja++;
    } else if (stan === "odliczanie") {
      this.zacznijOdliczanie();
    }
  }

  /** Drobne przesunięcie względem podkładu. Dodatnie: aplikacja się spóźniała, więc skacze do przodu. */
  przesun(sekundy: number) {
    if (this.stan !== "gra") return;
    this.kotwicaCzas = Math.min(this.zegar(), this.kotwicaCzas - sekundy);
    this.wersja++;
  }

  /** Podkład rusza od początku taktu, razem z lewą ręką: cofamy się do najbliższego takiego miejsca. */
  doStartuZespolu() {
    const p = this.stan === "koniec" ? 0 : this.pozycja;
    const zLewa = (b: number) => this.zdarzenia.some((z) => Math.abs(z.start - b) < EPS && z.nuty.some((n) => n.reka === "lewa"));
    this.skocz(this.granice.findLast((b) => b <= p + EPS && (b === 0 || zLewa(b))) ?? 0);
  }

  odPoczatku() {
    this.skocz(0);
  }

  nutaWTyl() {
    if (this.stan === "koniec") return this.skocz(this.zdarzenia.at(-1)?.start ?? 0);
    const i = this.indeks;
    const biezace = this.zdarzenia[i];
    const poNucie = biezace !== undefined && this.pozycja >= biezace.koniec - EPS;
    this.skocz(this.zdarzenia[Math.max(0, poNucie ? i : i - 1)]?.start ?? 0);
  }

  nutaWPrzod() {
    const nastepne = this.stan === "koniec" ? undefined : this.zdarzenia[this.indeks + 1];
    if (nastepne) this.skocz(nastepne.start);
  }

  taktWTyl() {
    const p = this.pozycja;
    this.skocz(this.granice.findLast((b) => b < p - EPS) ?? 0);
  }

  taktWPrzod() {
    const p = this.pozycja;
    const cel = this.granice.find((b) => b > p + EPS);
    if (cel !== undefined) this.skocz(cel);
  }

  /** Dotknięcie paska postępu (0-1): początek nuty leżącej w tym miejscu. */
  przejdzDo(ulamek: number) {
    const cel = Math.min(1, Math.max(0, ulamek)) * this.dlugosc;
    const z = this.zdarzenia.findLast((x) => x.start <= cel + EPS) ?? this.zdarzenia[0];
    this.skocz(z?.start ?? 0);
  }

  /** Zmienia miejsce. Gdy piosenka gra, gra dalej; odliczanie zaczyna się od nowa. */
  private skocz(miejsce: number) {
    const stan = this.stan;
    this.kotwicaPoz = miejsce;
    this.kotwicaCzas = this.zegar();
    this.samoOd = this.zegar();
    this.wersja++;
    if (stan === "odliczanie") this.zacznijOdliczanie();
    else if (stan === "koniec") this._stan = "pauza";
  }

  private poczatekNuty(): number {
    const z = this.zdarzenia[this.indeks];
    return z && this.kotwicaPoz < z.koniec - EPS ? z.start : this.kotwicaPoz;
  }

  private zacznijOdliczanie() {
    this._stan = "odliczanie";
    this.kotwicaCzas = this.zegar() + this.ileOdliczyc * this.sekundNaLiczbe();
    this.wersja++;
  }

  private zakoncz() {
    this._stan = "koniec";
    this.kotwicaPoz = this.dlugosc;
    this.wersja++;
  }

  private odswiez() {
    // Kotwica jest już ustawiona na chwilę startu, więc przejście nie gubi czasu.
    if (this._stan === "odliczanie" && this.zegar() >= this.kotwicaCzas) this._stan = "gra";
    if (this._stan === "gra" && this.obliczPozycje() >= this.dlugosc - EPS) this.zakoncz();
  }

  private obliczPozycje() {
    return this.kotwicaPoz + (this.zegar() - this.kotwicaCzas) * this.cwiercNaSekunde();
  }

  private cwiercNaSekunde() {
    return (this.bpm * this._mnoznik) / 60;
  }

  private sekundNaLiczbe() {
    return this.jednostka / this.cwiercNaSekunde();
  }
}

/** Czy po tej nucie od razu jest ten sam klawisz? */
export const czyPowtorka = (nuta: Nuta, nastepne: Nuta[]): boolean =>
  nastepne.some((n) => n.klawisz === nuta.klawisz && Math.abs(n.start - nuta.start - nuta.czas) < EPS);

/**
 * Kiedy zgasić klawisz. Zwykle na końcu nuty, ale przed powtórką tego samego klawisza wcześniej,
 * żeby było widać: puść i naciśnij jeszcze raz. "przerwa" to czas zgaszenia w ćwierćnutach.
 */
export function kiedyZgasic(nuta: Nuta, nastepne: Nuta[], przerwa: number): number {
  const koniec = nuta.start + nuta.czas;
  return czyPowtorka(nuta, nastepne) ? koniec - Math.min(przerwa, nuta.czas * 0.45) : koniec;
}
