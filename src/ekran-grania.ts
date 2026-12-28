import type { Dzwiek } from "./dzwiek.ts";
import type { Ustawienia } from "./dane.ts";
import { pokazKrok } from "./ekran-ustawiania.ts";
import { esc, przycisk } from "./html.ts";
import { IKONY } from "./ikony.ts";
import { zbudujKlawiature } from "./klawiatura.ts";
import { czyCzarny, nazwaW, type SystemNazw } from "./klawisze.ts";
import { krokiSyncStart, krokStop } from "./kroki.ts";
import { receDoNauki, type Piosenka } from "./piosenka.ts";
import { czyPowtorka, kiedyZgasic, Silnik, type Nuta } from "./silnik.ts";
import { TEMPA, tempoKeyboardu } from "./tempa.ts";
import { zapytaj } from "./wstecz.ts";

/** "Czekaj na mnie": co ile sekund aplikacja sama pokazuje następną nutę. */
const SAMO_CO = [2, 3, 5, 7];
const ZAPAS_DZWIEKU = 0.12; // sekundy: tyle wcześniej planujemy dźwięki
const PRZERWA_MS = 350; // na tyle gaśnie klawisz przed powtórką tej samej nuty
/** O tyle sekund przesuwają przyciski "Tablet się spóźnia / spieszy". */
const PRZESUNIECIE = 0.1;
const TERAZ_MS = 700; // jak długo widać "Teraz!" przy wspólnym starcie
const PRZYTRZYMANIE_MS = 500;
const POWTARZANIE_MS = 600;

interface Granie {
  piosenka: Piosenka;
  dzwiek: Dzwiek;
  /** "posluchaj": aplikacja sama gra melodię, dziecko tylko patrzy. */
  tryb: "ucze" | "zespol" | "posluchaj";
  /** Tylko z zespołem: tempo wpisane w keyboardzie i to, czy Sync Start na pewno czeka. */
  zespol?: { mnoznik: number; syncGotowy: boolean };
  ustawienia: Ustawienia;
  /** Piosenka doszła do końca w trybie nauki. */
  zagrano: () => void;
  wyjdz: () => void;
}

export function pokazEkranGrania(cel: HTMLElement, { piosenka, dzwiek, tryb, zespol, ustawienia, zagrano, wyjdz }: Granie) {
  const silnik = new Silnik(piosenka, zespol ? ["prawa", "lewa"] : receDoNauki(piosenka), dzwiek.zegar);
  const slucha = tryb === "posluchaj";
  // Z zespołem aplikacja idzie dokładnie tak, jak liczba wpisana w keyboardzie (67,5 to tam 68).
  silnik.ustawTempo(zespol ? tempoKeyboardu(piosenka, zespol.mnoznik) / piosenka.tempo : slucha ? 1 : ustawienia.tempo);
  dzwiek.wlaczony = slucha || ustawienia.dzwiek;
  // Keyboard po zmianie oktawy lub transpozycji brzmi inaczej niż klawisz: aplikacja ma brzmieć tak samo.
  dzwiek.przesuniecie = piosenka.keyboard.oktawa * 12 + piosenka.keyboard.transpozycja;
  const koniecEkranu = new AbortController();
  const { signal } = koniecEkranu;
  const wTrakcie = () => silnik.stan === "gra" || silnik.stan === "odliczanie";

  cel.innerHTML = `
    <main class="granie">
      <header>
        ${przycisk("p-dom", "Wyjdź", IKONY.dom)}
        <h1>${esc(piosenka.tytul)}</h1>
        ${tryb !== "ucze" ? "" : przycisk("p-czekaj", "Czekaj na mnie", `${IKONY.czekaj}<span>Czekaj na mnie</span>`)}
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
        ${
          zespol
            ? `<div class="grupa zgraj">${przycisk("p-spoznia", "Tablet się spóźnia", "<span>Tablet się<br>spóźnia</span>")}${przycisk("p-spieszy", "Tablet się spieszy", "<span>Tablet się<br>spieszy</span>")}</div>`
            : `<div class="grupa tempa">${TEMPA.map((t) => przycisk("p-tempo", t.opis, t.obrazek)).join("")}</div>`
        }
        <div class="grupa samo">
          ${SAMO_CO.map((s) => przycisk("p-samo", `Samo dalej co ${s} s`, `${s}s`)).join("")}
        </div>
      </footer>
    </main>`;
  const el = (s: string) => cel.querySelector<HTMLElement>(s)!;

  const ekran = el(".granie");
  const klawisze = zbudujKlawiature(el(".klawiatura"), (k) => nazwaW(k, ustawienia.nazwy));
  const pasekNut = el(".nuty");
  const napis = el(".napis");
  const zrobione = el(".zrobione");
  const pGraj = el(".p-graj");
  const pDzwiek = el(".p-dzwiek");
  const pCzekaj = cel.querySelector<HTMLElement>(".p-czekaj");
  const tempa = [...cel.querySelectorAll<HTMLElement>(".p-tempo")];
  const samo = [...cel.querySelectorAll<HTMLElement>(".p-samo")];

  // --- Rysowanie ---
  let narysowanyStan = "";
  let narysowanaNuta = -1;
  let mrugajDo = 0;
  let zgloszonyKoniec = false;
  let terazDo = 0;

  function rysuj() {
    const stan = silnik.stan;
    const pozycja = silnik.pozycja;

    const gra = wTrakcie();
    const opisStanu = `${gra}|${silnik.czekaj}|${silnik.samoCo}|${silnik.mnoznik}|${dzwiek.wlaczony}`;
    if (opisStanu !== narysowanyStan) {
      narysowanyStan = opisStanu;
      pGraj.innerHTML = gra ? IKONY.pauza : IKONY.graj;
      pGraj.ariaLabel = gra ? "Pauza" : "Graj";
      ekran.classList.toggle("czeka", silnik.czekaj);
      if (pCzekaj) pCzekaj.ariaPressed = String(silnik.czekaj);
      pDzwiek.innerHTML = dzwiek.wlaczony ? IKONY.dzwiekWl : IKONY.dzwiekWyl;
      pDzwiek.ariaPressed = String(dzwiek.wlaczony);
      tempa.forEach((b, i) => (b.ariaPressed = String(TEMPA[i]!.mnoznik === silnik.mnoznik)));
      samo.forEach((b, i) => (b.ariaPressed = String(SAMO_CO[i] === silnik.samoCo)));
    }

    if (stan === "koniec" && !zgloszonyKoniec && !slucha) zagrano();
    zgloszonyKoniec = stan === "koniec";

    const tekst = stan === "odliczanie" ? String(silnik.odliczanie) : performance.now() < terazDo && stan === "gra" ? "Teraz!" : stan === "koniec" && !slucha ? "Brawo!" : "";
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
        const swieza = nuta.start === silnik.zdarzenia[silnik.indeks]?.start;
        const ile = silnik.samoCo > 0 && swieza ? silnik.postepSamo : (pozycja - nuta.start) / (kiedyZgasic(nuta, nastepne, przerwa) - nuta.start);
        k.style.setProperty("--ile", `${Math.min(100, ile * 100)}%`);
        const kolko = k.firstElementChild!;
        if (kolko.textContent !== String(nuta.palec)) kolko.textContent = String(nuta.palec);
      }
    });

    zrobione.style.width = `${(pozycja / silnik.dlugosc) * 100}%`;
    const pierwsza = stan === "koniec" ? silnik.zdarzenia.length : Math.max(0, silnik.indeks);
    if (pierwsza !== narysowanaNuta) {
      narysowanaNuta = pierwsza;
      rysujPasekNut(pasekNut, silnik, pierwsza, ustawienia.nazwy);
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
    cel.querySelector(s)?.addEventListener("click", () => {
      dzwiek.obudz();
      akcja();
    });
  // Zespół nie umie przeskoczyć z nami, więc każdy skok najpierw zatrzymuje piosenkę.
  const przerwij = () => zespol && silnik.pauza();
  klik(".p-poczatek", () => (przerwij(), silnik.odPoczatku()));
  klik(".p-graj", () => (wTrakcie() ? silnik.pauza() : ruszaj()));
  klik(".p-spoznia", () => silnik.przesun(PRZESUNIECIE));
  klik(".p-spieszy", () => silnik.przesun(-PRZESUNIECIE));
  const zagrajNuty = (nuty: Nuta[]) => {
    for (const n of nuty) dzwiek.nuta(n.klawisz, dzwiek.zegar(), silnik.sekundy(n.czas));
  };
  const biezaceNuty = () => silnik.zdarzenia[silnik.indeks]?.nuty ?? [];
  function nastepnaNuta() {
    const zagrane = biezaceNuty();
    const powtorka = silnik.nastepne.some((n) => zagrane.some((z) => z.klawisz === n.klawisz));
    silnik.dalej();
    if (powtorka) mrugajDo = performance.now() + PRZERWA_MS;
    planujDzwiek(); // najpierw ucisza poprzednią nutę
    return zagrane;
  }
  klik(".p-dalej", () => {
    if (silnik.stan === "koniec") return silnik.odPoczatku();
    zagrajNuty(nastepnaNuta());
  });
  samo.forEach((b, i) =>
    b.addEventListener("click", () => {
      dzwiek.obudz();
      // Drugie dotknięcie tego samego przycisku wyłącza przewijanie.
      const co = silnik.samoCo === SAMO_CO[i] ? 0 : SAMO_CO[i]!;
      if (co > 0 && silnik.stan === "koniec") silnik.odPoczatku();
      const rusza = co > 0 && silnik.samoCo === 0;
      silnik.ustawSamo(co);
      if (rusza) zagrajNuty(biezaceNuty());
    }),
  );
  /** Przy samym "Dalej" słychać nutę, która właśnie się zapaliła. */
  function przewinSamo() {
    if (silnik.postepSamo < 1) return;
    nastepnaNuta();
    if (silnik.stan !== "koniec") zagrajNuty(biezaceNuty());
  }
  klik(".p-czekaj", () => silnik.ustawCzekaj(!silnik.czekaj));
  klik(".p-dzwiek", () => {
    dzwiek.wlaczony = !dzwiek.wlaczony;
    if (!dzwiek.wlaczony) dzwiek.cisza();
  });
  tempa.forEach((b, i) => b.addEventListener("click", () => silnik.ustawTempo(TEMPA[i]!.mnoznik)));

  zPrzytrzymaniem(el(".p-tyl"), {
    nuta: () => (przerwij(), silnik.nutaWTyl()),
    takt: () => silnik.taktWTyl(),
    silnik,
    wTrakcie: () => !zespol && wTrakcie(),
  });
  zPrzytrzymaniem(el(".p-przod"), {
    nuta: () => (przerwij(), silnik.nutaWPrzod()),
    takt: () => silnik.taktWPrzod(),
    silnik,
    wTrakcie: () => !zespol && wTrakcie(),
  });

  const postep = el(".postep");
  const tor = el(".tor");
  const przesun = (e: PointerEvent) => {
    const r = tor.getBoundingClientRect();
    silnik.przejdzDo((e.clientX - r.left) / r.width);
  };
  postep.addEventListener("pointerdown", (e) => {
    postep.setPointerCapture(e.pointerId);
    przerwij();
    przesun(e);
  });
  postep.addEventListener("pointermove", (e) => {
    if (postep.hasPointerCapture(e.pointerId)) przesun(e);
  });

  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) return;
      silnik.pauza();
      silnik.ustawSamo(0);
      dzwiek.cisza();
    },
    { signal },
  );

  // --- Zespół: aplikacja nie słyszy keyboardu, więc prowadzi dziecko przez zatrzymanie i wspólny start ---
  /** Otwarte okno (pytanie albo krok); naraz może być tylko jedno. */
  let okno: (() => void) | undefined;
  let zespolGra = false;
  /** Czy Sync Start czeka na pierwszy klawisz. Po "Już mam ustawione" tego nie wiemy, więc pytamy. */
  let sync: "gotowy" | "wylaczony" | "nie wiadomo" = zespol?.syncGotowy ? "gotowy" : "nie wiadomo";
  let dotyka = false;
  document.addEventListener("pointerdown", () => (dotyka = true), { signal, capture: true });
  for (const z of ["pointerup", "pointercancel"]) document.addEventListener(z, () => (dotyka = false), { signal, capture: true });

  const krok = (k: Parameters<typeof pokazKrok>[1], tak: () => void, nie?: () => void) => {
    okno = pokazKrok(
      cel,
      k,
      ustawienia.czytanie,
      () => ((okno = undefined), tak()),
      nie && (() => ((okno = undefined), nie())),
    );
  };
  function uciszZespol(potem: () => void) {
    if (!zespolGra) return potem();
    krok(krokStop(silnik.stan === "koniec"), () => {
      zespolGra = false;
      sync = "wylaczony"; // START/STOP wyłącza też Sync Start
      potem();
    });
  }
  function ruszaj() {
    dzwiek.obudz();
    if (!zespol) return silnik.graj();
    if (sync !== "gotowy") {
      const { wlacz, czyMiga } = krokiSyncStart(piosenka.keyboard.podklad!.styl);
      const zapytaj = () =>
        krok(
          czyMiga,
          () => {
            sync = "gotowy";
            ruszaj();
          },
          wlaczSync,
        );
      const wlaczSync = () => krok(wlacz, zapytaj);
      return sync === "wylaczony" ? wlaczSync() : zapytaj();
    }
    silnik.doStartuZespolu();
    silnik.graj();
  }
  function pilnujZespolu() {
    if (!zespol) return;
    const stan = silnik.stan;
    if (stan === "gra" && !zespolGra) {
      zespolGra = true;
      terazDo = performance.now() + TERAZ_MS;
    }
    // Pauza, skok albo koniec: podkład w keyboardzie gra dalej, trzeba go uciszyć.
    if (zespolGra && !okno && !dotyka && (stan === "pauza" || stan === "koniec")) uciszZespol(() => {});
  }

  const zapytajOWyjscie = () => {
    if (okno) return;
    if (slucha || silnik.stan === "koniec") return uciszZespol(wyjdz);
    const gralo = wTrakcie();
    const samoCo = silnik.samoCo;
    silnik.pauza();
    silnik.ustawSamo(0);
    okno = zapytaj(cel, {
      tekst: "Pauza. Gramy dalej?",
      czytaj: ustawienia.czytanie,
      dalej: () => {
        okno = undefined;
        dzwiek.obudz();
        if (gralo) uciszZespol(ruszaj);
        silnik.ustawSamo(samoCo);
      },
      wyjdz: () => {
        okno = undefined;
        uciszZespol(wyjdz);
      },
    });
  };
  klik(".p-dom", zapytajOWyjscie);

  const klatka = () => {
    if (signal.aborted) return;
    przewinSamo();
    pilnujZespolu();
    planujDzwiek();
    rysuj();
    requestAnimationFrame(klatka);
  };
  klatka();

  if (slucha) {
    dzwiek.obudz();
    silnik.graj();
  }

  return {
    wstecz: zapytajOWyjscie,
    zniszcz: () => {
      koniecEkranu.abort();
      dzwiek.cisza();
    },
  };
}

function rysujPasekNut(cel: HTMLElement, silnik: Silnik, od: number, nazwy: SystemNazw) {
  cel.replaceChildren(
    ...silnik.zdarzenia.slice(od, od + 12).map((z, i, widoczne) => {
      const karta = document.createElement("div");
      karta.className = `karta${i === 0 ? " teraz" : ""}`;
      karta.style.setProperty("--czas", String((widoczne[i + 1]?.start ?? z.koniec) - z.start));
      for (const n of z.nuty) {
        const w = document.createElement("div");
        w.className = `nuta ${n.reka}`;
        w.innerHTML = `<span>${nazwaW(n.klawisz, nazwy) || (czyCzarny(n.klawisz) ? "●" : "")}</span><b class="palec">${n.palec}</b>`;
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
