const svg = (tresc: string) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${tresc}</svg>`;
const linia = (d: string) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
const glosnik = '<path d="M3 9v6h4l6 5V4L7 9z"/>';

export const IKONY = {
  poczatek: svg('<path d="M4 4h3v16H4zM20 4v16L8 12z"/>'),
  tyl: svg('<path d="M18 4v16L6 12z"/>'),
  przod: svg('<path d="M6 4v16l12-8z"/>'),
  graj: svg('<path d="M7 3v18l14-9z"/>'),
  pauza: svg('<path d="M5 4h5v16H5zM14 4h5v16h-5z"/>'),
  dalej: svg('<path d="M3 9h10V3l9 9-9 9v-6H3z"/>'),
  dzwiekWl: svg(glosnik + linia("M16 8q3 4 0 8M19 5q5 7 0 14")),
  dzwiekWyl: svg(glosnik + linia("M16.500 9l5.500 6M22 9l-5.500 6")),
  /** Otwarta dłoń: "stój, poczekaj". */
  czekaj: svg(
    '<path d="M7 12V5a1.500 1.500 0 0 1 3 0v5V3a1.500 1.500 0 0 1 3 0v7V4.500a1.500 1.500 0 0 1 3 0V11V7a1.500 1.500 0 0 1 3 0v8q0 7-7 7-4 0-6-4l-3-5a1.500 1.500 0 0 1 2.600-1.500z"/>',
  ),
};
