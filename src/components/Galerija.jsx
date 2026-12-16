// Galerija fotografij na strani oglasa (Figma D05): velika slika s puščicama, števec
// »1 / 5« in sličice pod njo (največ 4, nato »+N«). Deluje tudi s tipkama ← in →.
// Nadomestno besedilo: »Fotografija 1 od 5: <naslov>«.

import { useState } from 'react';
import { altFotografije } from '../lib/fotografije.js';
import { FOTOGRAFIJA_TOZILNIK, sklanjaj } from '../lib/besedilo.js';
import Fotografija from './Fotografija.jsx';
import Ikona from './Ikona.jsx';

const VIDNIH_SLICIC = 4;

export default function Galerija({ slike, naslov, kategorija }) {
  const [izbrana, setIzbrana] = useState(0);
  // Fotografije z majhno ločljivostjo (npr. 140 px sličice iz Figme) ne raztegnemo
  // čez ves oder, ker bi bile zamegljene.
  const [majhne, setMajhne] = useState({});
  const stevilo = slike.length;

  if (stevilo === 0) {
    return (
      <div className="galerija">
        <div className="galerija__oder">
          <Fotografija src={null} alt={naslov} kategorija={kategorija} className="galerija__slika" velikostIkone={64} />
        </div>
      </div>
    );
  }

  const pojdi = (smer) => setIzbrana((i) => (i + smer + stevilo) % stevilo);

  function tipka(e) {
    if (e.key === 'ArrowRight') pojdi(1);
    if (e.key === 'ArrowLeft') pojdi(-1);
  }

  const prikazane = stevilo > VIDNIH_SLICIC ? slike.slice(0, VIDNIH_SLICIC - 1) : slike;
  const skritih = stevilo - prikazane.length;

  return (
    <section className="galerija" aria-roledescription="galerija" aria-label={`Fotografije: ${naslov}`} onKeyDown={tipka}>
      <div className="galerija__oder">
        <img
          key={slike[izbrana]}
          className={`galerija__slika ${majhne[izbrana] ? 'galerija__slika--majhna' : ''}`}
          onLoad={(e) => {
            const majhna = e.currentTarget.naturalWidth < 400;
            setMajhne((m) => (m[izbrana] === majhna ? m : { ...m, [izbrana]: majhna }));
          }}
          src={slike[izbrana]}
          alt={altFotografije(izbrana, stevilo, naslov)}
        />
        {stevilo > 1 && (
          <>
            <button type="button" className="galerija__puscica galerija__puscica--levo" onClick={() => pojdi(-1)} aria-label="Prejšnja fotografija">
              <Ikona ime="levo" velikost={24} />
            </button>
            <button type="button" className="galerija__puscica galerija__puscica--desno" onClick={() => pojdi(1)} aria-label="Naslednja fotografija">
              <Ikona ime="desno" velikost={24} />
            </button>
            <p className="galerija__stevec" aria-live="polite">
              {izbrana + 1} / {stevilo}
            </p>
          </>
        )}
      </div>

      {stevilo > 1 && (
        <ul className="galerija__slicice">
          {prikazane.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                className="galerija__slicica"
                aria-current={i === izbrana}
                aria-label={`Pokaži fotografijo ${i + 1} od ${stevilo}`}
                onClick={() => setIzbrana(i)}
              >
                <img src={src} alt="" />
              </button>
            </li>
          ))}
          {skritih > 0 && (
            <li>
              <button
                type="button"
                className="galerija__slicica galerija__slicica--vec"
                aria-current={izbrana >= prikazane.length}
                aria-label={`Pokaži še ${skritih} ${sklanjaj(skritih, FOTOGRAFIJA_TOZILNIK)}`}
                onClick={() => setIzbrana(prikazane.length)}
              >
                +{skritih}
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
