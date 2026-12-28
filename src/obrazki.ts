// Proste własne obrazki piosenek. W pliku piosenki wybiera się je polem "obrazek".

const NAZWY = ["kot", "owieczka", "gwiazda", "dzwonek", "kolyska", "noc", "stajenka", "aniol", "zlobek", "rekawiczka", "korona", "serduszko", "swieca", "kwiatek", "trabka", "kurka", "chusteczka", "mis", "pociag", "slonce", "fortepian", "nuta"] as const;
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
  stajenka: `<path d="M20 46v40h60V46" fill="#c99a6b"/><path d="M8 50 50 18l42 32" fill="none" stroke="#8a6340" stroke-width="9" stroke-linejoin="round"/><path d="M38 86V60h24v26z" fill="#6d4c30"/>
    <path d="m50 0 3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#f0b93a"/>`,
  aniol: `<path d="M46 48C20 24 4 40 10 58c5 14 22 14 36 4zM54 48c26-24 42-8 36 10-5 14-22 14-36 4z" fill="#dfe9f3" stroke="#a9b4be" stroke-width="2"/>
    <path d="M50 42 28 92h44z" fill="#8fb8e0"/><circle cx="50" cy="34" r="13" fill="#f6d5b8"/><path d="M37 33q2-14 13-14t13 14q-6-7-13-7t-13 7z" fill="#b98a5e"/>
    <ellipse cx="50" cy="12" rx="13" ry="4" fill="none" stroke="#f0b93a" stroke-width="4"/>`,
  zlobek: `<path d="M14 90 40 46M86 90 60 46M86 90 34 46M14 90l52-44" stroke="#8a6340" stroke-width="6" stroke-linecap="round"/><path d="M10 42h80L76 66H24z" fill="#b98a5e"/>
    <path d="M10 42q4-10 14-8 6-10 16-5 10-8 18 0 12-4 16 5 12-2 16 8z" fill="#f0cf6a"/><circle cx="50" cy="30" r="12" fill="#f6d5b8"/><path d="M45 30q2 3 4 0M52 30q2 3 4 0" stroke="#4b5660" stroke-width="2" fill="none"/>`,
  rekawiczka: `<path d="M34 66 28 26q0-16 17-16t19 16l2 14 8-9q8-5 12 2 3 5-1 10L70 66z" fill="#7fae7a"/><path d="M30 66h44v20H30z" fill="#fff" stroke="#a9b4be" stroke-width="3"/>
    <path d="m47 26 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#fff"/>`,
  korona: `<path d="M12 30 32 52 50 18l18 34 20-22-8 50H20z" fill="#f0b93a"/><path d="M19 80h62" stroke="#c98f1b" stroke-width="9" stroke-linecap="round"/>
    <g fill="#c98f1b"><circle cx="12" cy="27" r="6"/><circle cx="50" cy="15" r="6"/><circle cx="88" cy="27" r="6"/></g><circle cx="50" cy="62" r="6" fill="#8fb8e0"/><circle cx="31" cy="65" r="4" fill="#fff"/><circle cx="69" cy="65" r="4" fill="#fff"/>`,
  serduszko: `<path d="M50 88C14 62 8 46 10 34c3-20 30-24 40-4 10-20 37-16 40 4 2 12-4 28-40 54z" fill="#d9626a"/><path d="M24 38q2-10 11-11" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>`,
  swieca: `<path d="M50 6q14 16 9 25-4 7-9 7t-9-7Q36 22 50 6z" fill="#f0b93a"/><path d="M50 18q6 8 4 13-1 4-4 4t-4-4q-2-5 4-13z" fill="#fff3c4"/><path d="M50 38v8" stroke="#4b5660" stroke-width="3"/>
    <path d="M38 46h24v36H38z" fill="#fff" stroke="#a9b4be" stroke-width="3"/><path d="M20 82h60l-8 11H28z" fill="#c98f1b"/>`,
  kwiatek: `<path d="M50 52v42M50 80q-20 2-24-14 20-2 24 14zM50 74q18 0 22-15-19-1-22 15z" fill="#6fa36a" stroke="#6fa36a" stroke-width="5"/>
    <g fill="#f2a7bd"><circle cx="50" cy="16" r="12"/><circle cx="32" cy="29" r="12"/><circle cx="68" cy="29" r="12"/><circle cx="39" cy="48" r="12"/><circle cx="61" cy="48" r="12"/></g><circle cx="50" cy="34" r="11" fill="#f0b93a"/>`,
  trabka: `<path d="M14 40h48L90 18v56L62 52H14z" fill="#f0b93a"/><path d="M90 16v60M10 38v16" stroke="#c98f1b" stroke-width="7" stroke-linecap="round"/><path d="M28 52v14q0 10 10 10h12q10 0 10-10V52" fill="none" stroke="#c98f1b" stroke-width="7"/>
    <path d="M32 40V28M42 40V28M52 40V28" stroke="#c98f1b" stroke-width="6" stroke-linecap="round"/>`,
  kurka: `<path d="M24 50q0 34 32 34 28 0 30-40-12 8-24 2Q50 18 34 24 24 28 24 50z" fill="#fff" stroke="#a9b4be" stroke-width="3"/><path d="M26 26q-6-12 4-12 2-8 8-3 8-3 6 10z" fill="#d9626a"/><path d="M24 38 10 43l14 5z" fill="#f0b93a"/><circle cx="34" cy="36" r="4" fill="#4b5660"/>
    <path d="M46 84v12M62 83v13M40 96h10M56 96h10" stroke="#f0b93a" stroke-width="5" stroke-linecap="round"/><path d="M46 58q12 14 24 0" fill="none" stroke="#a9b4be" stroke-width="4" stroke-linecap="round"/>`,
  chusteczka: `<path d="M50 6 94 50 50 94 6 50z" fill="#fff" stroke="#d9626a" stroke-width="5" stroke-linejoin="round"/><path d="M50 20 80 50 50 80 20 50z" fill="none" stroke="#8fb8e0" stroke-width="3" stroke-dasharray="5 5"/>
    <g fill="#f2a7bd"><circle cx="50" cy="40" r="7"/><circle cx="60" cy="50" r="7"/><circle cx="50" cy="60" r="7"/><circle cx="40" cy="50" r="7"/></g><circle cx="50" cy="50" r="5" fill="#f0b93a"/>`,
  mis: `<circle cx="22" cy="26" r="14" fill="#8a6340"/><circle cx="78" cy="26" r="14" fill="#8a6340"/><circle cx="50" cy="54" r="38" fill="#a87c52"/><ellipse cx="50" cy="68" rx="19" ry="15" fill="#f0dcc0"/><ellipse cx="50" cy="61" rx="7" ry="5" fill="#4b5660"/>
    <path d="M50 66v6q-6 5-10 1M50 72q6 5 10 1M26 48q6 6 12 0M62 48q6 6 12 0" fill="none" stroke="#4b5660" stroke-width="4" stroke-linecap="round"/>`,
  pociag: `<path d="M56 20h32v50H56z" fill="#d9626a"/><path d="M12 42h46v28H12z" fill="#6fa36a"/><path d="M20 42V24h12v18z" fill="#4b5660"/><path d="M50 16h44" stroke="#4b5660" stroke-width="7" stroke-linecap="round"/><path d="M65 29h15v15H65z" fill="#dfe9f3"/>
    <path d="M4 72h90" stroke="#4b5660" stroke-width="6" stroke-linecap="round"/><g fill="#f0b93a" stroke="#4b5660" stroke-width="5"><circle cx="24" cy="80" r="9"/><circle cx="48" cy="80" r="9"/><circle cx="76" cy="78" r="12"/></g>`,
  slonce: `<path d="M50 4v14M50 82v14M4 50h14M82 50h14M17 17l10 10M73 73l10 10M83 17 73 27M27 73 17 83" stroke="#f0b93a" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="25" fill="#f0b93a"/><path d="M39 47q3-4 6 0M55 47q3-4 6 0M39 57q11 11 22 0" fill="none" stroke="#8a6340" stroke-width="4" stroke-linecap="round"/>`,
  fortepian: `<path d="M12 46Q12 12 40 12q22 0 24 18 2 12 24 14v14H12z" fill="#4b5660"/><path d="M12 58h76v14H12z" fill="#fff" stroke="#4b5660" stroke-width="4"/><path d="M27 58v8M39 58v8M51 58v8M63 58v8M75 58v8" stroke="#4b5660" stroke-width="6"/><path d="M20 74v20M80 74v20" stroke="#4b5660" stroke-width="7" stroke-linecap="round"/>`,
  nuta: `<path d="M38 72V22l40-8v48" fill="none" stroke="#4b5660" stroke-width="7"/><path d="M38 34l40-8" stroke="#4b5660" stroke-width="9"/>
    <ellipse cx="28" cy="74" rx="13" ry="10" fill="#4b5660"/><ellipse cx="68" cy="65" rx="13" ry="10" fill="#4b5660"/>`,
};

export const obrazek = (nazwa: string | undefined) =>
  `<svg class="obrazek" viewBox="0 0 100 100" aria-hidden="true">${RYSUNKI[nazwa as Obrazek] ?? RYSUNKI.nuta}</svg>`;
