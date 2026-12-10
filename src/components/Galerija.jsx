// Galerija fotografij na strani oglasa (Figma: result): velika slika s puščicama
// in sličice pod njo. Izbrana sličica ima moder okvir. Deluje tudi s tipkama ← in →.

import { useState } from 'react';
import Fotografija from './Fotografija.jsx';
import Ikona from './Ikona.jsx';

export default function Galerija({ slike, naslov }) {
  const [izbrana, setIzbrana] = useState(0);
  // Fotografije z majhno ločljivostjo (npr. 140 px sličice iz Figme) ne raztegnemo
  // čez ves oder, ker bi bile zamegljene.
  const [majhne, setMajhne] = useState({});
  const stevilo = slike.length;

  if (stevilo === 0) {
    return (
      <div className="galerija">
        <div className="galerija__oder">
          <Fotografija src={null} alt={naslov} className="galerija__slika" />
        </div>
      </div>
    );
  }

  const pojdi = (smer) => setIzbrana((i) => (i + smer + stevilo) % stevilo);

  function tipka(e) {
    if (e.key === 'ArrowRight') pojdi(1);
    if (e.key === 'ArrowLeft') pojdi(-1);
  }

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
          alt={`${naslov} – fotografija ${izbrana + 1} od ${stevilo}`}
        />
        {stevilo > 1 && (
          <>
            <button type="button" className="galerija__puscica galerija__puscica--levo" onClick={() => pojdi(-1)} aria-label="Prejšnja fotografija">
              <Ikona ime="levo" velikost={30} />
            </button>
            <button type="button" className="galerija__puscica galerija__puscica--desno" onClick={() => pojdi(1)} aria-label="Naslednja fotografija">
              <Ikona ime="desno" velikost={30} />
            </button>
            <p className="galerija__stevec" aria-live="polite">
              {izbrana + 1} / {stevilo}
            </p>
          </>
        )}
      </div>

      {stevilo > 1 && (
        <ul className="galerija__slicice">
          {slike.map((src, i) => (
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
        </ul>
      )}
    </section>
  );
}
