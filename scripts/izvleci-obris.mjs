// Uporaba (iz korena repozitorija):
//   npm i --no-save world-atlas@2 topojson-client@3 && node scripts/izvleci-obris.mjs
//
// Izvleče obris Slovenije in sosednjih držav (Natural Earth 1:10m prek world-atlas),
// jih projicira v km (ekvidistantna projekcija okoli središča Slovenije), poenostavi
// in zapiše kot SVG poti.
import fs from 'node:fs';
import { feature } from 'topojson-client';

const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json', 'utf8'));
const drzave = feature(topo, topo.objects.countries).features;
const LAT0 = 46.15, LON0 = 14.99;
const KX = 111.32 * Math.cos((LAT0 * Math.PI) / 180), KY = 110.574;
const proj = ([lon, lat]) => [(lon - LON0) * KX, (LAT0 - lat) * KY];

// okvir okoli Slovenije (v km) z rezervo za zemljevid
const SI = drzave.find((f) => f.id === '705');
function obroci(f) {
  const g = f.geometry;
  return g.type === 'Polygon' ? g.coordinates : g.coordinates.flat();
}
const siTocke = obroci(SI).flat().map(proj);
const minX = Math.min(...siTocke.map((p) => p[0])), maxX = Math.max(...siTocke.map((p) => p[0]));
const minY = Math.min(...siTocke.map((p) => p[1])), maxY = Math.max(...siTocke.map((p) => p[1]));
console.error('SI bbox km', minX, maxX, minY, maxY);
const REZ = 130;
const okvir = [minX - REZ, minY - REZ, maxX + REZ, maxY + REZ];

function dp(tocke, tol) {
  if (tocke.length < 3) return tocke;
  const [a, b] = [tocke[0], tocke[tocke.length - 1]];
  let maxD = -1, idx = 0;
  for (let i = 1; i < tocke.length - 1; i++) {
    const p = tocke[i];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1e-9;
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD <= tol) return [a, b];
  return [...dp(tocke.slice(0, idx + 1), tol).slice(0, -1), ...dp(tocke.slice(idx), tol)];
}

// Zaprt obroč: razdelimo ga na točki, najbolj oddaljeni od prve, in poenostavimo oba dela.
function dpObroc(t, tol) {
  if (t.length > 1 && t[0][0] === t[t.length - 1][0] && t[0][1] === t[t.length - 1][1]) t = t.slice(0, -1);
  let idx = 0, maxD = -1;
  t.forEach((p, i) => { const d = Math.hypot(p[0] - t[0][0], p[1] - t[0][1]); if (d > maxD) { maxD = d; idx = i; } });
  const a = dp(t.slice(0, idx + 1), tol);
  const b = dp([...t.slice(idx), t[0]], tol);
  return [...a.slice(0, -1), ...b.slice(0, -1)];
}

// Sutherland–Hodgman: obreže mnogokotnik na pravokotnik
function obrezi(poly, [x0, y0, x1, y1]) {
  const robovi = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [(p) => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]],
  ];
  let izhod = poly;
  for (const [znotraj, presek] of robovi) {
    const vhod = izhod;
    izhod = [];
    for (let i = 0; i < vhod.length; i++) {
      const cur = vhod[i], prev = vhod[(i + vhod.length - 1) % vhod.length];
      if (znotraj(cur)) {
        if (!znotraj(prev)) izhod.push(presek(prev, cur));
        izhod.push(cur);
      } else if (znotraj(prev)) izhod.push(presek(prev, cur));
    }
    if (!izhod.length) break;
  }
  return izhod;
}

const f1 = (n) => (Math.round(n * 10) / 10).toString();
function pot(f, tol, obreziNa) {
  let deli = [];
  for (const obroc of obroci(f)) {
    let t = obroc.map(proj);
    if (obreziNa) t = obrezi(t, obreziNa);
    if (t.length < 3) continue;
    t = dpObroc(t, tol);
    if (t.length < 3) continue;
    deli.push('M' + t.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z');
  }
  return deli.join('');
}

const slovenija = pot(SI, 0.35);
const sosede = ['380', '040', '348', '191', '070', '705'].filter((id) => id !== '705')
  .map((id) => drzave.find((f) => f.id === id))
  .filter(Boolean)
  .map((f) => pot(f, 0.8, okvir))
  .filter(Boolean)
  .join('');

const izhod = `// Obris Slovenije in sosednjih držav za predogled lokacije (komponenta ZemljevidLokacije).
// Vir: Natural Earth 1:10m (javna domena) prek paketa world-atlas (ISC).
// Koordinate so že projicirane v kilometre (ekvidistantna projekcija okoli
// ${LAT0}° N, ${LON0}° E, enako kot projekcija() v lib/zemljevid.js), poenostavljene
// na ~0,35 km. Ustvarjeno s skripto scripts/izvleci-obris.mjs, ročno ne urejaj.

export const OKVIR_SLOVENIJE = [${[minX, minY, maxX, maxY].map(f1).join(', ')}];
export const OKVIR_ZEMLJEVIDA = [${okvir.map(f1).join(', ')}];
export const SLOVENIJA = '${slovenija}';
export const SOSEDE = '${sosede}';
`;
fs.writeFileSync('src/data/slovenija-obris.js', izhod);
console.error('velikost', izhod.length, 'SI tock', slovenija.split('L').length);
