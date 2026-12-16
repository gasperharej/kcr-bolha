// Obdelava fotografij pri objavi oglasa: branje datoteke z napredkom, pomanjšanje
// na največ 800 px (da gre oglas v localStorage) in namigi za posnetke po kategoriji.

import { najdiPodkategorijo } from '../data/kategorije.js';

export const NAJVEC_SLIK = 10;
const NAJVEC_PX = 800;

/** Platno pretvori v JPEG data URL, pomanjšan na največ 800 px. */
export function pomanjsajPlatno(vir, sirina, visina) {
  const faktor = Math.min(1, NAJVEC_PX / Math.max(sirina, visina));
  const platno = document.createElement('canvas');
  platno.width = Math.round(sirina * faktor);
  platno.height = Math.round(visina * faktor);
  platno.getContext('2d').drawImage(vir, 0, 0, platno.width, platno.height);
  return platno.toDataURL('image/jpeg', 0.8);
}

const JE_SLIKA = /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i;

/**
 * Prebere in pomanjša fotografijo. `naNapredek(0–100)` sporoča napredek nalaganja.
 * Ob napaki vrne razumljivo sporočilo (ostali podatki obrazca ostanejo).
 */
export function obdelajFotografijo(datoteka, naNapredek = () => {}) {
  return new Promise((resolve, reject) => {
    if (!datoteka.type.startsWith('image/') && !JE_SLIKA.test(datoteka.name)) {
      // Ponovni poskus tu ne pomaga, zato obrazec ne ponudi »Poskusi znova«.
      reject(Object.assign(new Error('Datoteka ni fotografija. Izberite sliko JPG, PNG ali WebP.'), { ponovljivo: false }));
      return;
    }
    const bralnik = new FileReader();
    bralnik.onprogress = (e) => {
      if (e.lengthComputable) naNapredek(Math.round((e.loaded / e.total) * 80));
    };
    bralnik.onerror = () => reject(new Error('Datoteke ni bilo mogoče prebrati.'));
    bralnik.onload = () => {
      naNapredek(85);
      const slika = new Image();
      slika.onload = () => {
        try {
          const rezultat = pomanjsajPlatno(slika, slika.naturalWidth, slika.naturalHeight);
          naNapredek(100);
          resolve(rezultat);
        } catch {
          reject(new Error('Fotografije ni bilo mogoče pripraviti.'));
        }
      };
      slika.onerror = () => reject(new Error('Fotografije ni bilo mogoče odpreti. Izberite drugo datoteko ali poskusite znova.'));
      slika.src = bralnik.result;
    };
    bralnik.readAsDataURL(datoteka);
  });
}

// Neobvezni namigi za posnetke, prilagojeni kategoriji.
const NAMIGI = {
  privzeto: ['Spredaj', 'Zadaj', 'Napake'],
  'mobilni-telefoni': ['Zaslon spredaj', 'Hrbtna stran', 'Praske in napake'],
  racunalniki: ['Spredaj (prižgan)', 'Priključki', 'Napake'],
  elektronika: ['Spredaj', 'Zadaj in priključki', 'Napake'],
  kolesa: ['Celo kolo s strani', 'Pogon in zavore', 'Napake'],
  sport: ['Spredaj', 'Zadaj', 'Obraba in napake'],
  avtomobili: ['Spredaj', 'Zadaj', 'Notranjost', 'Napake'],
  vozila: ['Spredaj', 'Zadaj', 'Napake'],
  oblacila: ['Spredaj', 'Zadaj', 'Etiketa z velikostjo', 'Napake'],
  dom: ['Celoten predmet', 'Podrobnost', 'Napake'],
  drugo: ['Spredaj', 'Zadaj', 'Napake'],
};

/** Namigi za posnetke glede na podkategorijo (ali privzeti, če še ni izbrana). */
export function namigiPosnetkov(podkategorijaId) {
  const kat = najdiPodkategorijo(podkategorijaId);
  if (!kat) return NAMIGI.privzeto;
  return NAMIGI[kat.podkategorija.id] ?? NAMIGI[kat.kategorija.id] ?? NAMIGI.privzeto;
}

/** Nadomestno besedilo fotografije: »Fotografija 1 od 4: iPhone 14«. */
export const altFotografije = (i, skupaj, naslov) => `Fotografija ${i + 1} od ${skupaj}: ${naslov || 'vaš oglas'}`;
