// Gest i przycisk "wstecz" w tablecie: cofają o jeden ekran, a w piosence najpierw pytają.
import { IKONY } from "./ikony.ts";
import { esc, instrukcja, klik, podlaczCzytanie, przycisk } from "./html.ts";
import { zamilknij } from "./mowa.ts";

const jestStraznik = () => (history.state as { straznik?: boolean } | null)?.straznik === true;

/** Dodatkowy wpis w historii: dzięki niemu "wstecz" trafia do nas, zamiast zamykać aplikację. */
export function postawStraznika() {
  if (!jestStraznik()) history.pushState({ straznik: true }, "");
}

export function strzezWstecz(wstecz: () => void, czyStrzec: () => boolean) {
  // Chrome szanuje dodatkowy wpis tylko wtedy, gdy użytkownik dotknął ekranu.
  document.addEventListener("pointerup", () => czyStrzec() && postawStraznika(), true);
  window.addEventListener("popstate", () => {
    if (!jestStraznik()) wstecz();
  });
}

interface Pytanie {
  tekst: string;
  czytaj: boolean;
  dalej: () => void;
  wyjdz: () => void;
}

/** Pokazuje pytanie nad ekranem piosenki. Zwraca funkcję, która je zamyka. */
export function zapytaj(cel: HTMLElement, { tekst, czytaj, dalej, wyjdz }: Pytanie): () => void {
  const okno = document.createElement("div");
  okno.className = "pytanie";
  okno.innerHTML = `<div>
      <div class="duza-ikona">${IKONY.pauza}</div>
      ${instrukcja(tekst)}
      <div class="grupa">
        ${przycisk("p-wyjdz", "Wyjdź", `${IKONY.dom}<span>${esc("Wyjdź")}</span>`)}
        ${przycisk("p-gramy glowny", "Gram dalej", `${IKONY.graj}<span>Gram dalej</span>`)}
      </div>
    </div>`;
  cel.append(okno);
  podlaczCzytanie(okno, tekst, czytaj);
  const zamknij = () => {
    zamilknij();
    okno.remove();
  };
  klik(okno, ".p-gramy", () => (zamknij(), dalej()));
  klik(okno, ".p-wyjdz", () => (zamknij(), wyjdz()));
  return zamknij;
}
