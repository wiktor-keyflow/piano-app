import "./style.css";
import { Dzwiek } from "./dzwiek.ts";
import { pokazEkranGrania } from "./ekran-grania.ts";
import { pilnujEkranu } from "./ekran.ts";
import type { Piosenka } from "./piosenka.ts";
import { strzezWstecz } from "./wstecz.ts";

// Każdy plik z folderu songs trafia tu sam, bez zmian w kodzie.
const piosenki = Object.values(import.meta.glob<Piosenka>("../songs/*.json", { eager: true, import: "default" }));

// Etapy 1-2: jedna piosenka od razu na ekranie. Wybór piosenek i zatwierdzanie przyjdą w etapie 3.
const pierwsza = piosenki.find((p) => p.id === "wlazl-kotek") ?? piosenki[0]!;
document.addEventListener("contextmenu", (e) => e.preventDefault());
const granie = pokazEkranGrania(document.querySelector<HTMLElement>("#app")!, pierwsza, new Dzwiek());
pilnujEkranu();
strzezWstecz(granie);

// Tryb offline tylko w zbudowanej aplikacji, żeby nie przeszkadzał przy pracy nad kodem.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("./sw.js");
}
