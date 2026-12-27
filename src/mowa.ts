// Czytanie na głos polskim głosem. Bez polskiego głosu aplikacja po prostu milczy.

export function powiedz(tekst: string) {
  if (!("speechSynthesis" in window)) return;
  const glos = speechSynthesis.getVoices().find((g) => g.lang.toLowerCase().startsWith("pl"));
  if (!glos) return;
  speechSynthesis.cancel();
  const wypowiedz = new SpeechSynthesisUtterance(tekst);
  wypowiedz.voice = glos;
  wypowiedz.lang = glos.lang;
  wypowiedz.rate = 0.9;
  speechSynthesis.speak(wypowiedz);
}

// Na Androidzie lista głosów wczytuje się z opóźnieniem: prosimy o nią od razu.
if ("speechSynthesis" in window) speechSynthesis.getVoices();
