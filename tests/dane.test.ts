import { expect, it } from "vitest";
import noc from "../songs/cicha-noc.json";
import { DOMYSLNE, eksport, ocen, status, wczytaj, zapisz } from "../src/dane.ts";
import type { Piosenka } from "../src/piosenka.ts";

const piosenka = () => ({ ...structuredClone(noc), status: "do-sprawdzenia" }) as Piosenka;
const nowe = () => structuredClone(DOMYSLNE);

it("nowa piosenka czeka na sprawdzenie, zatwierdza ją rodzic", () => {
  const dane = nowe();
  expect(status(piosenka(), dane)).toBe("do-sprawdzenia");
  ocen(piosenka(), dane, { status: "zatwierdzona" });
  expect(status(piosenka(), dane)).toBe("zatwierdzona");
});

it("po zmianie nut trzeba zatwierdzić od nowa", () => {
  const dane = nowe();
  ocen(piosenka(), dane, { status: "zatwierdzona" });
  const poprawiona = piosenka();
  poprawiona.prawa[3]!.klawisze = [18];
  expect(status(poprawiona, dane)).toBe("do-sprawdzenia");
});

it("uwaga nie zatwierdza piosenki, a zatwierdzenie nie kasuje uwagi", () => {
  const dane = nowe();
  ocen(piosenka(), dane, { uwaga: "zła nuta" });
  expect(status(piosenka(), dane)).toBe("do-sprawdzenia");
  ocen(piosenka(), dane, { status: "zatwierdzona" });
  expect(dane.oceny["cicha-noc"]!.uwaga).toBe("zła nuta");
  expect(JSON.parse(eksport([piosenka()], dane)).zatwierdzenia).toEqual([{ id: "cicha-noc", status: "zatwierdzona", uwaga: "zła nuta" }]);
});

it("zapis i odczyt; uszkodzone lub stare dane nie psują aplikacji", () => {
  let zapisane = "";
  const dane = nowe();
  dane.zagrane.push("cicha-noc");
  dane.ustawienia.tempo = 0.75;
  zapisz(dane, { setItem: (_, w) => void (zapisane = w) });
  expect(wczytaj({ getItem: () => zapisane })).toEqual(dane);
  expect(wczytaj({ getItem: () => "{zepsute" })).toEqual(DOMYSLNE);
  expect(wczytaj({ getItem: () => '{"ustawienia":{"tempo":1}}' }).ustawienia).toEqual({ ...DOMYSLNE.ustawienia, tempo: 1 });
  expect(wczytaj({ getItem: () => null })).toEqual(DOMYSLNE);
});
