// Oblikovanje cen, datumov in drugih prikazanih vrednosti.

const stevilo = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 2 });

/** 90 -> "90 €", 39000 -> "39.000 €", 0 -> "Podarim", null -> "Po dogovoru" */
export function formatCena(cena) {
  if (cena === null || cena === undefined) return 'Po dogovoru';
  if (cena === 0) return 'Podarim';
  return `${stevilo.format(cena)} €`;
}

/** "2026-10-18" -> "18.10.2026" (zapis kot v Figmi). */
export function formatDatum(iso) {
  if (!iso) return '';
  const [l, m, d] = iso.split('-').map(Number);
  return `${d}.${m}.${l}`;
}

/** Današnji datum v obliki ISO (lokalni čas). */
export function danes() {
  const d = new Date();
  const dd = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
}

export const STANJA = {
  novo: 'Novo',
  rabljeno: 'Rabljeno',
  drugo: 'Drugo (npr. za dele)',
};

/** Začetnici za avatar: "Joze_Potrebujes33" -> "JP" */
export function zacetnici(ime) {
  const deli = ime.split(/[_\s.-]+/).filter(Boolean);
  return ((deli[0]?.[0] ?? '') + (deli[1]?.[0] ?? '')).toUpperCase() || '?';
}

/** Pravilna slovenska dvojina/množina: 1 oglas, 2 oglasa, 3 oglasi, 5 oglasov. */
export function steviloOglasov(n) {
  const mod = n % 100;
  if (mod === 1) return `${n} oglas`;
  if (mod === 2) return `${n} oglasa`;
  if (mod === 3 || mod === 4) return `${n} oglasi`;
  return `${n} oglasov`;
}
