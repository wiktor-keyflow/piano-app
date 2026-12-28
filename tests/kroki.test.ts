import { describe, expect, it } from "vitest";
import cicha from "../songs/cicha-noc.json";
import kotek from "../songs/wlazl-kotek.json";
import { krokiSyncStart, krokiUstawiania, krokStop, nastepnyKrok, poprzedniKrok, ulozenieDloni, type Krok } from "../src/kroki.ts";
import type { Piosenka, Podklad } from "../src/piosenka.ts";

const piosenka = (keyboard: Partial<Piosenka["keyboard"]> = {}) => {
  const p = structuredClone(kotek) as Piosenka;
  p.keyboard = { brzmienie: 1, oktawa: 0, transpozycja: 0, sustain: false, ...keyboard };
  return p;
};
const podklad = (z: Partial<Podklad> = {}): Podklad => ({ styl: 172, akordy: "smart", tonacja: "SP0", glosnosc: 12, ...z });

/** Krótki zapis kroków, żeby testy dało się czytać. */
const skrot = (k: Krok): string =>
  k.typ === "nacisnij"
    ? k.przycisk + (k.dlugo ? "(długo)" : "") + (k.razy && k.razy > 1 ? `x${k.razy}` : "")
    : k.typ === "wpisz"
      ? `${k.najpierw ? `${k.najpierw.przycisk}+` : ""}wpisz${k.cyfry.join("")}`
    : k.typ === "trzymaj"
      ? `F+${k.klawisz}${k.razy > 1 ? `x${k.razy}` : ""}${k.tylkoPoNie ? "?" : ""}`
      : k.typ === "sprawdz"
        ? `[${k.wyswietlacz}${k.miga ? " miga" : ""}]`
        : "ręce";
const kroki = (p: Piosenka, tryb: "ucze" | "zespol" = "ucze", tempo = 1) =>
  krokiUstawiania(p, tryb, tempo, ["prawa"]).map(skrot).join(" ");

const START = "wlacznik(długo) wlacznik";

describe("kroki w trybie Uczę się", () => {
  it("bardzo łatwa piosenka ma najwyżej 3 kroki, podkład i tempo są pominięte", () => {
    expect(kroki(piosenka({ podklad: podklad({ glosnosc: 10 }) }))).toBe(`${START} ręce`);
  });
  it("cały numer brzmienia to jeden krok, a potem sprawdzenie na wyświetlaczu", () => {
    expect(kroki(piosenka({ brzmienie: 40 }))).toBe(`${START} voice wpisz040 [04.0] ręce`);
    const k = krokiUstawiania(piosenka({ brzmienie: 40 }), "ucze", 1, ["prawa"]);
    expect(k.find((x) => x.typ === "wpisz")).toMatchObject({ napis: "Wpisz 0 4 0", czytaj: "Wpisz: zero, cztery, zero" });
  });
  it("odpowiedź Nie wraca do początku tego numeru", () => {
    const k = krokiUstawiania(piosenka({ brzmienie: 40 }), "ucze", 1, ["prawa"]);
    const sprawdz = k.find((x) => x.typ === "sprawdz")!;
    expect(skrot(k[sprawdz.typ === "sprawdz" ? sprawdz.wrocDo : -1]!)).toBe("voice");
  });
  it("oktawa, transpozycja i sustain", () => {
    expect(kroki(piosenka({ oktawa: 1 }))).toBe(`${START} oktawaPrawo ręce`);
    expect(kroki(piosenka({ oktawa: -1 }))).toBe(`${START} oktawaLewo ręce`);
    expect(kroki(piosenka({ transpozycja: 2 }))).toBe(`${START} F+5x2 ręce`);
    expect(kroki(piosenka({ transpozycja: -1 }))).toBe(`${START} F+3 ręce`);
    expect(kroki(piosenka({ sustain: true }))).toBe(`${START} F+1 [Son] ręce`);
  });
  it("metronom potrzebuje też tempa", () => {
    expect(kroki(piosenka({ metronom: true }), "ucze", 0.5)).toBe(`${START} tempo+wpisz045 F+9 ręce`);
  });
});

describe("kroki w trybie Gram z zespołem", () => {
  it("kolejność: podkład, brzmienie, tempo, tonacja, głośność, Sync Start na końcu", () => {
    const p = piosenka({ brzmienie: 40, podklad: podklad({ tonacja: "FL1", glosnosc: 10 }) });
    expect(kroki(p, "zespol", 0.75)).toBe(
      [
        START,
        "songStyle wpisz172 [1.72]",
        "voice wpisz040 [04.0]",
        "tempo+wpisz068",
        "F+21? F+20 [FL1]",
        "F+13x2",
        "F+17 [1.72 miga]",
        "ręce",
      ].join(" "),
    );
  });
  it("tonacja z krzyżykami i głośniejszy podkład", () => {
    expect(kroki(piosenka({ podklad: podklad({ tonacja: "SP2", glosnosc: 13 }) }), "zespol")).toContain("F+21? F+22x2 [SP2] F+15 F+17");
  });
  it("rodzaj akordów tylko wtedy, gdy keyboard pamięta inny", () => {
    const smart = piosenka({ podklad: podklad() });
    const multi = piosenka({ podklad: podklad({ akordy: "multi" }) });
    const z = (p: Piosenka, akordy: "smart" | "multi") => krokiUstawiania(p, "zespol", 1, ["prawa"], { akordy }).map(skrot).join(" ");
    expect(z(smart, "smart")).not.toContain("F+18");
    expect(z(smart, "multi")).toContain("F+18 [Smr]");
    expect(z(multi, "smart")).toContain("F+18 [mLt]");
    expect(z(multi, "multi")).not.toContain("F+18");
  });
});

it("Wlazł kotek z zespołem: cała droga", () => {
  const k = krokiUstawiania(kotek as Piosenka, "zespol", 0.5, ["prawa", "lewa"]).map(skrot).join(" ");
  expect(k).toBe(`${START} songStyle wpisz172 [1.72] tempo+wpisz045 F+13x2 F+17 [1.72 miga] ręce`);
});

it("tempo: przycisk i cyfry na jednym ekranie, bez pytania o wyświetlacz", () => {
  const k = krokiUstawiania(kotek as Piosenka, "zespol", 0.5, ["prawa", "lewa"]);
  const i = k.findIndex((x) => x.typ === "wpisz" && x.najpierw);
  expect(k[i]).toMatchObject({ napis: "Naciśnij TEMPO i szybko wpisz 0 4 5", czytaj: "Naciśnij tempo i szybko wpisz: zero, cztery, pięć" });
  expect(k[i + 1]!.typ).toBe("trzymaj");
});

it("zatrzymanie zespołu i ponowny Sync Start", () => {
  expect(skrot(krokStop(false))).toBe("startStop");
  const { wlacz, czyMiga } = krokiSyncStart(172);
  expect([wlacz, czyMiga].map(skrot)).toEqual(["F+17", "[1.72 miga]"]);
  const k = krokiUstawiania(kotek as Piosenka, "zespol", 1, ["prawa", "lewa"]);
  const miga = k.find((x) => x.typ === "sprawdz" && x.miga)!;
  expect(skrot(k[miga.typ === "sprawdz" ? miga.wrocDo : -1]!)).toBe("F+17");
});

it("krok z zerowaniem tonacji pojawia się tylko po odpowiedzi Nie", () => {
  const k = krokiUstawiania(piosenka({ podklad: podklad({ tonacja: "FL1" }) }), "zespol", 1, ["prawa"]);
  const zero = k.findIndex((x) => x.typ === "trzymaj" && x.tylkoPoNie);
  expect(nastepnyKrok(k, zero - 1)).toBe(zero + 1);
  expect(poprzedniKrok(k, zero + 1)).toBe(zero - 1);
  const sprawdz = k[zero + 2]!;
  expect(sprawdz.typ === "sprawdz" && sprawdz.wrocDo).toBe(zero);
});

it("dłoń: pięć sąsiednich białych klawiszy od kciuka", () => {
  expect(ulozenieDloni(kotek as Piosenka, "prawa")).toEqual([13, 15, 17, 18, 20]);
  expect(ulozenieDloni(cicha as Piosenka, "prawa")).toEqual([17, 18, 20, 22, 24]);
  expect(ulozenieDloni(cicha as Piosenka, "lewa")).toEqual([8, 6, 5, 3, 1]);
});

it("instrukcje dla dziecka mają najwyżej 8 słów", () => {
  const p = piosenka({ brzmienie: 40, oktawa: 1, sustain: true, podklad: podklad({ tonacja: "FL1", glosnosc: 10 }) });
  for (const k of krokiUstawiania(p, "zespol", 1, ["prawa", "lewa"])) expect(k.napis.split(" ").length).toBeLessThanOrEqual(8);
});
