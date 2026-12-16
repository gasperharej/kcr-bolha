// Logika iskanja, filtriranja in razvrščanja. Vse funkcije so »čiste« (brez stanja),
// zato jih lahko preprosto testiramo (glej iskanje.test.js).

import { KATEGORIJE, najdiKategorijo, najdiPodkategorijo } from '../data/kategorije.js';
import { besede, normaliziraj } from './besedilo.js';
import { PRIVZETI_KRAJ, naslednjaRazdalja, razdaljaDoOglasa, razdaljaKm, vRadiju } from './lokacija.js';
import { formatCena } from './format.js';

export { besede, normaliziraj, razdaljaDoOglasa, razdaljaKm };

// Besede v poizvedbi, ki opisujejo LASTNOST oglasa in ne besedila. Na testu sta oba
// udeleženca iskala »rabljen telefon« in dobila 0 zadetkov, ker v naslovih ni besede
// »rabljen«. Taka beseda zdaj ustreza tudi oglasom s to lastnostjo.
const LASTNOSTI_BESED = [
  { ustreza: (b) => /^(rablj|uporablj)/.test(b), oglas: (o) => o.stanje === 'rabljeno' },
  { ustreza: (b) => ['nov', 'nova', 'novo', 'novi', 'nove', 'novega', 'novih'].includes(b), oglas: (o) => o.stanje === 'novo' },
  { ustreza: (b) => /^(podar|zastonj|brezplacn)/.test(b), oglas: (o) => o.cena === 0 },
  { ustreza: (b) => /^unikat/.test(b) || b === 'rocno', oglas: (o) => o.unikatno },
  { ustreza: (b) => b === 'dele', oglas: (o) => o.stanje === 'drugo' },
];

const ustrezaLastnosti = (oglas, iskana) => LASTNOSTI_BESED.some((l) => l.ustreza(iskana) && l.oglas(oglas));

/**
 * Beseda ustreza, če se začne z iskanim nizom. Števila morajo ustrezati v celoti,
 * sicer bi »8« našel tudi »86 %« ali »128 GB« (nenatančni rezultati iz raziskave).
 */
function ujemaBesedo(beseda, iskana) {
  return /^\d+$/.test(iskana) ? beseda === iskana : beseda.startsWith(iskana);
}

/**
 * Oglas ustreza poizvedbi, če VSAKA beseda poizvedbe ustreza začetku neke besede v
 * naslovu, opisu ali imenu kategorije – ali lastnosti oglasa (»rabljen«, »podarim« …).
 * "iphone 8" tako najde "IPHONE 8_64 gb", ne najde pa "iPhone 13 128 GB".
 * Z možnostjo `kljucne` iščemo tudi po ključnih besedah podkategorije
 * (»skuter« → Motorji in skiroji); to uporabimo samo, ko navadno iskanje ne najde ničesar.
 */
export function ustrezaPoizvedbi(oglas, poizvedba, { kljucne = false } = {}) {
  const iskane = besede(poizvedba);
  if (iskane.length === 0) return true;
  const kat = najdiPodkategorijo(oglas.podkategorija);
  const deli = [oglas.naslov, oglas.opis, kat?.kategorija.ime, kat?.podkategorija.ime];
  if (kljucne && kat) deli.push(...kat.podkategorija.kljucne);
  const besedilo = besede(deli.join(' '));
  return iskane.every((iskana) => besedilo.some((b) => ujemaBesedo(b, iskana)) || ustrezaLastnosti(oglas, iskana));
}

// Potrditvena polja v stranskem panelu »Filtri« (oznake so iz Figme, D03).
// Vsako obkljukano polje je DODATEN pogoj (več kljukic = manj zadetkov).
export const FILTRI = [
  { id: 'nedolocena', ime: 'Nedoločena cena', skupina: 'cena', ustreza: (o) => o.cena === null },
  { id: 'podarim', ime: 'Podarim', skupina: 'cena', ustreza: (o) => o.cena === 0 },
  { id: 'rabljeno', ime: 'Rabljeno', skupina: 'lastnosti', ustreza: (o) => o.stanje === 'rabljeno' },
  { id: 'unikatno', ime: 'Unikatno', skupina: 'lastnosti', ustreza: (o) => o.unikatno },
  { id: 'drugo', ime: 'Za dele', skupina: 'lastnosti', ustreza: (o) => o.stanje === 'drugo' },
];

export const RAZVRSTITVE = [
  { id: 'najnovejse', ime: 'Najnovejši (po prvi objavi)' },
  { id: 'najstarejse', ime: 'Najstarejši' },
  { id: 'najcenejse', ime: 'Najcenejši' },
  { id: 'najdrazje', ime: 'Najdražji' },
  { id: 'najblizje', ime: 'Najbližji' },
];

export const VRSTE = [
  { id: 'prodam', ime: 'Prodam' },
  { id: 'kupim', ime: 'Kupim' },
  { id: 'vse', ime: 'Vse' },
];

/**
 * Privzeti iskalni pogoji (vse, kar je v URL-ju). Lokacija ni v URL-ju: je trajna
 * nastavitev uporabnika (LokacijaKontekst), stran jo doda kot `pogoji.lokacija`.
 */
export const PRIVZETO = {
  q: '',
  kategorije: [],
  podkategorije: [],
  od: '',
  do: '',
  razvrsti: 'najnovejse',
  vrsta: 'prodam',
  filtri: [],
  foto: false,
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
    podkategorije: seznam('pod'),
    od: params.get('od') ?? '',
    do: params.get('do') ?? '',
    razvrsti: RAZVRSTITVE.some((r) => r.id === razvrsti) ? razvrsti : PRIVZETO.razvrsti,
    vrsta: VRSTE.some((v) => v.id === vrsta) ? vrsta : PRIVZETO.vrsta,
    filtri: seznam('f'),
    foto: params.get('foto') === '1',
    prodajalec: params.get('prodajalec') ?? '',
  };
}

/** Iskalne pogoje zapiše v URL parametre (privzetih vrednosti ne zapisuje). */
export function vParametre(pogoji) {
  const p = new URLSearchParams();
  if (pogoji.q.trim()) p.set('q', pogoji.q.trim());
  if (pogoji.kategorije.length) p.set('kat', pogoji.kategorije.join(','));
  if (pogoji.podkategorije?.length) p.set('pod', pogoji.podkategorije.join(','));
  if (pogoji.od !== '') p.set('od', pogoji.od);
  if (pogoji.do !== '') p.set('do', pogoji.do);
  if (pogoji.razvrsti !== PRIVZETO.razvrsti) p.set('razvrsti', pogoji.razvrsti);
  if (pogoji.vrsta !== PRIVZETO.vrsta) p.set('vrsta', pogoji.vrsta);
  if (pogoji.filtri.length) p.set('f', pogoji.filtri.join(','));
  if (pogoji.foto) p.set('foto', '1');
  if (pogoji.prodajalec) p.set('prodajalec', pogoji.prodajalec);
  return p;
}

/** Izhodišče za razdalje in »Najbližji«: izbrani kraj ali Ljubljana. */
export function izhodisceZa(pogoji) {
  return pogoji.lokacija?.kraj ?? PRIVZETI_KRAJ;
}

const vStevilo = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/** Ali oglas ustreza izbranim kategorijam in podkategorijam. */
function ustrezaKategoriji(o, pogoji) {
  const pod = pogoji.podkategorije ?? [];
  if (pogoji.kategorije.length && !pogoji.kategorije.includes(o.kategorija)) return false;
  if (pod.length) {
    // Kategorija z izbranimi podkategorijami se zoži na te podkategorije, ostale ostanejo cele.
    const zozene = new Set(pod.map((p) => najdiPodkategorijo(p)?.kategorija.id));
    if ((zozene.has(o.kategorija) || !pogoji.kategorije.length) && !pod.includes(o.podkategorija)) return false;
  }
  return true;
}

/** Glavna funkcija: vrne oglase, ki ustrezajo pogojem, v izbranem vrstnem redu. */
export function poisci(oglasi, pogoji, moznosti = {}) {
  const od = vStevilo(pogoji.od);
  const doCene = vStevilo(pogoji.do);
  const aktivniFiltri = FILTRI.filter((f) => pogoji.filtri.includes(f.id));

  const zadetki = oglasi.filter((o) => {
    if (pogoji.vrsta !== 'vse' && o.vrsta !== pogoji.vrsta) return false;
    if (pogoji.prodajalec && o.prodajalec.ime !== pogoji.prodajalec) return false;
    if (!ustrezaKategoriji(o, pogoji)) return false;
    // Cenovni razpon izloči oglase brez cene, razen če je obkljukano »Nedoločena cena«.
    if (o.cena === null) {
      if ((od !== null || doCene !== null) && !pogoji.filtri.includes('nedolocena')) return false;
    } else {
      if (od !== null && o.cena < od) return false;
      if (doCene !== null && o.cena > doCene) return false;
    }
    if (pogoji.foto && !(o.slike?.length > 0)) return false;
    if (!vRadiju(o, pogoji.lokacija)) return false;
    if (!aktivniFiltri.every((f) => f.ustreza(o))) return false;
    return ustrezaPoizvedbi(o, pogoji.q, moznosti);
  });

  return razvrsti(zadetki, pogoji.razvrsti, izhodisceZa(pogoji));
}

/**
 * Iskanje, kot ga vidi uporabnik: če navadno iskanje ne najde ničesar, poskusimo še s
 * ključnimi besedami podkategorij. `poKljucnih` pove, da so zadetki »podobni«.
 */
export function poisciZRazsiritvijo(oglasi, pogoji) {
  const zadetki = poisci(oglasi, pogoji);
  if (zadetki.length || !besede(pogoji.q).length) return { zadetki, poKljucnih: false };
  const razsirjeni = poisci(oglasi, pogoji, { kljucne: true });
  return { zadetki: razsirjeni, poKljucnih: razsirjeni.length > 0 };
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
      // Po datumu PRVE objave – osvežen ali urejen oglas ne skoči na vrh.
      return kopija.sort((a, b) => b.prvaObjava.localeCompare(a.prvaObjava));
  }
}

/** Razpon cene za napis: »200 € – 600 €«, »od 200 €«, »do 600 €«. */
export function opisCene(od, doCene) {
  if (od !== '' && doCene !== '') return `${formatCena(Number(od))} – ${formatCena(Number(doCene))}`;
  if (od !== '') return `od ${formatCena(Number(od))}`;
  return `do ${formatCena(Number(doCene))}`;
}

/**
 * Aktivni pogoji iz URL-ja (brez lokacije): za čipe »Aktivni filtri« in za prazno stanje.
 * `ime` = napis na čipu, `opis` = del povedi v praznem stanju, `odstrani` = sprememba pogojev.
 * `brezCipa` = pogoj ima svoj stalno viden gumb (npr. »Samo s fotografijami«).
 */
export function aktivniPogoji(pogoji) {
  const a = [];
  const pod = pogoji.podkategorije ?? [];
  for (const k of pogoji.kategorije) {
    const ime = najdiKategorijo(k)?.ime ?? k;
    a.push({
      kljuc: `kat:${k}`,
      ime,
      opis: `v kategoriji ${ime}`,
      odstrani: { kategorije: pogoji.kategorije.filter((x) => x !== k), podkategorije: pod.filter((p) => najdiPodkategorijo(p)?.kategorija.id !== k) },
    });
  }
  for (const p of pod) {
    const ime = najdiPodkategorijo(p)?.podkategorija.ime ?? p;
    a.push({ kljuc: `pod:${p}`, ime, opis: `v podkategoriji ${ime}`, odstrani: { podkategorije: pod.filter((x) => x !== p) } });
  }
  if (pogoji.od !== '' || pogoji.do !== '') {
    const ime = opisCene(pogoji.od, pogoji.do);
    a.push({ kljuc: 'cena', ime, opis: `v razponu ${ime}`, odstrani: { od: '', do: '' } });
  }
  if (pogoji.vrsta !== 'prodam') {
    a.push({
      kljuc: 'vrsta',
      ime: pogoji.vrsta === 'kupim' ? 'Samo »kupim«' : 'Prodam in kupim',
      opis: pogoji.vrsta === 'kupim' ? 'med oglasi »kupim«' : 'med oglasi »prodam« in »kupim«',
      odstrani: { vrsta: 'prodam' },
    });
  }
  for (const f of pogoji.filtri) {
    const ime = FILTRI.find((x) => x.id === f)?.ime ?? f;
    a.push({ kljuc: `f:${f}`, ime, opis: `»${ime}«`, odstrani: { filtri: pogoji.filtri.filter((x) => x !== f) } });
  }
  if (pogoji.foto) a.push({ kljuc: 'foto', ime: 'Samo s fotografijami', opis: 's fotografijo', odstrani: { foto: false }, brezCipa: true });
  if (pogoji.prodajalec) {
    a.push({ kljuc: 'prodajalec', ime: `Prodajalec: ${pogoji.prodajalec}`, opis: `prodajalca ${pogoji.prodajalec}`, odstrani: { prodajalec: '' } });
  }
  return a;
}

/** Pogoji brez vseh filtrov iz URL-ja (poizvedba, razvrščanje in lokacija ostanejo). */
export const brezFiltrov = (pogoji) => ({ ...PRIVZETO, q: pogoji.q, razvrsti: pogoji.razvrsti, lokacija: pogoji.lokacija });

/**
 * Prazno stanje (D04): kateri pogoj je »kriv« in kaj ponuditi. Za vsak aktivni pogoj
 * izračuna, koliko oglasov bi bilo brez njega; za lokacijo predlaga naslednjo večjo razdaljo.
 */
export function analizaPraznih(oglasi, pogoji) {
  const prestej = (p) => poisciZRazsiritvijo(oglasi, p).zadetki.length;
  const aktivni = aktivniPogoji(pogoji);
  const predlogi = aktivni
    .map((p) => ({ ...p, stevilo: prestej({ ...pogoji, ...p.odstrani }) }))
    .filter((p) => p.stevilo > 0)
    .sort((a, b) => b.stevilo - a.stevilo);
  const lokacija = pogoji.lokacija && pogoji.lokacija.radijKm !== null ? pogoji.lokacija : null;
  return {
    aktivni,
    predlogi,
    razdalja: lokacija ? naslednjaRazdalja(lokacija, (l) => prestej({ ...pogoji, lokacija: l })) : null,
    steviloBrezFiltrov: aktivni.length ? prestej(brezFiltrov(pogoji)) : 0,
    // Koliko oglasov ima sama poizvedba v vsej Sloveniji (za pojasnilo, kaj je izločilo zadetke).
    steviloZaPoizvedbo: pogoji.q.trim() ? prestej({ ...PRIVZETO, q: pogoji.q }) : null,
  };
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
