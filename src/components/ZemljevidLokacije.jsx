// Predogled lokacije v oknu »Lokacija«: obris Slovenije, kraji s seznama, žebljiček na
// izbranem kraju in krog z RESNIČNIM polmerom. Ob vsaki spremembi se pogled prilagodi
// krogu (pri »Vsa Slovenija« pokaže celo državo brez kroga). Zemljevid je samo
// predogled – vrednost se nastavi s krajem in razdaljo. Deluje brez omrežja.
// Kraji v krogu so polni, ostali prazni: tako je vidno, kaj razdalja res zajame.

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { KRAJI } from '../data/kraji.js';
import { SLOVENIJA, SOSEDE } from '../data/slovenija-obris.js';
import { stevilo } from '../lib/besedilo.js';
import { razdaljaKm } from '../lib/lokacija.js';
import { pogledZa, projekcija } from '../lib/zemljevid.js';

const RAZMERJE = 16 / 10;
const TOCKE = KRAJI.map((k) => ({ kraj: k, xy: projekcija(k) }));

/** Pogled se ob spremembi gladko premakne (razen pri »zmanjšanem gibanju«). */
function useAnimiranPogled(cilj) {
  const [pogled, setPogled] = useState(cilj);
  const trenutni = useRef(cilj);
  const kljuc = cilj.map((n) => n.toFixed(3)).join(',');

  useEffect(() => {
    const zacetek = trenutni.current;
    const brezGibanja = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (brezGibanja) {
      trenutni.current = cilj;
      setPogled(cilj);
      return undefined;
    }
    let t0 = null;
    let okvir;
    const korak = (t) => {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / 320);
      const e = 1 - (1 - p) ** 3;
      const v = zacetek.map((z, i) => z + (cilj[i] - z) * e);
      trenutni.current = v;
      setPogled(v);
      if (p < 1) okvir = requestAnimationFrame(korak);
    };
    okvir = requestAnimationFrame(korak);
    return () => cancelAnimationFrame(okvir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kljuc]);

  return pogled;
}

const sekata = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

export default function ZemljevidLokacije({ kraj, radijKm }) {
  const id = useId();
  const okvir = useRef(null);
  const [sirinaPx, setSirinaPx] = useState(480);

  useLayoutEffect(() => {
    const el = okvir.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const opazovalec = new ResizeObserver(([vnos]) => setSirinaPx(vnos.contentRect.width || 480));
    opazovalec.observe(el);
    return () => opazovalec.disconnect();
  }, []);

  const cilj = useMemo(() => pogledZa(kraj, radijKm, RAZMERJE), [kraj, radijKm]);
  const [vx, vy, vw, vh] = useAnimiranPogled(cilj);
  const px = vw / sirinaPx; // koliko km je en piksel
  const [cx, cy] = projekcija(kraj);
  const vsaSlovenija = radijKm === null;

  // Kraji v pogledu, napisi brez prekrivanja (najprej izbrani kraj, nato večja mesta in bližnji kraji).
  const { pike, napisi, vKrogu } = useMemo(() => {
    const vidni = TOCKE.filter(({ xy: [x, y] }) => x >= vx - 4 * px && x <= vx + vw + 4 * px && y >= vy - 4 * px && y <= vy + vh + 4 * px);
    const pike = vidni.map((t) => ({ ...t, notri: vsaSlovenija || razdaljaKm(kraj, t.kraj) <= radijKm }));
    const fs = 12 * px;
    const zasedeno = [
      [cx - 12 * px, cy - 30 * px, 24 * px, 32 * px], // žebljiček
    ];
    if (!vsaSlovenija) zasedeno.push([cx + 2 * px, cy, 46 * px, radijKm]); // napis polmera ob navpični črti
    const napisi = [];
    const vrstniRed = [...pike].sort(
      (a, b) =>
        Number(b.kraj.ime === kraj.ime) - Number(a.kraj.ime === kraj.ime) ||
        Number(Boolean(b.kraj.vecji)) - Number(Boolean(a.kraj.vecji)) ||
        Math.hypot(a.xy[0] - cx, a.xy[1] - cy) - Math.hypot(b.xy[0] - cx, b.xy[1] - cy),
    );
    for (const p of vrstniRed) {
      if (napisi.length >= 14) break;
      const izbran = p.kraj.ime === kraj.ime;
      const velikost = izbran ? 14 * px : fs;
      const w = p.kraj.ime.length * velikost * 0.58;
      const h = velikost * 1.1;
      const [x, y] = p.xy;
      const moznosti = izbran
        ? [[x + 12 * px, y - 22 * px - h / 2], [x - 12 * px - w, y - 22 * px - h / 2]]
        : [[x + 7 * px, y - h / 2], [x - 7 * px - w, y - h / 2], [x - w / 2, y - 8 * px - h]];
      for (const [bx, by] of moznosti) {
        const skatla = [bx, by, w, h];
        const vPogledu = bx >= vx && by >= vy && bx + w <= vx + vw && by + h <= vy + vh;
        if (vPogledu && !zasedeno.some((z) => sekata(z, skatla))) {
          zasedeno.push(skatla);
          napisi.push({ ime: p.kraj.ime, x: bx, y: by + h * 0.8, velikost, izbran, notri: p.notri });
          break;
        }
      }
    }
    return { pike, napisi, vKrogu: pike.filter((p) => p.notri).length };
  }, [vx, vy, vw, vh, px, cx, cy, kraj, radijKm, vsaSlovenija]);

  const opis = vsaSlovenija
    ? 'Predogled: vsa Slovenija, brez omejitve razdalje.'
    : `Predogled: krog s polmerom ${radijKm} km okoli kraja ${kraj.ime}.`;

  return (
    <div className="zemljevid" ref={okvir}>
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-labelledby={`${id}-opis`} preserveAspectRatio="xMidYMid meet">
        <title id={`${id}-opis`}>{opis}</title>
        <rect x={vx - vw} y={vy - vh} width={vw * 3} height={vh * 3} className="zemljevid__morje" />
        <path d={SOSEDE} className="zemljevid__sosede" />
        <path d={SLOVENIJA} className="zemljevid__slovenija" />
        {!vsaSlovenija && (
          <>
            <circle cx={cx} cy={cy} r={radijKm} className="zemljevid__krog" />
            <line x1={cx} y1={cy} x2={cx} y2={cy + radijKm} className="zemljevid__polmer" />
            <text x={cx + 6 * px} y={cy + radijKm / 2 + 4 * px} fontSize={12 * px} strokeWidth={3 * px} className="zemljevid__napis zemljevid__napis--polmer">
              {radijKm} km
            </text>
          </>
        )}
        {pike.map((p) => (
          <circle
            key={p.kraj.ime}
            cx={p.xy[0]}
            cy={p.xy[1]}
            r={(p.kraj.vecji ? 4 : 3) * px}
            className={p.notri ? 'zemljevid__kraj zemljevid__kraj--notri' : 'zemljevid__kraj'}
          />
        ))}
        {napisi.map((n) => (
          <text
            key={n.ime}
            x={n.x}
            y={n.y}
            fontSize={n.velikost}
            strokeWidth={3 * px}
            className={`zemljevid__napis ${n.izbran ? 'zemljevid__napis--izbran' : ''} ${n.notri ? '' : 'zemljevid__napis--zunaj'}`}
          >
            {n.ime}
          </text>
        ))}
        <g transform={`translate(${cx} ${cy}) scale(${px})`} className="zemljevid__zebljicek">
          <path d="M0 0C-2-6-11-12-11-21A11 11 0 1 1 11-21C11-12 2-6 0 0Z" />
          <circle cx="0" cy="-21" r="4.2" />
        </g>
      </svg>
      <p className="zemljevid__legenda" aria-hidden="true">
        {vsaSlovenija ? (
          'Vsa Slovenija'
        ) : (
          <>
            <span className="zemljevid__znak zemljevid__znak--notri" /> v krogu: {stevilo(vKrogu, ['kraj', 'kraja', 'kraji', 'krajev'])} s seznama
          </>
        )}
      </p>
    </div>
  );
}
