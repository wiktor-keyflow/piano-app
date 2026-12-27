// Screen Wake Lock: ekran nie gaśnie sam. Przycisku zasilania nie da się zablokować.

let blokada: WakeLockSentinel | undefined;
let proszenie = false;

/** Czy ekran jest teraz pilnowany (w etapie 3 zobaczy to rodzic w ustawieniach). */
export const ekranPilnowany = () => blokada !== undefined && !blokada.released;

async function popros() {
  if (document.hidden || proszenie || ekranPilnowany()) return;
  proszenie = true;
  try {
    blokada = await navigator.wakeLock.request("screen");
  } catch {
    // Brak obsługi albo oszczędzanie baterii: aplikacja działa dalej, spróbujemy przy dotknięciu.
  }
  proszenie = false;
}

export function pilnujEkranu() {
  void popros();
  // System zdejmuje blokadę po wyjściu z aplikacji, więc po powrocie bierzemy ją od nowa.
  document.addEventListener("visibilitychange", () => void popros());
  document.addEventListener("pointerup", () => void popros());
}
