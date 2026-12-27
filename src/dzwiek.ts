// Zegar i prosty dźwięk fortepianopodobny (Web Audio, bez plików z nagraniami).
import { czestotliwosc } from "./klawisze.ts";

export class Dzwiek {
  wlaczony = false;
  /** O ile półtonów inaczej niż klawisz ma brzmieć dźwięk (oktawa i transpozycja keyboardu). */
  przesuniecie = 0;
  private ctx: AudioContext | undefined;
  private glosy = new Set<{ osc: OscillatorNode[]; gain: GainNode }>();

  /** Sekundy zegara AudioContext; 0, dopóki nikt niczego nie dotknął. */
  readonly zegar = () => this.ctx?.currentTime ?? 0;

  /** Przeglądarka pozwala uruchomić dźwięk (i jego zegar) tylko po dotknięciu ekranu. */
  obudz() {
    this.ctx ??= new AudioContext({ latencyHint: "interactive" });
    if (this.ctx.state !== "running") void this.ctx.resume();
  }

  nuta(klawisz: number, kiedy: number, sekundy: number) {
    const f = czestotliwosc(klawisz + this.przesuniecie);
    this.zagraj([[f, 1], [2 * f, 0.35], [3 * f, 0.12]], kiedy, sekundy, 0.22);
  }

  tik(kiedy: number, mocny: boolean) {
    this.zagraj([[mocny ? 1320 : 990, 1]], kiedy, 0.04, 0.12);
  }

  cisza() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const { osc, gain } of this.glosy) {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, 0.015);
      for (const o of osc) o.stop(t + 0.1);
    }
    this.glosy.clear();
  }

  private zagraj(skladowe: [number, number][], kiedy: number, sekundy: number, glosnosc: number) {
    const ctx = this.ctx;
    if (!ctx || !this.wlaczony) return;
    const t = Math.max(kiedy, ctx.currentTime);
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(glosnosc, t + 0.006);
    gain.gain.setTargetAtTime(glosnosc * 0.25, t + 0.006, 0.5);
    gain.gain.setTargetAtTime(0, t + sekundy, 0.05);
    const osc = skladowe.map(([f, sila]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.value = sila;
      o.connect(g).connect(gain);
      o.start(t);
      o.stop(t + sekundy + 0.4);
      return o;
    });
    const glos = { osc, gain };
    this.glosy.add(glos);
    osc[0]!.onended = () => {
      this.glosy.delete(glos);
      gain.disconnect();
    };
  }
}
