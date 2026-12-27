// Screen Wake Lock: ekran nie gaśnie sam. Przycisku zasilania nie da się zablokować.

let blokada: WakeLockSentinel | undefined;
let potrzebna = false;
let proszenie = false;

async function popros() {
  if (!potrzebna || document.hidden || proszenie || (blokada && !blokada.released)) return;
  proszenie = true;
  try {
    blokada = await navigator.wakeLock.request("screen");
  } catch {
    // Brak obsługi albo oszczędzanie baterii: aplikacja działa dalej, spróbujemy przy dotknięciu.
  }
  proszenie = false;
  if (!potrzebna) void blokada?.release();
}

// System zdejmuje blokadę po wyjściu z aplikacji, więc po powrocie bierzemy ją od nowa.
document.addEventListener("visibilitychange", () => void popros());
document.addEventListener("pointerup", () => void popros());

/** Włączane od ustawiania keyboardu do wyjścia z piosenki. */
export function pilnujEkranu(tak: boolean) {
  potrzebna = tak;
  if (tak) void popros();
  else void blokada?.release();
}

/** Dla rodzica: próbuje założyć blokadę i mówi, czy się udało. */
export async function czyEkranMoznaPilnowac(): Promise<boolean> {
  try {
    const proba = await navigator.wakeLock.request("screen");
    await proba.release();
    return true;
  } catch {
    return false;
  }
}
