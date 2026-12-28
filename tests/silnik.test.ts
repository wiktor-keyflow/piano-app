import { beforeEach, describe, expect, it } from "vitest";
import kotek from "../songs/wlazl-kotek.json";
import type { Piosenka } from "../src/piosenka.ts";
import { kiedyZgasic, Silnik } from "../src/silnik.ts";

const piosenka = { ...kotek, tempo: 60 } as Piosenka; // 60 = jedna ćwierćnuta na sekundę
let czas = 0;
let s: Silnik;
const klawisze = () => s.aktywne.map((n) => n.klawisz);

beforeEach(() => {
  czas = 100;
  s = new Silnik(piosenka, ["prawa"], () => czas);
});

describe("play i pauza", () => {
  it("na początku stoi i pokazuje pierwszy klawisz oraz następny", () => {
    expect(s.stan).toBe("pauza");
    expect(klawisze()).toEqual([20]);
    expect(s.nastepne.map((n) => n.klawisz)).toEqual([17]);
  });

  it("odlicza 1, 2, 3 i dopiero rusza", () => {
    s.graj();
    const liczby = [0, 0.99, 1, 1.5, 2, 2.99].map((t) => {
      czas = 100 + t;
      return s.odliczanie;
    });
    expect(liczby).toEqual([1, 1, 2, 2, 3, 3]);
    expect(s.pozycja).toBe(0);
    czas = 103;
    expect(s.stan).toBe("gra");
    czas = 104.5;
    expect(s.pozycja).toBeCloseTo(1.5);
    expect(klawisze()).toEqual([17]);
  });

  it("nie gubi czasu, gdy ekran odświeżył się z opóźnieniem", () => {
    s.graj();
    czas = 105.25;
    expect(s.pozycja).toBeCloseTo(2.25);
  });

  it("pauza zatrzymuje w miejscu, a play rusza od początku tej nuty", () => {
    s.graj();
    czas = 106.5;
    s.pauza();
    czas = 200;
    expect(s.pozycja).toBeCloseTo(3.5);
    s.graj();
    expect(s.stan).toBe("odliczanie");
    expect(s.pozycja).toBe(3);
  });

  it("pauza działa też w trakcie odliczania", () => {
    s.graj();
    czas = 101;
    s.pauza();
    czas = 110;
    expect(s.stan).toBe("pauza");
    expect(s.pozycja).toBe(0);
  });

  it("kończy piosenkę, a play zaczyna od nowa", () => {
    s.graj();
    czas = 103 + 18;
    expect(s.stan).toBe("koniec");
    expect(s.aktywne).toEqual([]);
    s.graj();
    expect(s.pozycja).toBe(0);
    expect(s.stan).toBe("odliczanie");
  });
});

describe("nuty i takty", () => {
  it("nuta w przód i w tył działa na pauzie", () => {
    s.nutaWPrzod();
    expect(s.pozycja).toBe(1);
    s.nutaWPrzod();
    s.nutaWPrzod();
    expect(klawisze()).toEqual([18]);
    s.nutaWTyl();
    expect(s.pozycja).toBe(2);
    expect(s.stan).toBe("pauza");
  });

  it("nie wychodzi poza początek i koniec", () => {
    s.nutaWTyl();
    expect(s.pozycja).toBe(0);
    for (let i = 0; i < 50; i++) s.nutaWPrzod();
    expect(s.pozycja).toBe(16);
    expect(s.stan).toBe("pauza");
    for (let i = 0; i < 50; i++) s.taktWPrzod();
    expect(s.pozycja).toBe(16);
    for (let i = 0; i < 50; i++) s.taktWTyl();
    expect(s.pozycja).toBe(0);
  });

  it("przeskakuje całymi taktami", () => {
    s.taktWPrzod();
    expect(s.pozycja).toBe(3);
    s.taktWPrzod();
    expect(s.pozycja).toBe(6);
    s.nutaWPrzod();
    s.taktWTyl();
    expect(s.pozycja).toBe(6);
    s.taktWTyl();
    expect(s.pozycja).toBe(3);
  });

  it("uwzględnia przedtakt", () => {
    s = new Silnik({ ...piosenka, przedtakt: 1 }, ["prawa"], () => czas);
    s.taktWPrzod();
    expect(s.pozycja).toBe(1);
    s.taktWPrzod();
    expect(s.pozycja).toBe(4);
    s.taktWTyl();
    s.taktWTyl();
    expect(s.pozycja).toBe(0);
  });

  it("skok w trakcie grania nie zatrzymuje piosenki", () => {
    s.graj();
    czas = 103.5;
    s.nutaWPrzod();
    expect(s.stan).toBe("gra");
    expect(s.pozycja).toBe(1);
    czas = 104;
    expect(s.pozycja).toBeCloseTo(1.5);
  });

  it("pasek postępu przenosi na początek nuty", () => {
    s.przejdzDo(3.7 / 18);
    expect(s.pozycja).toBe(3);
    s.przejdzDo(5);
    expect(s.pozycja).toBe(16);
    s.przejdzDo(-1);
    expect(s.pozycja).toBe(0);
  });

  it("z końca wraca do ostatniej nuty", () => {
    s.graj();
    czas = 200;
    s.nutaWTyl();
    expect(s.stan).toBe("pauza");
    expect(s.pozycja).toBe(16);
  });
});

describe("tempo", () => {
  it("50% gra dwa razy wolniej, także odliczanie", () => {
    s.ustawTempo(0.5);
    s.graj();
    czas = 105.9;
    expect(s.stan).toBe("odliczanie");
    czas = 108;
    expect(s.pozycja).toBeCloseTo(1);
  });

  it("zmiana w trakcie nie przesuwa miejsca", () => {
    s.graj();
    czas = 105;
    s.ustawTempo(0.5);
    expect(s.pozycja).toBeCloseTo(2);
    czas = 107;
    expect(s.pozycja).toBeCloseTo(3);
    expect(s.chwilaDla(4)).toBeCloseTo(109);
  });
});

describe("czekaj na mnie", () => {
  it("jedno dotknięcie to jedna nuta, czas nic nie zmienia", () => {
    s.ustawCzekaj(true);
    czas = 500;
    expect(s.pozycja).toBe(0);
    for (let i = 1; i < 18; i++) {
      s.dalej();
      expect(s.indeks).toBe(i);
    }
    s.dalej();
    expect(s.stan).toBe("koniec");
  });

  it("włączone w trakcie grania zatrzymuje na bieżącej nucie", () => {
    s.graj();
    czas = 104.4;
    s.ustawCzekaj(true);
    expect(s.stan).toBe("pauza");
    expect(s.pozycja).toBe(1);
    s.graj();
    expect(s.stan).toBe("pauza");
  });
});

describe("samo dalej co kilka sekund", () => {
  it("działa tylko w trybie Czekaj na mnie", () => {
    s.ustawSamo(3);
    expect(s.samoCo).toBe(0);
    s.ustawCzekaj(true);
    s.ustawSamo(3);
    expect(s.samoCo).toBe(3);
    s.ustawCzekaj(false);
    expect(s.samoCo).toBe(0);
  });

  it("czas liczy się od wyboru, a każda zmiana nuty zaczyna go od nowa", () => {
    czas = 10;
    s.ustawCzekaj(true);
    s.ustawSamo(5);
    czas = 14.9;
    expect(s.postepSamo).toBeLessThan(1);
    s.dalej(); // ręczne "Dalej" tuż przed czasem nie może przeskoczyć dwóch nut
    expect(s.postepSamo).toBeCloseTo(0);
    czas = 19.9;
    expect(s.postepSamo).toBe(1);
  });

  it("na końcu piosenki nic już nie przewija", () => {
    s.ustawCzekaj(true);
    s.ustawSamo(2);
    for (let i = 0; i < 18; i++) s.dalej();
    czas = 100;
    expect(s.stan).toBe("koniec");
    expect(s.postepSamo).toBe(0);
  });
});

it("przed powtórką tej samej nuty klawisz gaśnie wcześniej, przed inną nie", () => {
  const [g, e1, e2] = s.zdarzenia.map((z) => z.nuty[0]!);
  expect(kiedyZgasic(g!, [e1!], 0.35)).toBe(1);
  expect(kiedyZgasic(e1!, [e2!], 0.35)).toBeCloseTo(1.65);
  // Bardzo krótka nuta: zawsze świeci dłużej niż połowę swojego czasu.
  expect(kiedyZgasic(e1!, [e2!], 5)).toBeCloseTo(1.55);
});
it("obie ręce: nuty zaczynające się razem są jednym krokiem", () => {
  s = new Silnik(piosenka, ["prawa", "lewa"], () => czas);
  expect(klawisze()).toEqual([1, 20]);
  s.nutaWPrzod();
  expect(klawisze()).toEqual([1, 17]);
});

describe("z zespołem", () => {
  let z: Silnik;
  beforeEach(() => {
    czas = 0;
    z = new Silnik(kotek as Piosenka, ["prawa", "lewa"], () => czas);
  });

  it("wspólny start jest zawsze na początku taktu", () => {
    z.przejdzDo(0.5 + 0.03); // środek czwartego taktu
    z.doStartuZespolu();
    expect(z.pozycja).toBe(9);
    z.doStartuZespolu();
    expect(z.pozycja).toBe(9);
  });

  it("po końcu zaczyna od początku", () => {
    z.graj();
    czas = 1000;
    expect(z.stan).toBe("koniec");
    z.doStartuZespolu();
    expect(z.pozycja).toBe(0);
  });

  it("drobne przesunięcie w obie strony, ale nigdy przed początek", () => {
    z.graj();
    czas = 2 + 2; // 3 liczby odliczania przy 90 to 2 s, potem 2 s grania
    expect(z.pozycja).toBeCloseTo(3);
    z.przesun(0.1);
    expect(z.pozycja).toBeCloseTo(3.15);
    z.przesun(-0.2);
    expect(z.pozycja).toBeCloseTo(2.85);
    z.przesun(-10);
    expect(z.pozycja).toBe(0);
  });
});
