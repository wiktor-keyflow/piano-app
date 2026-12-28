import "./style.css";
import { status, wczytaj, zapisz } from "./dane.ts";
import { Dzwiek } from "./dzwiek.ts";
import { pilnujEkranu } from "./ekran.ts";
import { pokazEkranGrania } from "./ekran-grania.ts";
import { pokazUstawianie } from "./ekran-ustawiania.ts";
import { pokazWyborPiosenki, pokazWyborTempa, pokazWyborTrybu } from "./ekran-wyboru.ts";
import { krokiUstawiania, type Tryb } from "./kroki.ts";
import { zamilknij } from "./mowa.ts";
import { receDoNauki, type Piosenka } from "./piosenka.ts";
import { pokazStrefeRodzica } from "./strefa-rodzica.ts";
import { postawStraznika, strzezWstecz } from "./wstecz.ts";

// Każdy plik z folderu songs trafia tu sam, bez zmian w kodzie.
const wbudowane = Object.values(import.meta.glob<Piosenka>("../songs/*.json", { eager: true, import: "default" }));
const dane = wczytaj();
const wszystkie = () => [...wbudowane, ...dane.wlasne.filter((p) => !wbudowane.some((w) => w.id === p.id))];

const cel = document.querySelector<HTMLElement>("#app")!;
const dzwiek = new Dzwiek();

/** Co ma zrobić "wstecz" na bieżącym ekranie. Bez tego jesteśmy na ekranie głównym i aplikacja może się zamknąć. */
let wstecz: (() => void) | undefined;
let posprzataj: (() => void) | undefined;

function przejdz(ekran: { wstecz?: () => void; pilnuj?: boolean }) {
  posprzataj?.();
  posprzataj = undefined;
  zamilknij();
  wstecz = ekran.wstecz;
  if (wstecz) postawStraznika();
  pilnujEkranu(ekran.pilnuj ?? false);
}

function ekranGlowny() {
  przejdz({});
  pokazWyborPiosenki(cel, {
    piosenki: wszystkie().filter((p) => status(p, dane) === "zatwierdzona"),
    zagrane: dane.zagrane,
    ustawienia: dane.ustawienia,
    wybrano: ekranTrybu,
    rodzic: ekranRodzica,
  });
}

function ekranTrybu(piosenka: Piosenka) {
  przejdz({ wstecz: ekranGlowny });
  pokazWyborTrybu(cel, {
    piosenka,
    ustawienia: dane.ustawienia,
    ucze: () => ekranUstawiania(piosenka, "ucze", dane.ustawienia.tempo),
    zespol: () => ekranTempa(piosenka),
    posluchaj: () => ekranGrania(piosenka, "posluchaj", ekranGlowny),
    wroc: ekranGlowny,
  });
}

function ekranTempa(piosenka: Piosenka) {
  const wroc = () => ekranTrybu(piosenka);
  przejdz({ wstecz: wroc });
  pokazWyborTempa(cel, {
    piosenka,
    ustawienia: dane.ustawienia,
    wybrano: (mnoznik) => ekranUstawiania(piosenka, "zespol", mnoznik),
    wroc,
  });
}

function ekranUstawiania(piosenka: Piosenka, tryb: Tryb, mnoznik: number) {
  przejdz({ wstecz: () => ekran.wstecz(), pilnuj: true });
  const ekran = pokazUstawianie(cel, {
    kroki: krokiUstawiania(piosenka, tryb, mnoznik, tryb === "zespol" ? ["prawa", "lewa"] : receDoNauki(piosenka), dane),
    ustawienia: dane.ustawienia,
    gotowe: (pominiete) =>
      ekranGrania(piosenka, tryb, ekranGlowny, tryb === "zespol" ? { mnoznik, syncGotowy: !pominiete } : undefined),
    potwierdzono: (napis) => {
      if (napis !== "Smr" && napis !== "mLt") return;
      dane.akordy = napis === "Smr" ? "smart" : "multi";
      zapisz(dane);
    },
    wyjdz: () => (tryb === "zespol" ? ekranTempa(piosenka) : ekranTrybu(piosenka)),
  });
}

function ekranGrania(piosenka: Piosenka, tryb: Tryb | "posluchaj", wyjdz: () => void, zespol?: { mnoznik: number; syncGotowy: boolean }) {
  przejdz({ wstecz: () => ekran.wstecz(), pilnuj: true });
  const ekran = pokazEkranGrania(cel, {
    piosenka,
    dzwiek,
    tryb,
    zespol,
    ustawienia: dane.ustawienia,
    wyjdz,
    zagrano: () => {
      if (dane.zagrane.includes(piosenka.id)) return;
      dane.zagrane.push(piosenka.id);
      zapisz(dane);
    },
  });
  posprzataj = ekran.zniszcz;
}

function ekranRodzica() {
  przejdz({ wstecz: ekranGlowny });
  pokazStrefeRodzica(cel, {
    dane,
    piosenki: wszystkie,
    wbudowane: wbudowane.map((p) => p.id),
    posluchaj: (p) => ekranGrania(p, "posluchaj", ekranRodzica),
    wroc: ekranGlowny,
  });
}

document.addEventListener("contextmenu", (e) => e.preventDefault());
strzezWstecz(
  () => wstecz?.(),
  () => wstecz !== undefined,
);
ekranGlowny();

// Tryb offline tylko w zbudowanej aplikacji, żeby nie przeszkadzał przy pracy nad kodem.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("./sw.js");
}
