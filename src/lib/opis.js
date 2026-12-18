// Pravila za opis oglasa. Števec, napaka ob polju in preverjanje ob objavi
// uporabljajo ISTO funkcijo steviloZnakov(), zato vedno pokažejo isto število.
// (Če bo nekoč backend, naj uporabi enako pravilo.)
//
//   - minimum je 20 znakov, opis je obvezen;
//   - ne štejemo presledkov na začetku in koncu ter vstavljenih oznak
//     (»Stanje: « = 0 znakov, »Stanje: rabljeno« = 8 znakov);
//   - oznake brez vsebine ob objavi odstranimo.

import { sklanjaj, ZNAK, ZNAK_TOZILNIK } from './besedilo.js';
import { najdiPodkategorijo } from '../data/kategorije.js';

export const NAJMANJ_ZNAKOV = 20;
export const NAJVEC_ZNAKOV = 2000;

// Gumbi za pomoč pri pisanju, prilagojeni kategoriji (npr. Mere pri pohištvu, ne pri telefonih).
const OZNAKE = {
  privzeto: ['Stanje', 'Starost', 'Mere', 'Napake', 'Razlog prodaje'],
  elektronika: ['Stanje', 'Starost', 'Napake', 'Razlog prodaje'],
  'mobilni-telefoni': ['Stanje', 'Starost', 'Baterija', 'Napake', 'Razlog prodaje'],
  sport: ['Stanje', 'Starost', 'Velikost', 'Napake', 'Razlog prodaje'],
  vozila: ['Stanje', 'Letnik', 'Prevoženi km', 'Napake', 'Razlog prodaje'],
  avtodeli: ['Stanje', 'Starost', 'Mere', 'Napake', 'Razlog prodaje'],
  oblacila: ['Stanje', 'Velikost', 'Napake', 'Razlog prodaje'],
  dom: ['Stanje', 'Starost', 'Mere', 'Napake', 'Razlog prodaje'],
  drugo: ['Stanje', 'Starost', 'Napake', 'Razlog prodaje'],
};

/** Vse oznake, ki jih lahko vstavi gumb (za štetje in čiščenje). */
export const VSE_OZNAKE = [...new Set(Object.values(OZNAKE).flat())];

const ZACETEK_OZNAKE = new RegExp(`^(?:${VSE_OZNAKE.map((o) => o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}):[ \\t]*`);

/** Oznake za gumbe glede na izbrano podkategorijo (ali privzete, če še ni izbrana). */
export function oznakeZaKategorijo(podkategorijaId) {
  const kat = najdiPodkategorijo(podkategorijaId);
  if (!kat) return OZNAKE.privzeto;
  return OZNAKE[kat.podkategorija.id] ?? OZNAKE[kat.kategorija.id] ?? OZNAKE.privzeto;
}

/** Vsebina vrstic brez vstavljenih oznak in robnih presledkov (prazne vrstice izpustimo). */
function vsebinaVrstic(opis) {
  return (opis ?? '')
    .split('\n')
    .map((v) => v.replace(ZACETEK_OZNAKE, '').trim())
    .filter(Boolean);
}

/** Število znakov, ki štejejo v minimum. Vrstice štejemo, kot bi bile ločene s presledkom. */
export function steviloZnakov(opis) {
  return vsebinaVrstic(opis).join(' ').length;
}

/** Koliko znakov še manjka do minimuma (0, če je opis dovolj dolg). */
export const manjkaZnakov = (opis) => Math.max(0, NAJMANJ_ZNAKOV - steviloZnakov(opis));

/** Ali je opis dovolj dolg za objavo. */
export const opisJeVeljaven = (opis) => manjkaZnakov(opis) === 0;

/** Ali je uporabnik opis sploh začel pisati (za napako ob zapustitvi polja). */
export const opisJeZacet = (opis) => (opis ?? '').trim() !== '';

/** Nevtralen števec: »Še 8 znakov« (ali null, ko je opis dovolj dolg). */
export function besediloStevca(opis) {
  const n = manjkaZnakov(opis);
  return n === 0 ? null : `Še ${n} ${sklanjaj(n, ZNAK)}`;
}

/** Napaka: »Dodajte še 8 znakov.« (ali null, ko je opis dovolj dolg). */
export function besediloNapake(opis) {
  const n = manjkaZnakov(opis);
  return n === 0 ? null : `Dodajte še ${n} ${sklanjaj(n, ZNAK_TOZILNIK)}.`;
}

/** Opis za objavo: odstrani oznake brez vsebine in robne presledke. */
export function pocistiOpis(opis) {
  return (opis ?? '')
    .split('\n')
    .filter((v) => !(ZACETEK_OZNAKE.test(v) && v.replace(ZACETEK_OZNAKE, '').trim() === ''))
    .join('\n')
    .trim();
}

/**
 * Vstavi oznako (npr. »Stanje: «) v novo vrstico ali poišče obstoječo.
 * Vrne { besedilo, kazalec } – kazalec je položaj, kamor naj gre kurzor.
 */
export function vstaviOznako(opis, oznaka) {
  const vrstice = opis.split('\n');
  let polozaj = 0;
  for (const v of vrstice) {
    if (v.startsWith(`${oznaka}:`)) return { besedilo: opis, kazalec: polozaj + v.length };
    polozaj += v.length + 1;
  }
  const pred = opis === '' || opis.endsWith('\n') ? opis : `${opis}\n`;
  const besedilo = `${pred}${oznaka}: `;
  return { besedilo, kazalec: besedilo.length };
}
