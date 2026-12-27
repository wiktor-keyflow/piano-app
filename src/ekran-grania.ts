import type { Dzwiek } from "./dzwiek.ts";
import { IKONY } from "./ikony.ts";
import { czyCzarny, LICZBA_KLAWISZY, nazwa, polozenie } from "./klawisze.ts";
import { receDoNauki, type Piosenka } from "./piosenka.ts";
import { czyPowtorka, kiedyZgasic, Silnik, type Nuta } from "./silnik.ts";

const TEMPA = [
  { mnoznik: 0.5, obrazek: "🐢", opis: "Żółw, wolno" },
  { mnoznik: 0.75, obrazek: "🐱", opis: "Kot, średnio" },
  { mnoznik: 1, obrazek: "🐇", opis: "Królik, szybko" },
];
const ZAPAS_DZWIEKU = 0.12; // sekundy: tyle wcześniej planujemy dźwięki
const PRZERWA_MS = 350; // na tyle gaśnie klawisz przed powtórką tej samej nuty
const PRZYTRZYMANIE_MS = 500;
const POWTARZANIE_MS = 600;

const przycisk = (klasa: string, opis: string, tresc: string) =>
  `<button type="button" class="${klasa}" aria-label="${opis}">${tresc}</button>`;

export function pokazEkranGrania(cel: HTMLElement, piosenka: Piosenka, dzwiek: Dzwiek) {
  const silnik = new Silnik(piosenka, receDoNauki(piosenka), dzwiek.zegar);
  silnik.ustawTempo(TEMPA[0]!.mnoznik); // "Uczę się" zaczyna wolno
  const wTrakcie = () => silnik.stan === "gra" || silnik.stan === "odliczanie";

  cel.innerHTML = `
    <main class="granie">
      <header>
        <h1></h1>
        ${przycisk("p-czekaj", "Czekaj na mnie", `${IKONY.czekaj}<span>Czekaj na mnie</span>`)}
        ${przycisk("p-dzwiek", "Dźwięk", IKONY.dzwiekWyl)}
      </header>
      <section class="gora">
        <div class="nuty"></div>
        <div class="postep"><div class="tor"><div class="zrobione"></div></div></div>
        <div class="napis" hidden></div>
      </section>
      <div class="klawiatura"></div>
      <footer>
        <div class="grupa">
          ${przycisk("p-poczatek", "Od początku", IKONY.poczatek)}
          ${przycisk("p-tyl", "Nuta w tył", IKONY.tyl)}
          ${przycisk("p-graj glowny", "Graj", IKONY.graj)}
          ${przycisk("p-dalej glowny", "Dalej", `${IKONY.dalej}<span>Dalej</span>`)}
          ${przycisk("p-przod", "Nuta w przód", IKONY.przod)}
        </div>
        <div class="grupa tempa">
          ${TEMPA.map((t) => przycisk("p-tempo", t.opis, t.obrazek)).join("")}
        </div>
      </footer>
    </main>`;
  const el = (s: string) => cel.querySelector<HTMLElement>(s)!;
  el("h1").textContent = piosenka.tytul;

  const ekran = el(".granie");
  const klawisze = zbudujKlawiature(el(".klawiatura"));
  const pasekNut = el(".nuty");
  const napis = el(".napis");
  const zrobione = el(".zrobione");
  const pGraj = el(".p-graj");
  const pDzwiek = el(".p-dzwiek");
  const pCzekaj = el(".p-czekaj");
  const tempa = [...cel.querySelectorAll<HTMLElement>(".p-tempo")];

  // --- Rysowanie ---
  let narysowanyStan = "";
  let narysowanaNuta = -1;
  let mrugajDo = 0;

  function rysuj() {
    const stan = silnik.stan;
    const pozycja = silnik.pozycja;

    const gra = wTrakcie();
    const opisStanu = `${gra}|${silnik.czekaj}|${silnik.mnoznik}|${dzwiek.wlaczony}`;
    if (opisStanu !== narysowanyStan) {
      narysowanyStan = opisStanu;
      pGraj.innerHTML = gra ? IKONY.pauza : IKONY.graj;
      pGraj.ariaLabel = gra ? "Pauza" : "Graj";
      ekran.classList.toggle("czeka", silnik.czekaj);
      pCzekaj.ariaPressed = String(silnik.czekaj);
      pDzwiek.innerHTML = dzwiek.wlaczony ? IKONY.dzwiekWl : IKONY.dzwiekWyl;
      pDzwiek.ariaPressed = String(dzwiek.wlaczony);
      tempa.forEach((b, i) => (b.ariaPressed = String(TEMPA[i]!.mnoznik === silnik.mnoznik)));
    }

    const tekst = stan === "odliczanie" ? String(silnik.odliczanie) : stan === "koniec" ? "Brawo!" : "";
    if (napis.textContent !== tekst) {
      napis.textContent = tekst;
      napis.hidden = tekst === "";
    }

    const nastepne = silnik.nastepne;
    const zgas = performance.now() < mrugajDo;
    const przerwa = silnik.cwiercnuty(PRZERWA_MS / 1000);
    const teraz = new Map<number, Nuta>();
    const zgaszone = new Set<number>();
    for (const n of silnik.aktywne) {
      if (zgas || (stan === "gra" && pozycja >= kiedyZgasic(n, nastepne, przerwa))) zgaszone.add(n.klawisz);
      else teraz.set(n.klawisz, n);
    }
    // Klawisz przed powtórką gaśnie całkiem, razem z obwódką.
    const potem = new Map(nastepne.filter((n) => !zgaszone.has(n.klawisz)).map((n) => [n.klawisz, n]));
    const poprzednie = silnik.zdarzenia[silnik.indeks - 1]?.nuty ?? [];
    klawisze.forEach((k, i) => {
      const nuta = teraz.get(i + 1);
      const kolejna = potem.get(i + 1);
      const klasa = [
        "klawisz",
        czyCzarny(i + 1) ? "czarny" : "bialy",
        nuta ? `teraz ${nuta.reka}` : "",
        nuta && poprzednie.some((n) => czyPowtorka(n, [nuta])) ? "jeszcze-raz" : "",
        kolejna ? `potem potem-${kolejna.reka}` : "",
      ].join(" ");
      if (k.className !== klasa) k.className = klasa;
      if (nuta) {
        k.style.setProperty("--ile", `${Math.min(100, ((pozycja - nuta.start) / (kiedyZgasic(nuta, nastepne, przerwa) - nuta.start)) * 100)}%`);
        const kolko = k.firstElementChild!;
        if (kolko.textContent !== String(nuta.palec)) kolko.textContent = String(nuta.palec);
      }
    });

    zrobione.style.width = `${(pozycja / silnik.dlugosc) * 100}%`;
    const pierwsza = stan === "koniec" ? silnik.zdarzenia.length : Math.max(0, silnik.indeks);
    if (pierwsza !== narysowanaNuta) {
      narysowanaNuta = pierwsza;
      rysujPasekNut(pasekNut, silnik, pierwsza);
    }
  }

  // --- Dźwięk ---
  let wersja = -1;
  let doZaplanowania = 0;
  let tikiZaplanowane = false;

  function planujDzwiek() {
    const stan = silnik.stan;
    if (silnik.wersja !== wersja) {
      wersja = silnik.wersja;
      dzwiek.cisza();
      tikiZaplanowane = false;
      const p = silnik.pozycja;
      const i = silnik.zdarzenia.findIndex((z) => z.start >= p - 0.05);
      doZaplanowania = i < 0 ? silnik.zdarzenia.length : i;
    }
    if (stan !== "gra" && stan !== "odliczanie") return;
    if (stan === "odliczanie" && !tikiZaplanowane) {
      tikiZaplanowane = true;
      silnik.chwileOdliczania.forEach((t, i) => dzwiek.tik(t, i === 0));
    }
    for (; doZaplanowania < silnik.zdarzenia.length; doZaplanowania++) {
      const z = silnik.zdarzenia[doZaplanowania]!;
      const kiedy = silnik.chwilaDla(z.start);
      if (kiedy > dzwiek.zegar() + ZAPAS_DZWIEKU) break;
      for (const n of z.nuty) dzwiek.nuta(n.klawisz, kiedy, silnik.sekundy(n.czas));
    }
  }

  // --- Sterowanie ---
  const klik = (s: string, akcja: () => void) =>
    el(s).addEventListener("click", () => {
      dzwiek.obudz();
      akcja();
    });
  klik(".p-poczatek", () => silnik.odPoczatku());
  klik(".p-graj", () => (wTrakcie() ? silnik.pauza() : silnik.graj()));
  klik(".p-dalej", () => {
    if (silnik.stan === "koniec") return silnik.odPoczatku();
    const zagrane = silnik.zdarzenia[silnik.indeks]?.nuty ?? [];
    const powtorka = silnik.nastepne.some((n) => zagrane.some((z) => z.klawisz === n.klawisz));
    silnik.dalej();
    if (powtorka) mrugajDo = performance.now() + PRZERWA_MS;
    planujDzwiek(); // najpierw ucisza poprzednią nutę
    for (const n of zagrane) dzwiek.nuta(n.klawisz, dzwiek.zegar(), silnik.sekundy(n.czas));
  });
  klik(".p-czekaj", () => silnik.ustawCzekaj(!silnik.czekaj));
  klik(".p-dzwiek", () => {
    dzwiek.wlaczony = !dzwiek.wlaczony;
    if (!dzwiek.wlaczony) dzwiek.cisza();
  });
  tempa.forEach((b, i) => b.addEventListener("click", () => silnik.ustawTempo(TEMPA[i]!.mnoznik)));

  zPrzytrzymaniem(el(".p-tyl"), {
    nuta: () => silnik.nutaWTyl(),
    takt: () => silnik.taktWTyl(),
    silnik,
    wTrakcie,
  });
  zPrzytrzymaniem(el(".p-przod"), {
    nuta: () => silnik.nutaWPrzod(),
    takt: () => silnik.taktWPrzod(),
    silnik,
    wTrakcie,
  });

  const postep = el(".postep");
  const tor = el(".tor");
  const przesun = (e: PointerEvent) => {
    const r = tor.getBoundingClientRect();
    silnik.przejdzDo((e.clientX - r.left) / r.width);
  };
  postep.addEventListener("pointerdown", (e) => {
    postep.setPointerCapture(e.pointerId);
    przesun(e);
  });
  postep.addEventListener("pointermove", (e) => {
    if (postep.hasPointerCapture(e.pointerId)) przesun(e);
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    silnik.pauza();
    dzwiek.cisza();
  });

  const klatka = () => {
    planujDzwiek();
    rysuj();
    requestAnimationFrame(klatka);
  };
  klatka();

  return {
    pauzuj: () => {
      const gralo = wTrakcie();
      silnik.pauza();
      dzwiek.cisza();
      return gralo;
    },
    wznow: () => {
      dzwiek.obudz();
      silnik.graj();
    },
  };
}

function zbudujKlawiature(cel: HTMLElement): HTMLElement[] {
  return Array.from({ length: LICZBA_KLAWISZY }, (_, i) => {
    const { lewo, szerokosc } = polozenie(i + 1);
    const k = document.createElement("div");
    k.dataset.klawisz = String(i + 1);
    k.style.left = `${lewo}%`;
    k.style.width = `${szerokosc}%`;
    k.innerHTML = `<b class="palec"></b><span class="nazwa">${nazwa(i + 1)}</span>`;
    cel.append(k);
    return k;
  });
}

function rysujPasekNut(cel: HTMLElement, silnik: Silnik, od: number) {
  cel.replaceChildren(
    ...silnik.zdarzenia.slice(od, od + 12).map((z, i) => {
      const karta = document.createElement("div");
      karta.className = `karta${i === 0 ? " teraz" : ""}`;
      karta.style.setProperty("--czas", String(z.koniec - z.start));
      for (const n of z.nuty) {
        const w = document.createElement("div");
        w.className = `nuta ${n.reka}`;
        w.innerHTML = `<span>${nazwa(n.klawisz) || "●"}</span><b class="palec">${n.palec}</b>`;
        karta.append(w);
      }
      return karta;
    }),
  );
}

interface Przytrzymanie {
  nuta: () => void;
  takt: () => void;
  silnik: Silnik;
  wTrakcie: () => boolean;
}

/** Krótkie dotknięcie = jedna nuta. Przytrzymanie = całe takty, a po puszczeniu piosenka rusza dalej z odliczaniem. */
function zPrzytrzymaniem(p: HTMLElement, { nuta, takt, silnik, wTrakcie }: Przytrzymanie) {
  let licznik = 0;
  let trzymane = false;
  let gralo = false;
  const skok = () => {
    if (!trzymane) {
      trzymane = true;
      gralo = wTrakcie();
      silnik.pauza();
    }
    takt();
    licznik = window.setTimeout(skok, POWTARZANIE_MS);
  };
  p.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    window.clearTimeout(licznik);
    trzymane = false;
    licznik = window.setTimeout(skok, PRZYTRZYMANIE_MS);
  });
  const pusc = () => {
    window.clearTimeout(licznik);
    if (gralo) silnik.graj();
    gralo = false;
  };
  for (const zdarzenie of ["pointerup", "pointercancel", "pointerleave"]) p.addEventListener(zdarzenie, pusc);
  p.addEventListener("click", () => {
    if (!trzymane) nuta();
    trzymane = false;
  });
}
