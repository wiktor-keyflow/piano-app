// Przypadkowy gest "wstecz" nie zamyka piosenki: najpierw pauza i pytanie.
import { IKONY } from "./ikony.ts";
import { powiedz } from "./mowa.ts";

const PYTANIE = "Pauza. Gramy dalej?";

export interface Grajacy {
  /** Zatrzymuje piosenkę; zwraca true, jeśli właśnie grała. */
  pauzuj: () => boolean;
  wznow: () => void;
}

export function strzezWstecz(piosenka: Grajacy) {
  const okno = document.createElement("div");
  okno.className = "pytanie";
  okno.hidden = true;
  okno.innerHTML = `
    <div>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>
      <p>${PYTANIE}</p>
      <button type="button" class="p-czytaj" aria-label="Przeczytaj">${IKONY.dzwiekWl}</button>
      <button type="button" class="p-gramy glowny">${IKONY.graj}<span>Gram dalej</span></button>
    </div>`;
  document.body.append(okno);

  let gralo = false;
  const jestStraznik = () => (history.state as { straznik?: boolean } | null)?.straznik === true;
  const postaw = () => {
    if (!jestStraznik()) history.pushState({ straznik: true }, "");
  };
  // Chrome szanuje dodatkowy wpis w historii tylko wtedy, gdy powstał po dotknięciu ekranu.
  document.addEventListener("pointerup", () => okno.hidden && postaw(), true);

  window.addEventListener("popstate", () => {
    if (jestStraznik()) return;
    gralo = piosenka.pauzuj();
    okno.hidden = false;
    powiedz(PYTANIE);
  });
  okno.querySelector(".p-czytaj")!.addEventListener("click", () => powiedz(PYTANIE));
  okno.querySelector(".p-gramy")!.addEventListener("click", () => {
    okno.hidden = true;
    postaw();
    if (gralo) piosenka.wznow();
  });
}
