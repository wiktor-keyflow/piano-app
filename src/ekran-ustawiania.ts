// Ustawianie keyboardu: jeden krok na ekran.
import type { Ustawienia } from "./dane.ts";
import { instrukcja, klik, podlaczCzytanie, przycisk } from "./html.ts";
import { IKONY } from "./ikony.ts";
import { nazwaW } from "./klawisze.ts";
import { zbudujKlawiature } from "./klawiatura.ts";
import { nastepnyKrok, poprzedniKrok, type Krok } from "./kroki.ts";
import { rysujPanel, rysujWyswietlacz } from "./panel.ts";

interface Ustawianie {
  kroki: Krok[];
  ustawienia: Ustawienia;
  gotowe: () => void;
  wyjdz: () => void;
}

export function pokazUstawianie(cel: HTMLElement, { kroki, ustawienia, gotowe, wyjdz }: Ustawianie) {
  let i = 0;

  const dalej = () => {
    i = nastepnyKrok(kroki, i);
    if (i >= kroki.length) gotowe();
    else rysuj();
  };
  const wroc = () => {
    const n = poprzedniKrok(kroki, i);
    if (n < 0) return wyjdz();
    i = n;
    rysuj();
  };

  function rysuj() {
    const krok = kroki[i]!;
    const pytanie = krok.typ === "sprawdz";
    cel.innerHTML = `
      <main class="ustawianie">
        <header>${instrukcja(krok.napis)}${przycisk("p-pomin", "Już mam ustawione", "<span>Już mam ustawione</span>")}</header>
        <div class="srodek">${obraz(krok)}</div>
        <footer>
          ${przycisk("p-wroc", "Wróć", `${IKONY.wroc}<span>Wróć</span>`)}
          <div class="grupa">
            ${
              pytanie
                ? przycisk("p-nie", "Nie", `${IKONY.nie}<span>Nie</span>`) + przycisk("p-dalej-krok glowny", "Tak", `${IKONY.tak}<span>Tak</span>`)
                : przycisk("p-dalej-krok glowny", "Zrobione", `${IKONY.tak}<span>Zrobione</span>`)
            }
          </div>
        </footer>
      </main>`;
    if (krok.typ === "rece") {
      const klawisze = zbudujKlawiature(cel.querySelector<HTMLElement>(".klawiatura")!, (k) => nazwaW(k, ustawienia.nazwy));
      for (const { reka, palce } of krok.dlonie)
        palce.forEach((k, palec) => {
          const el = klawisze[k - 1]!;
          el.classList.add("teraz", reka);
          el.firstElementChild!.textContent = String(palec + 1);
        });
    }
    podlaczCzytanie(cel, krok.napis, ustawienia.czytanie);
    klik(cel, ".p-pomin", gotowe);
    klik(cel, ".p-wroc", wroc);
    klik(cel, ".p-dalej-krok", dalej);
    klik(cel, ".p-nie", () => {
      if (krok.typ !== "sprawdz") return;
      i = krok.wrocDo;
      rysuj();
    });
  }
  rysuj();
  return { wstecz: wroc };
}

function obraz(krok: Krok): string {
  switch (krok.typ) {
    case "nacisnij": {
      const licznik = krok.licznik
        ? `<div class="licznik" aria-hidden="true">${Array.from({ length: krok.licznik.ile }, (_, n) => {
            const nr = n + 1;
            return `<b class="${nr === krok.licznik!.ktory ? "teraz" : nr < krok.licznik!.ktory ? "zrobiona" : ""}">${nr}</b>`;
          }).join("")}</div>`
        : "";
      // Długie przytrzymanie: pasek, który się wypełnia, i gasnące cyferki.
      const dlugo = krok.dlugo ? `<div class="trzymaj-pasek" aria-hidden="true"><i></i></div>` : "";
      return `${licznik}${rysujPanel({ przycisk: krok.przycisk })}${dlugo}${razy(krok.razy)}`;
    }
    case "trzymaj":
      return rysujPanel({ klawisz: krok.klawisz }) + razy(krok.razy);
    case "sprawdz":
      return rysujWyswietlacz(krok.wyswietlacz, krok.miga);
    case "rece":
      return `<div class="klawiatura"></div>`;
  }
}

const razy = (ile = 1) => (ile > 1 ? `<div class="razy">${ile} razy</div>` : "");
