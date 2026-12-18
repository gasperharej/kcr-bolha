// Lokalna shramba prototipa (localStorage): oglasi, ki jih objavi uporabnik,
// in poslana sporočila. »Ponastavi prototip« vse to pobriše – med testiranjem
// uporabnosti tako vsak udeleženec začne z enakim stanjem.

import { OGLASI } from '../data/oglasi.js';
import { pozabiLokacijo } from './lokacija.js';

const KLJUC_OGLASI = 'kcr-bolha:moji-oglasi';
const KLJUC_SPOROCILA = 'kcr-bolha:sporocila';

function preberi(kljuc) {
  try {
    return JSON.parse(localStorage.getItem(kljuc)) ?? [];
  } catch {
    return [];
  }
}

function zapisi(kljuc, vrednost) {
  try {
    localStorage.setItem(kljuc, JSON.stringify(vrednost));
    return true;
  } catch {
    // npr. prevelike fotografije ali zasebni način brskalnika
    return false;
  }
}

/** Oglasi, ki jih je objavil uporabnik prototipa. */
export function mojiOglasi() {
  return preberi(KLJUC_OGLASI);
}

/** Vsi oglasi: najprej uporabnikovi, nato testni. */
export function vsiOglasi() {
  return [...mojiOglasi(), ...OGLASI];
}

/**
 * Oglasi za začetno stran. Asinhrono, ker bi jih prava aplikacija naložila s strežnika;
 * stran zato pozna stanja »nalaganje« in »napaka«. `simuliraj` ('nalaganje' | 'napaka')
 * omogoča, da ta stanja preverimo (npr. #/?simuliraj=napaka).
 */
export function naloziOglase({ simuliraj } = {}) {
  return new Promise((resolve, reject) => {
    if (simuliraj === 'nalaganje') return; // ostane v stanju nalaganja
    setTimeout(() => {
      if (simuliraj === 'napaka') reject(new Error('Oglasov ni bilo mogoče naložiti.'));
      else resolve(vsiOglasi());
    }, 0);
  });
}

export function najdiOglas(id) {
  return vsiOglasi().find((o) => o.id === id) ?? null;
}

export const jeMojOglas = (id) => mojiOglasi().some((o) => o.id === id);

/** Shrani nov oglas. Vrne false, če ga ni bilo mogoče shraniti. */
export function shraniOglas(oglas) {
  return zapisi(KLJUC_OGLASI, [oglas, ...mojiOglasi()]);
}

/**
 * Posodobi uporabnikov oglas (npr. doda fotografije). Datum prve objave ostane enak,
 * zato urejen oglas ne skoči na vrh seznama »Nazadnje dodano«.
 */
export function posodobiOglas(id, spremembe) {
  const oglasi = mojiOglasi();
  if (!oglasi.some((o) => o.id === id)) return false;
  return zapisi(
    KLJUC_OGLASI,
    oglasi.map((o) => (o.id === id ? { ...o, ...spremembe, id: o.id, prvaObjava: o.prvaObjava } : o)),
  );
}

/** Ustvari novo 8-mestno šifro oglasa, ki še ne obstaja. */
export function novaSifra() {
  const obstojece = new Set(vsiOglasi().map((o) => o.id));
  let id;
  do {
    id = String(17000000 + Math.floor(Math.random() * 999999));
  } while (obstojece.has(id));
  return id;
}

export function poslanaSporocila() {
  return preberi(KLJUC_SPOROCILA);
}

export function shraniSporocilo(sporocilo) {
  return zapisi(KLJUC_SPOROCILA, [...poslanaSporocila(), sporocilo]);
}

/** Pobriše vse, kar je uporabnik ustvaril med testom (tudi izbrano lokacijo). */
export function ponastavi() {
  localStorage.removeItem(KLJUC_OGLASI);
  localStorage.removeItem(KLJUC_SPOROCILA);
  pozabiLokacijo();
  sessionStorage.clear();
}

// Osnutek oglasa (sessionStorage), da se vneseni podatki ob osvežitvi strani ne izgubijo.
const KLJUC_OSNUTEK = 'kcr-bolha:osnutek';

export function preberiOsnutek() {
  try {
    return JSON.parse(sessionStorage.getItem(KLJUC_OSNUTEK) ?? 'null');
  } catch {
    return null;
  }
}

export function shraniOsnutek(osnutek) {
  try {
    sessionStorage.setItem(KLJUC_OSNUTEK, JSON.stringify(osnutek));
  } catch {
    // Fotografije so morda prevelike za sessionStorage: shranimo vsaj besedilo.
    try {
      sessionStorage.setItem(KLJUC_OSNUTEK, JSON.stringify({ ...osnutek, slike: [] }));
    } catch {
      /* ni kritično – obrazec ima podatke še vedno v pomnilniku */
    }
  }
}

export function pozabiOsnutek() {
  sessionStorage.removeItem(KLJUC_OSNUTEK);
}

/** Ali je uporabnik v obrazec za objavo že kaj vnesel. */
export function osnutekImaPodatke() {
  const o = preberiOsnutek();
  return Boolean(o && (o.naslov || o.opis || o.podkategorija || o.cena || o.kraj || o.slike?.length));
}
