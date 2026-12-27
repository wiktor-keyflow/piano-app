import { describe, expect, it } from "vitest";
import kotek from "../songs/wlazl-kotek.json";
import { bialychPrzed, czestotliwosc, czyCzarny, midi, nazwa } from "../src/klawisze.ts";
import type { Piosenka } from "../src/piosenka.ts";
import { sprawdzPiosenke } from "../src/walidator.ts";

const bledyPo = (zmiana: (p: Piosenka) => void) => {
  const p = structuredClone(kotek) as Piosenka;
  zmiana(p);
  return sprawdzPiosenke(p, "wlazl-kotek.json").bledy.join("; ");
};

describe("klawisze wg docs/pss-f30.md", () => {
  const wszystkie = Array.from({ length: 37 }, (_, i) => i + 1);
  it("22 białe i 15 czarnych", () => {
    expect(wszystkie.filter((k) => !czyCzarny(k))).toHaveLength(22);
    expect(wszystkie.filter(czyCzarny)).toEqual([2, 4, 7, 9, 11, 14, 16, 19, 21, 23, 26, 28, 31, 33, 35]);
  });
  it("nazwy, MIDI i wysokość", () => {
    expect([1, 13, 15, 17, 18, 20, 22, 24, 37].map(nazwa).join("")).toBe("CCDEFGAHC");
    expect(midi(13)).toBe(60);
    expect(czestotliwosc(22)).toBeCloseTo(440);
    expect(bialychPrzed(17) + 1).toBe(10); // klawisz 17 to 10. biały
  });
});

describe("walidator", () => {
  it("przepuszcza Wlazł kotek bez uwag", () => {
    expect(sprawdzPiosenke(kotek, "wlazl-kotek.json")).toEqual({ bledy: [], uwagi: [] });
  });

  const przypadki: [string, (p: Piosenka) => void, string][] = [
    ["klawisz spoza zakresu", (p) => (p.prawa[0]!.klawisze = [38]), "od 1 do 37"],
    ["brak palca", (p) => (p.prawa[0]!.palce = []), "palec"],
    ["nakładanie się nut", (p) => (p.prawa[0]!.czas = 1.5), "nakłada się"],
    [
      "niepełny takt",
      (p) => {
        p.prawa.at(-1)!.czas = 1;
        p.lewa.at(-1)!.czas = 2;
      },
      "niepełny ostatni takt",
    ],
    ["złe brzmienie", (p) => (p.keyboard.brzmienie = 121), "brzmienie"],
    ["zły styl", (p) => (p.keyboard.podklad!.styl = 100), "styl"],
    ["nieznany takt stylu", (p) => (p.keyboard.podklad!.styl = 101), "nie jest znany"],
    ["styl w złym takcie", (p) => (p.keyboard.podklad!.styl = 164), "nie pasuje do metrum"],
    ["smart: lewa ręka za wysoko", (p) => (p.lewa[0]!.klawisze = [13]), "1-12"],
    ["smart: melodia za nisko", (p) => (p.prawa[0]!.klawisze = [12]), "13-37"],
    [
      "smart: akord w lewej ręce",
      (p) => {
        p.lewa[0]!.klawisze = [1, 5];
        p.lewa[0]!.palce = [5, 3];
      },
      "pojedyncze",
    ],
    ["multi na łatwym poziomie", (p) => (p.keyboard.podklad!.akordy = "multi"), "4-5"],
    ["brak źródła nut", (p) => (p.zrodlaNut = []), "źródła"],
    ["nieznane metrum", (p) => (p.metrum = "trzy"), "metrum"],
    ["poziom 1: czarny klawisz", (p) => (p.prawa[0]!.klawisze = [19]), "tylko białe"],
    ["poziom 1: za szeroko", (p) => (p.prawa[0]!.klawisze = [22]), "5 sąsiednich"],
    ["poziom 1: zmiana palca", (p) => (p.prawa[1]!.palce = [2]), "ten sam palec"],
  ];
  it.each(przypadki)("łapie: %s", (_, zmiana, oczekiwane) => {
    expect(bledyPo(zmiana)).toContain(oczekiwane);
  });

  it("łapie złą nazwę pliku i śmieci", () => {
    expect(sprawdzPiosenke(kotek, "inna.json").bledy).toHaveLength(1);
    expect(sprawdzPiosenke(null).bledy).toHaveLength(1);
    expect(sprawdzPiosenke({}).bledy.length).toBeGreaterThan(3);
  });
});
