// Lokalna shramba prototipa (localStorage): oglasi, ki jih objavi uporabnik,
// in poslana sporočila. »Ponastavi prototip« vse to pobriše – med testiranjem
// uporabnosti tako vsak udeleženec začne z enakim stanjem.

import { OGLASI } from '../data/oglasi.js';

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

export function najdiOglas(id) {
  return vsiOglasi().find((o) => o.id === id) ?? null;
}

/** Shrani nov oglas. Vrne false, če ga ni bilo mogoče shraniti. */
export function shraniOglas(oglas) {
  return zapisi(KLJUC_OGLASI, [oglas, ...mojiOglasi()]);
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

/** Pobriše vse, kar je uporabnik ustvaril med testom. */
export function ponastavi() {
  localStorage.removeItem(KLJUC_OGLASI);
  localStorage.removeItem(KLJUC_SPOROCILA);
  sessionStorage.clear();
}
