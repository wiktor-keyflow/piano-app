import { describe, expect, it } from "vitest";
import { czytajMidi, czytajMusicXml, melodia, szkic } from "../scripts/import-nut.ts";
import { sprawdzPiosenke } from "../src/walidator.ts";

const napis = (s: string) => [...s].map((c) => c.charCodeAt(0));
const midi = (zdarzenia: number[]) =>
  new Uint8Array([...napis("MThd"), 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, ...napis("MTrk"), 0, 0, 0, zdarzenia.length, ...zdarzenia]);

const nutaXml = (krok: string, oktawa: number, czas: number, reszta = "") =>
  `<note>${reszta}<pitch><step>${krok}</step><octave>${oktawa}</octave></pitch><duration>${czas}</duration></note>`;
const xml = (takty: string) => `<score-partwise><part id="P1">${takty}</part></score-partwise>`;
const ATRYBUTY = "<attributes><divisions>2</divisions><time><beats>3</beats><beat-type>4</beat-type></time></attributes>";

describe("import MIDI", () => {
  // 3/4, 120 na minutę; C przez ćwierćnutę, potem G z basem i dopełnienie taktu.
  const plik = midi([
    0, 0xff, 0x58, 4, 3, 2, 24, 8, 0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20,
    0, 0x90, 60, 80, 90, 60, 0, // bez powtarzania statusu, "note on" z siłą 0 kończy dźwięk
    6, 67, 80, 0, 48, 80, 96, 0x80, 67, 0, 0, 48, 0, 0, 0xff, 0x2f, 0,
  ]);
  it("czyta metrum, tempo i dźwięki", () => {
    const z = czytajMidi(plik);
    expect([z.metrum, z.tempo, z.sciezki.length]).toEqual(["3/4", 120, 1]);
  });
  it("szkic ma samą melodię, pełny takt i przechodzi walidację", () => {
    const p = szkic(czytajMidi(plik), { id: "proba" });
    expect(p.prawa.map((n) => [n.start, n.czas, n.klawisze[0]])).toEqual([[0, 1, 13], [1, 2, 20]]);
    expect(p.status).toBe("do-sprawdzenia");
    expect(sprawdzPiosenke(p, "proba.json").bledy).toEqual([]);
  });
  it("wycina wybrane takty", () => {
    const z = { metrum: "3/4", tempo: 90, przedtakt: 1, uwagi: [], sciezki: [{ nazwa: "", nuty: [[0, 1], [1, 3], [4, 6]].map(([start, czas]) => ({ start: start!, czas: czas!, midi: 60 })) }] };
    const p = szkic(z, { id: "proba", takty: [2, 2] });
    expect([p.przedtakt, p.prawa.map((n) => [n.start, n.czas])]).toEqual([0, [[0, 3]]]);
    expect(() => szkic(z, { id: "proba", takty: [9, 9] })).toThrow("nie ma dźwięków");
  });
  it("odrzuca inne pliki", () => {
    expect(() => czytajMidi(new Uint8Array(20))).toThrow("MIDI");
    expect(() => szkic(czytajMidi(plik), { id: "proba", sciezka: 5 })).toThrow("nie ma ścieżki 5");
  });
});

describe("import MusicXML", () => {
  it("czyta przedtakt, akordy, łuki i drugi głos", () => {
    const z = czytajMusicXml(
      xml(
        `<measure number="0">${ATRYBUTY}${nutaXml("C", 4, 2)}</measure>` +
          `<measure number="1">${nutaXml("G", 4, 4)}${nutaXml("E", 4, 4, "<chord/>")}${nutaXml("A", 4, 2, '<tie type="start"/>')}<backup><duration>6</duration></backup>${nutaXml("C", 3, 6)}</measure>` +
          `<measure number="2">${nutaXml("A", 4, 6, '<tie type="stop"/>')}</measure>`,
      ),
    );
    expect(z.przedtakt).toBe(1);
    const p = szkic(z, { id: "proba" });
    expect(p.prawa.map((n) => [n.start, n.czas, n.klawisze[0]])).toEqual([[0, 1, 13], [1, 2, 20], [3, 4, 22]]);
    expect(sprawdzPiosenke(p, "proba.json").bledy).toEqual([]);
  });
  it("ostrzega o powtórkach i zmianie metrum", () => {
    const zmiana = ATRYBUTY.replace("<beats>3", "<beats>4");
    const z = czytajMusicXml(xml(`<measure>${ATRYBUTY}${nutaXml("C", 4, 6)}</measure><measure>${zmiana}${nutaXml("C", 4, 8)}<barline><repeat direction="backward"/></barline></measure>`));
    expect(z.uwagi.join()).toMatch(/powtórki.*metrum zmienia się na 4\/4/);
  });
});

it("melodia zachowuje triole", () => {
  const t = [0, 1, 2].map((i) => ({ start: i / 3, czas: 1 / 3, midi: 64 }));
  expect(melodia(t).map((n) => n.czas)).toEqual([1 / 3, 1 / 3, 1 / 3].map((x) => expect.closeTo(x, 6)));
});
