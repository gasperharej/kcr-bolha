// Filter lokacije: en filter iz dveh vrednosti, kraja in razdalje.
//
//   lokacija = { kraj: { ime, posta, lat, lon }, radijKm: 5 | 10 | 25 | 50 | null }
//   (v specifikaciji: { place: { name, postcode, lat, lng }, radiusKm })
//
// radijKm === null pomeni »Vsa Slovenija«. Privzeto: Ljubljana, 25 km.
// Razdalja je zračna (haversine) od središča izbranega kraja do središča kraja oglasa.

import { KRAJI } from '../data/kraji.js';
import { normaliziraj } from './besedilo.js';

export const RAZDALJE = [5, 10, 25, 50, null];
export const PRIVZETI_KRAJ = KRAJI.find((k) => k.ime === 'Ljubljana');
export const PRIVZETA_LOKACIJA = Object.freeze({ kraj: PRIVZETI_KRAJ, radijKm: 25 });

const KLJUC = 'kcr-bolha:lokacija';

/** Napis na čipu: »Ljubljana · 25 km« ali »Vsa Slovenija«. */
export function opisLokacije(lokacija) {
  if (!lokacija || lokacija.radijKm === null) return 'Vsa Slovenija';
  return `${lokacija.kraj.ime} · ${lokacija.radijKm} km`;
}

/** Napis za razdaljo na gumbu: »25 km« ali »Vsa Slovenija«. */
export const opisRazdalje = (radijKm) => (radijKm === null ? 'Vsa Slovenija' : `${radijKm} km`);

/** Zračna razdalja v km med dvema točkama { lat, lon } (haversine). */
export function razdaljaKm(a, b) {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Kraj po točnem imenu (ali null). */
export const krajPoImenu = (ime) => KRAJI.find((k) => k.ime === ime) ?? null;

/** Razdalja od izhodišča do kraja oglasa (ali null, če kraja ne poznamo). */
export function razdaljaDoOglasa(oglas, izhodisce) {
  const cilj = krajPoImenu(oglas.kraj);
  if (!izhodisce || !cilj) return null;
  return razdaljaKm(izhodisce, cilj);
}

/** Ali je oglas znotraj izbrane razdalje. Pri »Vsa Slovenija« vedno da. */
export function vRadiju(oglas, lokacija) {
  if (!lokacija || lokacija.radijKm === null) return true;
  const d = razdaljaDoOglasa(oglas, lokacija.kraj);
  return d !== null && d <= lokacija.radijKm;
}

/**
 * Predlogi krajev za vneseno besedilo: ime ali poštna številka, brez razlike med
 * velikimi in malimi črkami ter šumniki (»skofja« najde »Škofja Loka«).
 * Najprej kraji, katerih ime se začne z vnosom, nato tisti, kjer se z vnosom začne
 * katera od besed (»siska« → »Ljubljana Šiška«).
 */
export function predlagajKraje(vnos, najvec = 8) {
  const n = normaliziraj(vnos);
  if (!n) return [];
  if (/^\d+$/.test(n)) {
    return KRAJI.filter((k) => k.posta.startsWith(n))
      .sort((a, b) => a.posta.localeCompare(b.posta) || Number(Boolean(b.vecji)) - Number(Boolean(a.vecji)))
      .slice(0, najvec);
  }
  const tocke = (k) => {
    const ime = normaliziraj(k.ime);
    if (ime === n) return 0;
    if (ime.startsWith(n)) return 1;
    if (ime.split(' ').some((b) => b.startsWith(n))) return 2;
    return null;
  };
  return KRAJI.map((k) => ({ k, t: tocke(k) }))
    .filter((x) => x.t !== null)
    .sort((a, b) => a.t - b.t || a.k.ime.localeCompare(b.k.ime, 'sl'))
    .map((x) => x.k)
    .slice(0, najvec);
}

/** Kraj, ki natanko ustreza vnosu (ime ali enolična poštna številka), ali null. */
export function krajIzVnosa(vnos) {
  const n = normaliziraj(vnos);
  if (!n) return null;
  const poImenu = KRAJI.find((k) => normaliziraj(k.ime) === n);
  if (poImenu) return poImenu;
  if (/^\d{4}$/.test(n)) {
    const s = KRAJI.filter((k) => k.posta === n);
    // 1000 = Ljubljana (četrti imajo isto številko) – izberemo glavni kraj.
    return s.find((k) => k.vecji) ?? s[0] ?? null;
  }
  return null;
}

/** Najbližji kraj s seznama za dane koordinate (npr. iz geolokacije brskalnika). */
export function najblizjiKraj(lat, lon) {
  let najboljsi = null;
  for (const kraj of KRAJI) {
    const d = razdaljaKm({ lat, lon }, kraj);
    // Pri enaki oddaljenosti raje glavni kraj kot četrt.
    if (!najboljsi || d < najboljsi.razdalja - 0.01) najboljsi = { kraj, razdalja: d };
  }
  return najboljsi;
}

/**
 * Naslednja večja razdalja, pri kateri je vsaj en zadetek (za predlog ob 0 zadetkih).
 * `steviloZa(lokacija)` vrne število zadetkov za dano lokacijo. Vrne { radijKm, stevilo } ali null.
 */
export function naslednjaRazdalja(lokacija, steviloZa) {
  const i = RAZDALJE.indexOf(lokacija.radijKm);
  for (const radijKm of RAZDALJE.slice(i + 1)) {
    const stevilo = steviloZa({ ...lokacija, radijKm });
    if (stevilo > 0) return { radijKm, stevilo };
  }
  return null;
}

/** Shranjena lokacija iz prejšnjega obiska ali privzeta. */
export function preberiLokacijo() {
  try {
    const s = JSON.parse(localStorage.getItem(KLJUC) ?? 'null');
    const kraj = s && krajPoImenu(s.kraj);
    if (kraj && RAZDALJE.includes(s.radijKm)) return { kraj, radijKm: s.radijKm };
  } catch {
    /* pokvarjen zapis – uporabimo privzeto */
  }
  return PRIVZETA_LOKACIJA;
}

/** Shrani lokacijo za naslednji obisk (samo ime kraja in razdaljo). */
export function shraniLokacijo(lokacija) {
  try {
    localStorage.setItem(KLJUC, JSON.stringify({ kraj: lokacija.kraj.ime, radijKm: lokacija.radijKm }));
  } catch {
    /* zasebni način brskalnika – lokacija velja do zaprtja strani */
  }
}

export function pozabiLokacijo() {
  try {
    localStorage.removeItem(KLJUC);
  } catch {
    /* ni pomembno */
  }
}
