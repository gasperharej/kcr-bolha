// Kartica oglasa (Figma: Oglas/Vrstica, D03). Ista kartica je na seznamu rezultatov,
// v razdelku »Nazadnje dodano« in v predogledu pred objavo.
//   postavitev="vrstica": fotografija levo, naslov, cena, stanje, kraj, datumi (seznam)
//   postavitev="mreza":   fotografija zgoraj, naslov, cena, kraj (začetna stran)
// Vsaka kartica ima naslovno fotografijo v enakem razmerju (4 : 3); brez fotografije
// je nevtralna ikona kategorije. Cela kartica je ENA povezava (naslov, raztegnjen čez kartico).
// Raziskava: na seznamu želi 19/19 videti ceno, 15/19 fotografijo, 13/19 lokacijo.

import { Link, useLocation } from 'react-router-dom';
import { altFotografije } from '../lib/fotografije.js';
import { formatCena, formatDatum, kratekOpis, STANJA } from '../lib/format.js';
import Fotografija from './Fotografija.jsx';
import Ikona from './Ikona.jsx';

// Na kartici označimo samo »Kupim«; pri podarjenih je »Podarim« že namesto cene (zeleno).
export function ZnackaVrste({ vrsta }) {
  if (vrsta === 'kupim') return <span className="znacka znacka--kupim">Kupim</span>;
  return null;
}

export default function KarticaOglasa({ oglas, razdalja = null, postavitev = 'vrstica', povezava = true, naslovniNivo = 'h2' }) {
  const lokacija = useLocation();
  // Pot nazaj na te rezultate (za drobtine na strani oglasa).
  const nazaj = lokacija.pathname + lokacija.search;
  const naslovId = `oglas-${oglas.id}-naslov`;
  const Naslov = naslovniNivo;
  const steviloSlik = oglas.slike?.length ?? 0;

  const naslovBesedilo = (
    <>
      <ZnackaVrste vrsta={oglas.vrsta} />
      {oglas.naslov || <span className="kartica__prazen-naslov">Naslov oglasa</span>}
    </>
  );

  const kraj = (
    <span className="kartica__vrstica">
      <Ikona ime="lokacija" velikost={16} />
      <span>
        <span className="vidno-skrito">Lokacija: </span>
        {oglas.kraj || '—'}
        {razdalja !== null && <span className="kartica__razdalja"> · {razdalja < 1 ? 'manj kot 1 km' : `${Math.round(razdalja)} km`}</span>}
      </span>
    </span>
  );

  return (
    <article className={`kartica kartica--${postavitev}`} aria-labelledby={naslovId}>
      <Fotografija
        src={oglas.slike?.[0]}
        alt={steviloSlik ? altFotografije(0, steviloSlik, oglas.naslov) : ''}
        kategorija={oglas.kategorija}
        className="kartica__slika"
        velikostIkone={postavitev === 'mreza' ? 36 : 40}
      />
      <div className="kartica__vsebina">
        <div className="kartica__zgoraj">
          <Naslov className="kartica__naslov" id={naslovId}>
            {povezava ? (
              <Link to={`/oglas/${oglas.id}`} state={{ nazaj }} className="kartica__povezava">
                {naslovBesedilo}
              </Link>
            ) : (
              naslovBesedilo
            )}
          </Naslov>
          <p className={`kartica__cena ${oglas.cena === null || oglas.cena === undefined ? 'kartica__cena--brez' : ''} ${oglas.cena === 0 ? 'kartica__cena--podarim' : ''}`}>
            <span className="vidno-skrito">Cena: </span>
            {oglas.cena === undefined ? '— €' : formatCena(oglas.cena)}
          </p>
        </div>

        {postavitev === 'mreza' ? (
          <p className="kartica__podatki">{kraj}</p>
        ) : (
          <>
            <p className="kartica__opis">
              {STANJA[oglas.stanje]}
              {oglas.unikatno && ' · unikatno'}
              {kratekOpis(oglas.opis) && ` · ${kratekOpis(oglas.opis)}`}
            </p>
            <ul className="kartica__podatki">
              <li>{kraj}</li>
              <li className="kartica__datumi">
                <span className="kartica__vrstica">
                  <Ikona ime="koledar" velikost={16} />
                  <span>
                    Prva objava: <strong>{formatDatum(oglas.prvaObjava)}</strong>
                  </span>
                </span>
                {oglas.osvezeno && oglas.osvezeno !== oglas.prvaObjava && (
                  <span className="kartica__vrstica">
                    <Ikona ime="osvezi" velikost={16} />
                    <span>
                      Osveženo: <strong>{formatDatum(oglas.osvezeno)}</strong>
                    </span>
                  </span>
                )}
              </li>
            </ul>
          </>
        )}
      </div>
    </article>
  );
}

/** Ogrodje kartice med nalaganjem (enake mere kot kartica, da stran ne poskakuje). */
export function OgrodjeKartice({ postavitev = 'mreza' }) {
  return (
    <div className={`kartica kartica--${postavitev} kartica--ogrodje`} aria-hidden="true">
      <div className="kartica__slika ogrodje" />
      <div className="kartica__vsebina">
        <div className="ogrodje ogrodje--vrstica" />
        <div className="ogrodje ogrodje--vrstica ogrodje--kratka" />
        <div className="ogrodje ogrodje--vrstica ogrodje--kratka" />
      </div>
    </div>
  );
}
