// Ustawianie keyboardu: jeden krok na ekran.
import type { Ustawienia } from "./dane.ts";
import { instrukcja, klik, podlaczCzytanie, przycisk } from "./html.ts";
import { IKONY } from "./ikony.ts";
import { nazwaW } from "./klawisze.ts";
import { zbudujKlawiature } from "./klawiatura.ts";
import { zamilknij } from "./mowa.ts";
import { nastepnyKrok, poprzedniKrok, type Krok } from "./kroki.ts";
import { rysujPanel, rysujWyswietlacz } from "./panel.ts";

interface Ustawianie {
  kroki: Krok[];
  ustawienia: Ustawienia;
  /** "pominiete": dziecko wybrało "Już mam ustawione". */
  gotowe: (pominiete: boolean) => void;
  /** Dziecko potwierdziło, że widzi dany napis na wyświetlaczu. */
  potwierdzono?: (wyswietlacz: string) => void;
  wyjdz: () => void;
}

export function pokazUstawianie(cel: HTMLElement, { kroki, ustawienia, gotowe, potwierdzono, wyjdz }: Ustawianie) {
  let i = 0;

  const dalej = () => {
    const krok = kroki[i]!;
    if (krok.typ === "sprawdz") potwierdzono?.(krok.wyswietlacz);
    i = nastepnyKrok(kroki, i);
    if (i >= kroki.length) gotowe(false);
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
    podlaczCzytanie(cel, krok.typ === "wpisz" ? krok.czytaj : krok.napis, ustawienia.czytanie);
    klik(cel, ".p-pomin", () => gotowe(true));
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

/** Pojedynczy krok pokazany nad ekranem grania. Zwraca funkcję, która go zamyka. */
export function pokazKrok(cel: HTMLElement, krok: Krok, czytaj: boolean, tak: () => void, nie?: () => void): () => void {
  const okno = document.createElement("div");
  okno.className = "okno-kroku";
  okno.innerHTML = `<div class="ustawianie">
      <header>${instrukcja(krok.napis)}</header>
      <div class="srodek">${obraz(krok)}</div>
      <footer><span></span><div class="grupa">
        ${nie ? przycisk("p-nie", "Nie", `${IKONY.nie}<span>Nie</span>`) : ""}
        ${przycisk("p-tak glowny", nie ? "Tak" : "Zrobione", `${IKONY.tak}<span>${nie ? "Tak" : "Zrobione"}</span>`)}
      </div></footer>
    </div>`;
  cel.append(okno);
  podlaczCzytanie(okno, krok.napis, czytaj);
  const zamknij = () => {
    zamilknij();
    okno.remove();
  };
  klik(okno, ".p-tak", () => (zamknij(), tak()));
  klik(okno, ".p-nie", () => (zamknij(), nie?.()));
  return zamknij;
}

function obraz(krok: Krok): string {
  switch (krok.typ) {
    case "nacisnij": {
      // Długie przytrzymanie: pasek, który się wypełnia, i gasnące cyferki.
      const dlugo = krok.dlugo ? `<div class="trzymaj-pasek" aria-hidden="true"><i></i></div>` : "";
      return `${rysujPanel({ przycisk: krok.przycisk })}${dlugo}${razy(krok.razy)}`;
    }
    case "wpisz":
      return `<div class="numer" aria-hidden="true">${[krok.najpierw?.podpis ?? [], krok.cyfry].flat().map((c) => `<b>${c}</b>`).join("<i>➜</i>")}</div>${rysujPanel({ przycisk: krok.najpierw?.przycisk, cyfry: krok.cyfry })}`;
    case "trzymaj":
      return rysujPanel({ klawisz: krok.klawisz }) + razy(krok.razy);
    case "sprawdz":
      return rysujWyswietlacz(krok.wyswietlacz, krok.miga);
    case "rece":
      return `<div class="klawiatura"></div>`;
  }
}

const razy = (ile = 1) => (ile > 1 ? `<div class="razy">${ile} razy</div>` : "");
