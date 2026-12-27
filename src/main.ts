import "./style.css";
import { Dzwiek } from "./dzwiek.ts";
import { pokazEkranGrania } from "./ekran-grania.ts";
import type { Piosenka } from "./piosenka.ts";

// Każdy plik z folderu songs trafia tu sam, bez zmian w kodzie.
const piosenki = Object.values(import.meta.glob<Piosenka>("../songs/*.json", { eager: true, import: "default" }));

// Etap 1: jedna piosenka od razu na ekranie. Wybór piosenek i zatwierdzanie przyjdą w etapie 3.
const pierwsza = piosenki.find((p) => p.id === "wlazl-kotek") ?? piosenki[0]!;
document.addEventListener("contextmenu", (e) => e.preventDefault());
pokazEkranGrania(document.querySelector<HTMLElement>("#app")!, pierwsza, new Dzwiek());
