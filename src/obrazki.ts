// Proste własne obrazki piosenek. W pliku piosenki wybiera się je polem "obrazek".

const NAZWY = ["kot", "owieczka", "gwiazda", "dzwonek", "kolyska", "noc", "nuta"] as const;
export type Obrazek = (typeof NAZWY)[number];
export const OBRAZKI: readonly string[] = NAZWY;

const RYSUNKI: Record<Obrazek, string> = {
  kot: `<path d="M26 40 30 14l16 12h8l16-12 4 26q6 34-24 36-30-2-24-36z" fill="#8895a1"/>
    <circle cx="39" cy="44" r="4" fill="#22313f"/><circle cx="61" cy="44" r="4" fill="#22313f"/>
    <path d="M46 53h8l-4 5zM50 58q-5 7-10 3M50 58q5 7 10 3M20 50l14 3M20 60l14-2M80 50l-14 3M80 60l-14-2" fill="#22313f" stroke="#22313f" stroke-width="2" fill-opacity="0"/>
    <path d="M46 53h8l-4 5z" fill="#22313f"/><path d="M8 84h84" stroke="#a5784f" stroke-width="8"/>`,
  owieczka: `<path d="M34 66v18M46 68v16M62 68v16M72 64v20" stroke="#4b5660" stroke-width="6" stroke-linecap="round"/>
    <g fill="#e9edf1" stroke="#a9b4be" stroke-width="2"><circle cx="38" cy="44" r="15"/><circle cx="56" cy="38" r="16"/><circle cx="72" cy="48" r="15"/><circle cx="42" cy="58" r="14"/><circle cx="62" cy="60" r="15"/></g>
    <circle cx="54" cy="50" r="17" fill="#e9edf1"/><ellipse cx="24" cy="50" rx="12" ry="15" fill="#4b5660"/>
    <path d="M12 42q-8 2-8 9 8 0 11-5zM35 42q8 0 9 7-8 1-11-4z" fill="#4b5660"/><circle cx="20" cy="47" r="2.500" fill="#fff"/><circle cx="29" cy="47" r="2.500" fill="#fff"/>`,
  gwiazda: `<path d="M58 34 96 74" stroke="#f3dc9a" stroke-width="12" stroke-linecap="round"/><path d="M56 44 80 86" stroke="#f3dc9a" stroke-width="8" stroke-linecap="round"/>
    <path d="m42 8 10 22 24 3-18 16 5 24-21-12-21 12 5-24L8 33l24-3z" fill="#f0b93a"/>`,
  dzwonek: `<path d="M50 10q-6 0-6 7-18 5-18 29 0 18-10 25h68q-10-7-10-25 0-24-18-29 0-7-6-7z" fill="#f0b93a"/>
    <path d="M14 71h72" stroke="#c98f1b" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="83" r="8" fill="#c98f1b"/>`,
  kolyska: `<path d="M12 40h76l-9 32H21z" fill="#b98a5e"/><path d="M12 82q38 16 76 0" stroke="#8a6340" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M22 40q24-14 56 0z" fill="#cfe0f2"/><circle cx="32" cy="32" r="12" fill="#f6d5b8"/><path d="M27 32q2 3 4 0M34 32q2 3 4 0" stroke="#4b5660" stroke-width="2" fill="none"/>
    <path d="M30 44v24M44 44v28M58 44v28M70 44v24" stroke="#8a6340" stroke-width="3"/>`,
  noc: `<rect width="100" height="100" rx="14" fill="#33506f"/><path d="M62 16a28 28 0 1 0 20 44 24 24 0 0 1-20-44z" fill="#f6dc8c"/>
    <g fill="#fff"><circle cx="20" cy="22" r="3"/><circle cx="78" cy="26" r="3"/><circle cx="14" cy="60" r="2.500"/><circle cx="88" cy="80" r="2.500"/></g><path d="M0 92q26-16 52-4 26 10 48-2v0q0 14-14 14H14Q0 100 0 92z" fill="#fff"/>`,
  nuta: `<path d="M38 72V22l40-8v48" fill="none" stroke="#4b5660" stroke-width="7"/><path d="M38 34l40-8" stroke="#4b5660" stroke-width="9"/>
    <ellipse cx="28" cy="74" rx="13" ry="10" fill="#4b5660"/><ellipse cx="68" cy="65" rx="13" ry="10" fill="#4b5660"/>`,
};

export const obrazek = (nazwa: string | undefined) =>
  `<svg class="obrazek" viewBox="0 0 100 100" aria-hidden="true">${RYSUNKI[nazwa as Obrazek] ?? RYSUNKI.nuta}</svg>`;
