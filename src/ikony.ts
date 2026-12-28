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
  /** Cavalier king charles spaniel tricolor: czarne długie uszy, biała strzałka, rude brwi i policzki. */
  pies: `<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M22 9C9 9 3 24 3 41c0 10 7 14 12 10 6-4 7-16 7-28zM42 9c13 0 19 15 19 32 0 10-7 14-12 10-6-4-7-16-7-28z" fill="#17181b"/>
    <path d="M32 6c12 0 19 9 19 23 0 16-8 29-19 29S13 45 13 29C13 15 20 6 32 6z" fill="#26272b"/>
    <path d="M15 35c5-3 9 0 11 5l-3 12c-5-4-8-10-8-17zM49 35c-5-3-9 0-11 5l3 12c5-4 8-10 8-17z" fill="#c06a2b"/>
    <path d="M30 6h4c0 10 1 16 4 21 6 4 8 9 8 15 0 10-6 16-14 16s-14-6-14-16c0-6 2-11 8-15 3-5 4-11 4-21z" fill="#fff"/>
    <ellipse cx="21.500" cy="19" rx="3.500" ry="2.200" fill="#c06a2b"/><ellipse cx="42.500" cy="19" rx="3.500" ry="2.200" fill="#c06a2b"/>
    <circle cx="21.500" cy="29" r="5" fill="#7a4726"/><circle cx="42.500" cy="29" r="5" fill="#7a4726"/>
    <circle cx="21.500" cy="29" r="3.400" fill="#0d0d0f"/><circle cx="42.500" cy="29" r="3.400" fill="#0d0d0f"/>
    <circle cx="23" cy="27.500" r="1.400" fill="#fff"/><circle cx="44" cy="27.500" r="1.400" fill="#fff"/>
    <path d="M26.500 40q0-3.500 5.500-3.500t5.500 3.500-5.500 5-5.500-5z" fill="#17181b"/>
    <path d="M32 45v4M32 49q-4 4-7.500 1M32 49q4 4 7.500 1" fill="none" stroke="#17181b" stroke-width="1.800" stroke-linecap="round"/>
  </svg>`,
  zespol: svg('<path d="M3 12v6c0 2 4 3.500 9 3.500s9-1.500 9-3.500v-6c0 2-4 3.500-9 3.500S3 14 3 12z"/><ellipse cx="12" cy="11.500" rx="9" ry="3.300" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M11 11 3 3M13 11l8-8" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/>'),
  dom: svg('<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>'),
  wroc: svg('<path d="M21 9H11V3L2 12l9 9v-6h10z"/>'),
  tak: svg('<path d="m4 13 5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
  nie: svg('<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  rodzic: svg('<circle cx="9" cy="6" r="4"/><path d="M2 21v-4q0-5 7-5 5 0 6 3-3 1-3 6z"/><circle cx="18" cy="13" r="3"/><path d="M14 21q0-4 4-4t4 4z"/>'),
  klawiatura: svg('<path d="M2 5h20v14H2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 5v14M12 5v14M17 5v14" stroke="currentColor" stroke-width="1.500"/><path d="M5.500 5h3v8h-3zM10.500 5h3v8h-3zM15.500 5h3v8h-3z"/>'),
  dzwiekWl: svg(glosnik + linia("M16 8q3 4 0 8M19 5q5 7 0 14")),
  dzwiekWyl: svg(glosnik + linia("M16.500 9l5.500 6M22 9l-5.500 6")),
  /** Otwarta dłoń: "stój, poczekaj". */
  czekaj: svg(
    '<path d="M7 12V5a1.500 1.500 0 0 1 3 0v5V3a1.500 1.500 0 0 1 3 0v7V4.500a1.500 1.500 0 0 1 3 0V11V7a1.500 1.500 0 0 1 3 0v8q0 7-7 7-4 0-6-4l-3-5a1.500 1.500 0 0 1 2.600-1.500z"/>',
  ),
};
