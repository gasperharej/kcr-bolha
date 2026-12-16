// Pomožne funkcije za besedilo: primerjava brez šumnikov in slovensko sklanjanje števnikov.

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

/** Razdeli besedilo na normalizirane besede. */
export function besede(besedilo) {
  const n = normaliziraj(besedilo);
  return n ? n.split(' ') : [];
}

/**
 * Slovenska oblika samostalnika ob števniku: 1 znak, 2 znaka, 3 znaki, 5 znakov.
 * `oblike` = [ednina, dvojina, množina (3, 4), rodilnik množine (5+ in 0)].
 */
export function sklanjaj(n, [ena, dve, tri, pet]) {
  const ostanek = Math.abs(n) % 100;
  if (ostanek === 1) return ena;
  if (ostanek === 2) return dve;
  if (ostanek === 3 || ostanek === 4) return tri;
  return pet;
}

// Pogoste oblike. Imenovalnik: »Še 3 znaki«; tožilnik: »Dodajte še 3 znake«, »Prikaži 3 oglase«.
export const ZNAK = ['znak', 'znaka', 'znaki', 'znakov'];
export const ZNAK_TOZILNIK = ['znak', 'znaka', 'znake', 'znakov'];
export const OGLAS = ['oglas', 'oglasa', 'oglasi', 'oglasov'];
export const OGLAS_TOZILNIK = ['oglas', 'oglasa', 'oglase', 'oglasov'];
export const FOTOGRAFIJA = ['fotografija', 'fotografiji', 'fotografije', 'fotografij'];
export const FOTOGRAFIJA_TOZILNIK = ['fotografijo', 'fotografiji', 'fotografije', 'fotografij'];
export const POLJE = ['polje', 'polji', 'polja', 'polj'];

/** "3 znaki", "5 oglasov" … */
export const stevilo = (n, oblike) => `${n} ${sklanjaj(n, oblike)}`;
