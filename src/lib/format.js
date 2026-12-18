// Oblikovanje cen, datumov in drugih prikazanih vrednosti.

import { OGLAS, sklanjaj } from './besedilo.js';

const stevilo = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 2 });

/** 90 -> "90 €", 39000 -> "39.000 €", 0 -> "Podarim", null -> "Po dogovoru" */
export function formatCena(cena) {
  if (cena === null || cena === undefined) return 'Po dogovoru';
  if (cena === 0) return 'Podarim';
  return `${stevilo.format(cena)} €`;
}

/** "2026-10-18" -> "18. 10. 2026" (slovenski zapis, kot v Figmi). */
export function formatDatum(iso) {
  if (!iso) return '';
  const [l, m, d] = iso.split('-').map(Number);
  return `${d}. ${m}. ${l}`;
}

/** Današnji datum v obliki ISO (lokalni čas). */
export function danes() {
  const d = new Date();
  const dd = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`;
}

/** "pred 38 dnevi", "pred 2 dnevoma", "včeraj", "danes" (glede na `danesIso`). */
export function relativniCas(iso, danesIso = danes()) {
  if (!iso) return '';
  const dni = Math.round((Date.parse(danesIso) - Date.parse(iso)) / 86400000);
  if (dni <= 0) return 'danes';
  if (dni === 1) return 'včeraj';
  if (dni < 60) return `pred ${dni} ${sklanjaj(dni, ['dnevom', 'dnevoma', 'dnevi', 'dnevi'])}`;
  const mesecev = Math.round(dni / 30);
  return `pred ${mesecev} ${sklanjaj(mesecev, ['mesecem', 'mesecema', 'meseci', 'meseci'])}`;
}

export const STANJA = {
  novo: 'Novo',
  rabljeno: 'Rabljeno',
  drugo: 'Za dele',
};

/** Začetnici za avatar: "Joze_Potrebujes33" -> "JP" */
export function zacetnici(ime) {
  const deli = ime.split(/[_\s.-]+/).filter(Boolean);
  return ((deli[0]?.[0] ?? '') + (deli[1]?.[0] ?? '')).toUpperCase() || '?';
}

/** Pravilna slovenska dvojina/množina: 1 oglas, 2 oglasa, 3 oglasi, 5 oglasov. */
export function steviloOglasov(n) {
  return `${n} ${sklanjaj(n, OGLAS)}`;
}

/** Prvi stavek opisa za vrstico na kartici: »Rabljeno · zelo dobro ohranjen …«. */
export function kratekOpis(opis = '') {
  const prvi = opis.split(/(?<=[.!?])\s|\n/)[0]?.trim() ?? '';
  return prvi.replace(/[.!]$/, '');
}

/** Vnos cene -> število: »450«, »450,50«, »1.200«, »1 200 €«; null, če vnos ni število. */
export function preberiCeno(vnos) {
  let s = String(vnos).replace(/[\s€]/g, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Number(s);
}
