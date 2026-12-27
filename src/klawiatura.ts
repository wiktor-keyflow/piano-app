import { czyCzarny, LICZBA_KLAWISZY, polozenie } from "./klawisze.ts";

/** Buduje 37 klawiszy. Każdy ma w środku kółko na numer palca i nazwę dźwięku. */
export function zbudujKlawiature(cel: HTMLElement, nazwa: (klawisz: number) => string): HTMLElement[] {
  return Array.from({ length: LICZBA_KLAWISZY }, (_, i) => {
    const { lewo, szerokosc } = polozenie(i + 1);
    const k = document.createElement("div");
    k.className = `klawisz ${czyCzarny(i + 1) ? "czarny" : "bialy"}`;
    k.dataset.klawisz = String(i + 1);
    k.style.left = `${lewo}%`;
    k.style.width = `${szerokosc}%`;
    k.innerHTML = `<b class="palec"></b><span class="nazwa">${nazwa(i + 1)}</span>`;
    cel.append(k);
    return k;
  });
}
