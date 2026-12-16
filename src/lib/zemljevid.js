// Projekcija za predogled lokacije: ekvidistantna projekcija okoli središča Slovenije.
// Enote so kilometri, zato je krog s polmerom r km na zemljevidu res velik r km
// (napaka na območju Slovenije je pod 1 %). Isto projekcijo uporablja skripta,
// ki je ustvarila data/slovenija-obris.js.

import { OKVIR_SLOVENIJE } from '../data/slovenija-obris.js';

const LAT0 = 46.15;
const LON0 = 14.99;
const KX = 111.32 * Math.cos((LAT0 * Math.PI) / 180);
const KY = 110.574;

/** { lat, lon } → [x, y] v km (y narašča proti jugu, kot v SVG). */
export function projekcija({ lat, lon }) {
  return [(lon - LON0) * KX, (LAT0 - lat) * KY];
}

/**
 * Pogled (viewBox), ki zajame krog z rezervo, v razmerju stranic `razmerje` (širina / višina).
 * Brez polmera (»Vsa Slovenija«) zajame celo državo.
 */
export function pogledZa(kraj, radijKm, razmerje = 16 / 10) {
  let [x0, y0, x1, y1] = OKVIR_SLOVENIJE;
  if (radijKm !== null && kraj) {
    const [cx, cy] = projekcija(kraj);
    const r = radijKm * 1.18;
    [x0, y0, x1, y1] = [cx - r, cy - r, cx + r, cy + r];
  } else {
    const rob = 6;
    [x0, y0, x1, y1] = [x0 - rob, y0 - rob, x1 + rob, y1 + rob];
  }
  let w = x1 - x0;
  let h = y1 - y0;
  // Razširimo krajšo stranico, da pogled ustreza razmerju okvirja (krog ostane cel).
  if (w / h < razmerje) {
    const nw = h * razmerje;
    x0 -= (nw - w) / 2;
    w = nw;
  } else {
    const nh = w / razmerje;
    y0 -= (nh - h) / 2;
    h = nh;
  }
  return [x0, y0, w, h];
}
