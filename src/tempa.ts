import { IKONY } from "./ikony.ts";
import type { Piosenka } from "./piosenka.ts";

export const TEMPA = [
  { mnoznik: 0.5, obrazek: "🐢", opis: "Żółw, wolno", nazwa: "Wolno" },
  { mnoznik: 0.75, obrazek: IKONY.pies, opis: "Pies, średnio", nazwa: "Średnio" },
  { mnoznik: 1, obrazek: "🐇", opis: "Królik, szybko", nazwa: "Szybko" },
];

/** Tempo do wpisania w keyboardzie: zawsze liczba całkowita z zakresu 11-280. */
export const tempoKeyboardu = (p: Piosenka, mnoznik: number) =>
  Math.min(280, Math.max(11, Math.round(p.tempo * mnoznik)));