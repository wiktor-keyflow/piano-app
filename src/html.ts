// Drobne pomoce do budowania ekranów.
import { IKONY } from "./ikony.ts";
import { powiedz } from "./mowa.ts";

/** Teksty z plików piosenek (także dodanych przez rodzica) zawsze przechodzą przez tę funkcję. */
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);

export const przycisk = (klasa: string, opis: string, tresc: string) =>
  `<button type="button" class="${klasa}" aria-label="${esc(opis)}">${tresc}</button>`;

/** Instrukcja dla dziecka: duży krótki tekst i głośnik, który go czyta. */
export const instrukcja = (tekst: string) =>
  `<div class="instrukcja"><p>${esc(tekst)}</p>${przycisk("p-czytaj", "Przeczytaj", IKONY.dzwiekWl)}</div>`;

export function podlaczCzytanie(cel: ParentNode, tekst: string, odRazu: boolean) {
  cel.querySelector(".p-czytaj")?.addEventListener("click", () => powiedz(tekst));
  if (odRazu) powiedz(tekst);
}

export const klik = (cel: ParentNode, selektor: string, akcja: (e: MouseEvent) => void) =>
  cel.querySelector<HTMLElement>(selektor)?.addEventListener("click", akcja);
