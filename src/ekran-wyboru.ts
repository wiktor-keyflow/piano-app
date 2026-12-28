// Wybór piosenki i trybu.
import type { Ustawienia } from "./dane.ts";
import { esc, instrukcja, klik, podlaczCzytanie, przycisk } from "./html.ts";
import { IKONY } from "./ikony.ts";
import { obrazek } from "./obrazki.ts";
import { POZIOMY, type Piosenka } from "./piosenka.ts";
import { TEMPA } from "./tempa.ts";

export const gwiazdki = (poziom: number) =>
  `<span class="gwiazdki" aria-label="Poziom ${poziom} z 5">${"★".repeat(poziom)}<i>${"★".repeat(5 - poziom)}</i></span>`;

const PRZYTRZYMANIE_RODZICA_MS = 3000;
/** Ostatnio oglądana półka; na start kolędy, bo trwa okres świąteczny. */
let wybranaPolka: "koledy" | "inne" = "koledy";

interface Wybor {
  piosenki: Piosenka[];
  zagrane: string[];
  ustawienia: Ustawienia;
  wybrano: (p: Piosenka) => void;
  rodzic: () => void;
}

export function pokazWyborPiosenki(cel: HTMLElement, w: Wybor) {
  const koledy = w.piosenki.filter((p) => p.kategoria === "koledy");
  const inne = w.piosenki.filter((p) => p.kategoria !== "koledy");

  const rysuj = () => {
    // Pusta półka nie zmienia wyboru: gdy rodzic zatwierdzi kolędy, znów będą pierwsze.
    const polka = koledy.length === 0 ? "inne" : inne.length === 0 ? "koledy" : wybranaPolka;
    const lista = polka === "koledy" ? koledy : inne;
    const zakladka = (id: typeof polka, nazwa: string, obraz: string) =>
      `<button type="button" class="zakladka" data-polka="${id}" aria-pressed="${polka === id}">${obrazek(obraz)}<span>${nazwa}</span></button>`;
    cel.innerHTML = `
      <main class="wybor">
        <header>
          <div class="grupa">
            ${koledy.length ? zakladka("koledy", "Kolędy", "gwiazda") : ""}
            ${inne.length ? zakladka("inne", "Piosenki", "nuta") : ""}
          </div>
          ${przycisk("p-rodzic", "Dla rodzica: przytrzymaj 3 sekundy", `${IKONY.rodzic}<span>Rodzic</span>`)}
        </header>
        <div class="polki">
          ${lista.length === 0 ? `<div class="pusto">${IKONY.rodzic}${instrukcja(PUSTO)}</div>` : ""}
          ${POZIOMY.map((nazwa, i) => {
            const naPoziomie = lista.filter((p) => p.poziom === i + 1);
            if (naPoziomie.length === 0) return "";
            return `<section><h2>${gwiazdki(i + 1)} ${nazwa}</h2><div class="kafelki">
              ${naPoziomie.map((p) => kafelek(p, w.zagrane.includes(p.id))).join("")}</div></section>`;
          }).join("")}
        </div>
      </main>`;
    cel.querySelectorAll<HTMLElement>(".zakladka").forEach((z) =>
      z.addEventListener("click", () => {
        wybranaPolka = z.dataset.polka as typeof wybranaPolka;
        rysuj();
      }),
    );
    cel.querySelectorAll<HTMLElement>(".kafelek").forEach((k) =>
      k.addEventListener("click", () => w.wybrano(w.piosenki.find((p) => p.id === k.dataset.id)!)),
    );
    podlaczCzytanie(cel, PUSTO, false);
    przytrzymaj(cel.querySelector<HTMLElement>(".p-rodzic")!, PRZYTRZYMANIE_RODZICA_MS, w.rodzic);
  };
  rysuj();
}

const PUSTO = "Poproś rodzica o piosenki";

const kafelek = (p: Piosenka, zagrana: boolean) =>
  `<button type="button" class="kafelek" data-id="${esc(p.id)}">
    ${obrazek(p.obrazek)}<span>${esc(p.tytul)}</span>
    ${zagrana ? `<b class="zagrana" aria-label="Zagrana do końca">${IKONY.tak}</b>` : ""}
  </button>`;

function przytrzymaj(p: HTMLElement, ms: number, akcja: () => void) {
  let zegar = 0;
  p.style.setProperty("--ms", `${ms}ms`);
  p.addEventListener("pointerdown", () => {
    p.classList.add("trzymany");
    window.clearTimeout(zegar);
    zegar = window.setTimeout(akcja, ms);
  });
  for (const z of ["pointerup", "pointercancel", "pointerleave"])
    p.addEventListener(z, () => {
      p.classList.remove("trzymany");
      window.clearTimeout(zegar);
    });
}

interface WyborTrybu {
  piosenka: Piosenka;
  ustawienia: Ustawienia;
  ucze: () => void;
  zespol: () => void;
  posluchaj: () => void;
  wroc: () => void;
}

export function pokazWyborTrybu(cel: HTMLElement, w: WyborTrybu) {
  const tekst = "Co robimy?";
  cel.innerHTML = `
    <main class="tryb">
      <header>${przycisk("p-wroc", "Wróć", IKONY.wroc)}<h1>${esc(w.piosenka.tytul)}</h1>${gwiazdki(w.piosenka.poziom)}</header>
      <div class="srodek">
        ${instrukcja(tekst)}
        <div class="grupa">
          <button type="button" class="duzy p-ucze">${IKONY.klawiatura}<span>Uczę się</span></button>
          ${w.piosenka.keyboard.podklad ? `<button type="button" class="duzy p-zespol">${IKONY.zespol}<span>Gram z zespołem</span></button>` : ""}
          <button type="button" class="duzy p-posluchaj">${IKONY.dzwiekWl}<span>Posłuchaj</span></button>
        </div>
      </div>
    </main>`;
  podlaczCzytanie(cel, `${w.piosenka.tytul}. ${tekst}`, w.ustawienia.czytanie);
  klik(cel, ".p-wroc", w.wroc);
  klik(cel, ".p-ucze", w.ucze);
  klik(cel, ".p-zespol", w.zespol);
  klik(cel, ".p-posluchaj", w.posluchaj);
}

interface WyborTempa {
  piosenka: Piosenka;
  ustawienia: Ustawienia;
  wybrano: (mnoznik: number) => void;
  wroc: () => void;
}

/** Z zespołem tempo trzeba wybrać przed ustawianiem, bo wpisuje się je też w keyboardzie. */
export function pokazWyborTempa(cel: HTMLElement, w: WyborTempa) {
  const tekst = "Jak szybko gramy?";
  cel.innerHTML = `
    <main class="tryb">
      <header>${przycisk("p-wroc", "Wróć", IKONY.wroc)}<h1>${esc(w.piosenka.tytul)}</h1></header>
      <div class="srodek">
        ${instrukcja(tekst)}
        <div class="grupa">
          ${TEMPA.map((t) => przycisk("duzy p-wybierz-tempo", t.opis, `<i>${t.obrazek}</i><span>${t.nazwa}</span>`)).join("")}
        </div>
      </div>
    </main>`;
  podlaczCzytanie(cel, tekst, w.ustawienia.czytanie);
  klik(cel, ".p-wroc", w.wroc);
  cel.querySelectorAll(".p-wybierz-tempo").forEach((b, i) => b.addEventListener("click", () => w.wybrano(TEMPA[i]!.mnoznik)));
}
