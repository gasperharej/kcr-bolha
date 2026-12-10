// Logika iskanja, filtriranja in razvrščanja. Vse funkcije so »čiste« (brez stanja),
// zato jih lahko preprosto testiramo (glej iskanje.test.js).

import { KATEGORIJE, najdiPodkategorijo } from '../data/kategorije.js';
import { KRAJI } from '../data/kraji.js';

/** Male črke, brez šumnikov in ločil: "Šport" -> "sport". */
export function normaliziraj(besedilo = '') {
  return besedilo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '') // »Levi's« → »levis«
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Razdeli poizvedbo na besede. */
export function besede(poizvedba) {
  const n = normaliziraj(poizvedba);
  return n ? n.split(' ') : [];
}

/**
 * Oglas ustreza poizvedbi, če se VSAKA beseda poizvedbe pojavi kot začetek
 * neke besede v naslovu, opisu ali kategoriji. "iphone 8" tako najde
 * "IPHONE 8_64 gb", ne najde pa "iPhone 13 128 GB" (128 se ne začne z 8).
 */
export function ustrezaPoizvedbi(oglas, poizvedba) {
  const iskane = besede(poizvedba);
  if (iskane.length === 0) return true;
  const kat = najdiPodkategorijo(oglas.podkategorija);
  const besedilo = besede(
    [oglas.naslov, oglas.opis, kat?.kategorija.ime, kat?.podkategorija.ime].join(' '),
  );
  return iskane.every((iskana) => besedilo.some((b) => ujemaBesedo(b, iskana)));
}

/**
 * Beseda ustreza, če se začne z iskanim nizom. Števila morajo ustrezati v celoti,
 * sicer bi »8« našel tudi »86 %« ali »128 GB« (nenatančni rezultati iz raziskave).
 */
function ujemaBesedo(beseda, iskana) {
  return /^\d+$/.test(iskana) ? beseda === iskana : beseda.startsWith(iskana);
}

// Potrditvena polja v stranskem panelu »Filtri« (oznake so iz Figme).
// Vsako obkljukano polje je DODATEN pogoj (več kljukic = manj zadetkov).
export const FILTRI = [
  { id: 'nedolocena', ime: 'Nedoločena cena', ustreza: (o) => o.cena === null },
  { id: 'rabljeno', ime: 'Rabljeno', ustreza: (o) => o.stanje === 'rabljeno' },
  { id: 'podarim', ime: 'Podarim', ustreza: (o) => o.cena === 0 },
  { id: 'unikatno', ime: 'Unikatno', ustreza: (o) => o.unikatno },
  { id: 'drugo', ime: 'Drugo', ustreza: (o) => o.stanje === 'drugo' },
];

export const RAZVRSTITVE = [
  { id: 'najnovejse', ime: 'Najnovejše' },
  { id: 'najstarejse', ime: 'Najstarejše' },
  { id: 'najcenejse', ime: 'Najcenejše' },
  { id: 'najdrazje', ime: 'Najdražje' },
  { id: 'najblizje', ime: 'Najbližje' },
];

export const VRSTE = [
  { id: 'prodam', ime: 'Prodam' },
  { id: 'kupim', ime: 'Kupim' },
  { id: 'vse', ime: 'Vse' },
];

/** Privzeti iskalni pogoji. */
export const PRIVZETO = {
  q: '',
  kategorije: [],
  od: '',
  do: '',
  kraj: '',
  razvrsti: 'najnovejse',
  vrsta: 'prodam',
  filtri: [],
  prodajalec: '',
};

/** Prebere iskalne pogoje iz URL parametrov (URLSearchParams). */
export function izParametrov(params) {
  const seznam = (ime) => (params.get(ime) ? params.get(ime).split(',').filter(Boolean) : []);
  const razvrsti = params.get('razvrsti');
  const vrsta = params.get('vrsta');
  return {
    q: params.get('q') ?? '',
    kategorije: seznam('kat'),
    od: params.get('od') ?? '',
    do: params.get('do') ?? '',
    kraj: params.get('kraj') ?? '',
    razvrsti: RAZVRSTITVE.some((r) => r.id === razvrsti) ? razvrsti : PRIVZETO.razvrsti,
    vrsta: VRSTE.some((v) => v.id === vrsta) ? vrsta : PRIVZETO.vrsta,
    filtri: seznam('f'),
    prodajalec: params.get('prodajalec') ?? '',
  };
}

/** Iskalne pogoje zapiše v URL parametre (privzetih vrednosti ne zapisuje). */
export function vParametre(pogoji) {
  const p = new URLSearchParams();
  if (pogoji.q.trim()) p.set('q', pogoji.q.trim());
  if (pogoji.kategorije.length) p.set('kat', pogoji.kategorije.join(','));
  if (pogoji.od !== '') p.set('od', pogoji.od);
  if (pogoji.do !== '') p.set('do', pogoji.do);
  if (pogoji.kraj.trim()) p.set('kraj', pogoji.kraj.trim());
  if (pogoji.razvrsti !== PRIVZETO.razvrsti) p.set('razvrsti', pogoji.razvrsti);
  if (pogoji.vrsta !== PRIVZETO.vrsta) p.set('vrsta', pogoji.vrsta);
  if (pogoji.filtri.length) p.set('f', pogoji.filtri.join(','));
  if (pogoji.prodajalec) p.set('prodajalec', pogoji.prodajalec);
  return p;
}

// Lokacija uporabnika, kadar ni vpisal kraja (prototip nima dostopa do GPS).
export const PRIVZETA_LOKACIJA = 'Ljubljana';

/** Poišče kraj, ki ga je uporabnik vpisal (za razdaljo). Vrne null, če kraja ne poznamo. */
export function poisciKraj(vnos) {
  const n = normaliziraj(vnos);
  if (!n) return null;
  return KRAJI.find((k) => normaliziraj(k.ime) === n) ?? KRAJI.find((k) => normaliziraj(k.ime).startsWith(n)) ?? null;
}

/** Izhodišče za »Najbližje«: vpisani kraj ali privzeta lokacija uporabnika. */
export function izhodisceZa(pogoji) {
  return poisciKraj(pogoji.kraj) ?? poisciKraj(PRIVZETA_LOKACIJA);
}

/** Zračna razdalja v km med dvema točkama (haversine). */
export function razdaljaKm(a, b) {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Razdalja od izbranega kraja do kraja oglasa (ali null). */
export function razdaljaDoOglasa(oglas, izhodisce) {
  const cilj = KRAJI.find((k) => k.ime === oglas.kraj);
  if (!izhodisce || !cilj) return null;
  return razdaljaKm(izhodisce, cilj);
}

const vStevilo = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/** Glavna funkcija: vrne oglase, ki ustrezajo pogojem, v izbranem vrstnem redu. */
export function poisci(oglasi, pogoji) {
  const od = vStevilo(pogoji.od);
  const doCene = vStevilo(pogoji.do);
  const krajN = normaliziraj(pogoji.kraj);
  const aktivniFiltri = FILTRI.filter((f) => pogoji.filtri.includes(f.id));

  const zadetki = oglasi.filter((o) => {
    if (pogoji.vrsta !== 'vse' && o.vrsta !== pogoji.vrsta) return false;
    if (pogoji.prodajalec && o.prodajalec.ime !== pogoji.prodajalec) return false;
    if (pogoji.kategorije.length && !pogoji.kategorije.includes(o.kategorija)) return false;
    // Cenovni razpon izloči oglase brez cene, razen če je obkljukano »Nedoločena cena«.
    if (o.cena === null) {
      if ((od !== null || doCene !== null) && !pogoji.filtri.includes('nedolocena')) return false;
    } else {
      if (od !== null && o.cena < od) return false;
      if (doCene !== null && o.cena > doCene) return false;
    }
    if (krajN && !normaliziraj(o.kraj).includes(krajN)) return false;
    if (!aktivniFiltri.every((f) => f.ustreza(o))) return false;
    return ustrezaPoizvedbi(o, pogoji.q);
  });

  return razvrsti(zadetki, pogoji.razvrsti, izhodisceZa(pogoji));
}

/** Razvrsti oglase. Oglasi brez cene so pri razvrščanju po ceni vedno na koncu. */
export function razvrsti(oglasi, nacin, izhodisce = null) {
  const kopija = [...oglasi];
  const poCeni = (smer) => (a, b) => {
    if (a.cena === null && b.cena === null) return 0;
    if (a.cena === null) return 1;
    if (b.cena === null) return -1;
    return smer * (a.cena - b.cena);
  };
  switch (nacin) {
    case 'najstarejse':
      return kopija.sort((a, b) => a.prvaObjava.localeCompare(b.prvaObjava));
    case 'najcenejse':
      return kopija.sort(poCeni(1));
    case 'najdrazje':
      return kopija.sort(poCeni(-1));
    case 'najblizje':
      if (!izhodisce) return kopija;
      return kopija.sort(
        (a, b) => (razdaljaDoOglasa(a, izhodisce) ?? Infinity) - (razdaljaDoOglasa(b, izhodisce) ?? Infinity),
      );
    case 'najnovejse':
    default:
      // Po datumu PRVE objave – osvežen (ponovno objavljen) oglas ne skoči na vrh.
      return kopija.sort((a, b) => b.prvaObjava.localeCompare(a.prvaObjava));
  }
}

/**
 * Iskalnik kategorij za obrazec »Objavi oglas«. Vrne do `najvec` podkategorij,
 * ki se ujemajo z vnosom po imenu ali ključnih besedah, najboljše najprej.
 */
export function predlagajKategorije(vnos, najvec = 6) {
  const iskane = besede(vnos);
  if (iskane.length === 0) return [];
  const rezultati = [];
  for (const kategorija of KATEGORIJE) {
    for (const podkategorija of kategorija.podkategorije) {
      const imePod = besede(podkategorija.ime);
      const imeKat = besede(kategorija.ime);
      const kljucne = podkategorija.kljucne.flatMap((k) => besede(k));
      const vse = [...imePod, ...imeKat, ...kljucne];
      if (!iskane.every((i) => vse.some((b) => b.startsWith(i)))) continue;
      // Točkovanje: ujemanje v imenu podkategorije > ključna beseda > ime glavne kategorije.
      let tocke = 0;
      // Bonus, če se celoten vnos ujema s katero od ključnih besed (»čevlji« -> Obutev).
      if (podkategorija.kljucne.some((k) => normaliziraj(k) === iskane.join(' '))) tocke += 1;
      for (const i of iskane) {
        if (imePod.some((b) => b.startsWith(i))) tocke += 3;
        else if (kljucne.some((b) => b === i)) tocke += 2;
        else if (kljucne.some((b) => b.startsWith(i))) tocke += 1;
      }
      rezultati.push({ kategorija, podkategorija, tocke });
    }
  }
  return rezultati.sort((a, b) => b.tocke - a.tocke).slice(0, najvec);
}
