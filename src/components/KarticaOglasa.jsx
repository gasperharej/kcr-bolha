// Kartica oglasa na seznamu rezultatov (Figma: query). Vse kartice imajo enako
// postavitev: fotografija, naslov, cena, lokacija, datum prve objave in prodajalec.
// Raziskava: na seznamu želi 18/18 videti ceno, 14/18 fotografijo, 12/18 lokacijo.

import { Link, useLocation } from 'react-router-dom';
import { formatCena, formatDatum, STANJA } from '../lib/format.js';
import Fotografija from './Fotografija.jsx';
import Ikona from './Ikona.jsx';

export default function KarticaOglasa({ oglas, razdalja = null }) {
  const lokacija = useLocation();
  // Pot nazaj na te rezultate (za drobtine na strani oglasa).
  const nazaj = lokacija.pathname + lokacija.search;
  const naslovId = `oglas-${oglas.id}-naslov`;

  return (
    <article className="kartica" aria-labelledby={naslovId}>
      <Fotografija src={oglas.slike[0]} alt={oglas.naslov} className="kartica__slika" />
      <div className="kartica__vsebina">
        <div className="kartica__zgoraj">
          <h2 className="kartica__naslov" id={naslovId}>
            <Link to={`/oglas/${oglas.id}`} state={{ nazaj }} className="kartica__povezava">
              {oglas.vrsta === 'kupim' && <span className="vrsta-oznaka">Kupim</span>}
              {oglas.naslov}
            </Link>
          </h2>
          <p className={`kartica__cena ${oglas.cena === null ? 'kartica__cena--brez' : ''}`}>{formatCena(oglas.cena)}</p>
        </div>

        <ul className="kartica__podatki">
          <li>
            <Ikona ime="lokacija" velikost={18} />
            <span>
              <span className="vidno-skrito">Lokacija: </span>
              {oglas.kraj}
              {razdalja !== null && <span className="kartica__razdalja"> · {Math.round(razdalja)} km</span>}
            </span>
          </li>
          <li>
            <Ikona ime="koledar" velikost={18} />
            <span>
              Objavljeno {formatDatum(oglas.prvaObjava)}
              {oglas.osvezeno && oglas.osvezeno !== oglas.prvaObjava && (
                <span className="kartica__osvezeno"> · osveženo {formatDatum(oglas.osvezeno)}</span>
              )}
            </span>
          </li>
          <li>
            <Ikona ime="oznaka" velikost={18} />
            <span>
              <span className="vidno-skrito">Stanje: </span>
              {STANJA[oglas.stanje]}
              {oglas.unikatno && ' · unikatno'}
            </span>
          </li>
        </ul>

        <p className="kartica__prodajalec">
          <span className="vidno-skrito">Prodajalec: </span>
          <Link
            to={`/iskanje?prodajalec=${encodeURIComponent(oglas.prodajalec.ime)}&vrsta=vse`}
            className="povezava kartica__prodajalec-povezava"
            title="Vsi oglasi tega prodajalca"
          >
            {oglas.prodajalec.ime}
          </Link>
          {oglas.prodajalec.preverjen && (
            <span className="preverjen" title="Preverjen prodajalec">
              <Ikona ime="zascita" velikost={16} /> Preverjen
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
