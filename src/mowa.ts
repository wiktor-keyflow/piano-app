// Czytanie na głos polskim głosem. Bez polskiego głosu aplikacja po prostu milczy.

const mowa = "speechSynthesis" in window ? window.speechSynthesis : undefined;
// Na Androidzie lista głosów wczytuje się z opóźnieniem: prosimy o nią od razu.
mowa?.getVoices();

// Chrome potrafi urwać wypowiedź, do której nic już nie prowadzi, dlatego ją trzymamy.
let biezaca: SpeechSynthesisUtterance | undefined;

const polskiGlos = () => mowa?.getVoices().find((g) => /^pl\b|^pl_|^pol/i.test(g.lang));

function przygotuj(tekst: string): SpeechSynthesisUtterance | undefined {
  if (!mowa) return undefined;
  const glos = polskiGlos();
  // Lista jest, ale bez polskiego: milczymy, zamiast czytać po polsku obcym głosem.
  // Lista pusta (częste na Androidzie): próbujemy, system sam dobiera głos do języka.
  if (!glos && mowa.getVoices().length > 0) return undefined;
  const w = new SpeechSynthesisUtterance(tekst);
  w.lang = "pl-PL";
  if (glos) w.voice = glos;
  w.rate = 0.9;
  return w;
}

function mow(w: SpeechSynthesisUtterance) {
  if (!mowa) return;
  biezaca = w;
  if (mowa.speaking || mowa.pending) {
    mowa.cancel();
    // Na Androidzie speak() tuż po cancel() bywa gubione.
    window.setTimeout(() => biezaca === w && mowa.speak(w), 80);
  } else {
    mowa.speak(w);
  }
}

export function powiedz(tekst: string) {
  const w = przygotuj(tekst);
  if (w) mow(w);
}

export function zamilknij() {
  biezaca = undefined;
  mowa?.cancel();
}

/** Próba głosu w strefie rodzica: mówi zdanie i opisuje, co się stało. */
export function sprawdzGlos(): Promise<string> {
  const ile = mowa?.getVoices().length ?? 0;
  const opis = `Głosy w tablecie: ${ile}, polski: ${polskiGlos()?.name ?? "brak"}.`;
  const w = przygotuj("Dzień dobry. Tak brzmi czytanie na głos.");
  if (!mowa) return Promise.resolve("Ta przeglądarka nie umie czytać na głos.");
  if (!w) return Promise.resolve(`Nie działa: brakuje polskiego głosu. ${opis}`);
  return new Promise((ok) => {
    const limit = window.setTimeout(() => ok(`Nie działa: głos się nie odezwał. ${opis}`), 4000);
    w.onstart = () => {
      window.clearTimeout(limit);
      ok(`Działa. ${opis}`);
    };
    w.onerror = (e) => {
      window.clearTimeout(limit);
      ok(`Nie działa (${e.error}). ${opis}`);
    };
    mow(w);
  });
}
