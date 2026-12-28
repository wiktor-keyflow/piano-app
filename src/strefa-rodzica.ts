// Strefa rodzica: ustawienia, zatwierdzanie piosenek, import i eksport.
import { eksport, ocen, status, zapisz, type Dane } from "./dane.ts";
import { czyEkranMoznaPilnowac } from "./ekran.ts";
import { gwiazdki } from "./ekran-wyboru.ts";
import { esc, klik, przycisk } from "./html.ts";
import { IKONY } from "./ikony.ts";
import { sprawdzGlos } from "./mowa.ts";
import type { Piosenka } from "./piosenka.ts";
import { sprawdzPiosenke } from "./walidator.ts";

interface Strefa {
  dane: Dane;
  /** Wszystkie piosenki; po imporcie lista się zmienia, dlatego funkcja. */
  piosenki: () => Piosenka[];
  wbudowane: string[];
  posluchaj: (p: Piosenka) => void;
  wroc: () => void;
}

type Opcja = { nazwa: string; wartosc: string | number | boolean };
const TAK_NIE: Opcja[] = [
  { nazwa: "Tak", wartosc: true },
  { nazwa: "Nie", wartosc: false },
];
const USTAWIENIA: { klucz: keyof Dane["ustawienia"]; nazwa: string; opcje: Opcja[] }[] = [
  {
    klucz: "nazwy",
    nazwa: "Nazwy na klawiszach",
    opcje: [
      { nazwa: "C D E", wartosc: "litery" },
      { nazwa: "do re mi", wartosc: "solmizacja" },
      { nazwa: "Bez nazw", wartosc: "brak" },
    ],
  },
  { klucz: "czytanie", nazwa: "Sam czytaj instrukcje na głos", opcje: TAK_NIE },
  { klucz: "dzwiek", nazwa: "Dźwięk aplikacji podczas grania", opcje: TAK_NIE },
  {
    klucz: "tempo",
    nazwa: "Tempo na start",
    opcje: [
      { nazwa: "🐢 wolno", wartosc: 0.5 },
      { nazwa: `${IKONY.pies} średnio`, wartosc: 0.75 },
      { nazwa: "🐇 normalnie", wartosc: 1 },
    ],
  },
];

/** Miejsce na liście, żeby po odsłuchaniu piosenki wrócić tam, gdzie się było. */
let przewiniecie = 0;

export function pokazStrefeRodzica(cel: HTMLElement, s: Strefa) {
  const { dane } = s;
  let komunikat = "";

  function rysuj() {
    const piosenki = [...s.piosenki()].sort((a, b) => a.poziom - b.poziom || a.tytul.localeCompare(b.tytul, "pl"));
    const doSprawdzenia = piosenki.filter((p) => status(p, dane) === "do-sprawdzenia").length;
    cel.innerHTML = `
      <main class="rodzic">
        <header>${przycisk("p-wroc", "Wróć", IKONY.wroc)}<h1>Strefa rodzica</h1></header>
        <div class="tresc">
          <section>
            <h2>Piosenki (do sprawdzenia: ${doSprawdzenia})</h2>
            <p>Dziecko widzi tylko zatwierdzone. Odsłuchaj i zatwierdź albo wpisz, co jest nie tak.</p>
            ${piosenki.map(wiersz).join("")}
          </section>
          <section>
            <h2>Ustawienia</h2>
            ${USTAWIENIA.map(
              (u) => `<div class="ustawienie"><span>${u.nazwa}</span><div class="grupa">${u.opcje
                .map((o, i) => `<button type="button" data-klucz="${u.klucz}" data-opcja="${i}" aria-pressed="${dane.ustawienia[u.klucz] === o.wartosc}">${o.nazwa}</button>`)
                .join("")}</div></div>`,
            ).join("")}
          </section>
          <section>
            <h2>Czy tablet działa jak trzeba</h2>
            <div class="ustawienie"><span>Ekran nie gaśnie: <b class="stan-ekranu">sprawdzam…</b></span></div>
            <div class="ustawienie"><span>Głos: <b class="stan-glosu">nie sprawdzono</b></span>${przycisk("p-glos", "Sprawdź głos", "Sprawdź głos")}</div>
          </section>
          <section>
            <h2>Pliki</h2>
            <div class="ustawienie"><span class="komunikat">${esc(komunikat)}</span><div class="grupa">
              ${przycisk("p-import", "Dodaj piosenkę z pliku", "Dodaj piosenkę z pliku")}
              ${przycisk("p-eksport", "Zapisz piosenki i oceny", "Zapisz piosenki i oceny")}
              <input type="file" accept=".json,application/json" hidden />
            </div></div>
          </section>
        </div>
      </main>`;
    const tresc = cel.querySelector<HTMLElement>(".tresc")!;
    tresc.scrollTop = przewiniecie;
    tresc.addEventListener("scroll", () => (przewiniecie = tresc.scrollTop));

    klik(cel, ".p-wroc", s.wroc);
    cel.querySelectorAll<HTMLElement>("[data-klucz]").forEach((b) =>
      b.addEventListener("click", () => {
        const u = USTAWIENIA.find((x) => x.klucz === b.dataset.klucz)!;
        Object.assign(dane.ustawienia, { [u.klucz]: u.opcje[Number(b.dataset.opcja)]!.wartosc });
        zapisz(dane);
        rysuj();
      }),
    );
    cel.querySelectorAll<HTMLElement>("[data-id]").forEach((w) => {
      const p = piosenki.find((x) => x.id === w.dataset.id)!;
      klik(w, ".p-odsluchaj", () => s.posluchaj(p));
      klik(w, ".p-zatwierdz", () => {
        ocen(p, dane, { status: status(p, dane) === "zatwierdzona" ? "do-sprawdzenia" : "zatwierdzona" });
        zapisz(dane);
        rysuj();
      });
      w.querySelector("input")!.addEventListener("change", (e) => {
        ocen(p, dane, { uwaga: (e.target as HTMLInputElement).value.trim() });
        zapisz(dane);
      });
    });

    const pokazStan = (klasa: string, tekst: string) => {
      const el = cel.querySelector(klasa);
      if (el) el.textContent = tekst;
    };
    void czyEkranMoznaPilnowac().then((tak) => pokazStan(".stan-ekranu", tak ? "działa" : "nie działa (sprawdź oszczędzanie baterii)"));
    klik(cel, ".p-glos", () => {
      pokazStan(".stan-glosu", "sprawdzam…");
      void sprawdzGlos().then((t) => pokazStan(".stan-glosu", t));
    });

    const plik = cel.querySelector<HTMLInputElement>("input[type=file]")!;
    klik(cel, ".p-import", () => plik.click());
    plik.addEventListener("change", () => void importuj(plik.files?.[0]));
    klik(cel, ".p-eksport", () => pobierz("piosenki-i-oceny.json", eksport(piosenki, dane)));
  }

  function wiersz(p: Piosenka) {
    const ok = status(p, dane) === "zatwierdzona";
    return `<div class="wiersz${ok ? " zatwierdzona" : ""}" data-id="${esc(p.id)}">
      <div class="opis"><b>${esc(p.tytul)}</b>${gwiazdki(p.poziom)}<em>${ok ? "zatwierdzona" : "do sprawdzenia"}</em></div>
      ${przycisk("p-odsluchaj", `Odsłuchaj ${p.tytul}`, `${IKONY.dzwiekWl}<span>Odsłuchaj</span>`)}
      ${przycisk("p-zatwierdz", ok ? "Cofnij zatwierdzenie" : "Zatwierdź", ok ? "Cofnij" : `${IKONY.tak}<span>Zatwierdź</span>`)}
      <input type="text" placeholder="Uwaga, np. zła nuta na końcu" value="${esc(dane.oceny[p.id]?.uwaga ?? "")}" aria-label="Uwaga do: ${esc(p.tytul)}" />
    </div>`;
  }

  async function importuj(plik: File | undefined) {
    if (!plik) return;
    try {
      const p = JSON.parse(await plik.text()) as Piosenka;
      const { bledy } = sprawdzPiosenke(p);
      if (bledy.length > 0) komunikat = `Nie dodano, bo: ${bledy.join("; ")}.`;
      else if (s.wbudowane.includes(p.id)) komunikat = `Nie dodano, bo piosenka „${p.tytul}” już jest w aplikacji.`;
      else {
        // Nowa piosenka zawsze czeka na sprawdzenie, nawet jeśli plik twierdzi inaczej.
        dane.wlasne = [...dane.wlasne.filter((x) => x.id !== p.id), { ...p, status: "do-sprawdzenia" }];
        delete dane.oceny[p.id];
        zapisz(dane);
        komunikat = `Dodano „${p.tytul}”. Czeka na sprawdzenie.`;
      }
    } catch {
      komunikat = "Nie dodano: to nie jest plik z piosenką.";
    }
    rysuj();
  }

  rysuj();
}

function pobierz(nazwa: string, tresc: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([tresc], { type: "application/json" }));
  a.download = nazwa;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
