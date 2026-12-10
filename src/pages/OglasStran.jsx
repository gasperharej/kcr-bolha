// Stran oglasa (Figma: result): drobtine, galerija, naslov, cena, opis,
// šifra in datumi ter panel prodajalca z gumbom »Kontaktiraj!«.

import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Drobtine from '../components/Drobtine.jsx';
import Galerija from '../components/Galerija.jsx';
import Ikona from '../components/Ikona.jsx';
import PanelProdajalca from '../components/PanelProdajalca.jsx';
import { najdiPodkategorijo } from '../data/kategorije.js';
import { formatCena, formatDatum, STANJA } from '../lib/format.js';
import { izParametrov } from '../lib/iskanje.js';
import { najdiOglas } from '../lib/shramba.js';

export default function OglasStran() {
  const { id } = useParams();
  const lokacija = useLocation();
  const oglas = najdiOglas(id);
  const nazaj = lokacija.state?.nazaj ?? null; // pot na rezultate, s katerih je uporabnik prišel

  useEffect(() => {
    document.title = oglas ? `${oglas.naslov} – Oglasnik` : 'Oglas ne obstaja – Oglasnik';
  }, [oglas]);

  if (!oglas) {
    return (
      <div className="prazno prazno--stran">
        <h1>Oglas ne obstaja</h1>
        <p>Oglas je bil morda odstranjen ali pa je povezava napačna.</p>
        <Link to="/" className="gumb gumb--temen">
          Na začetno stran
        </Link>
      </div>
    );
  }

  const kat = najdiPodkategorijo(oglas.podkategorija);
  const deli = [];
  if (kat) {
    deli.push({ ime: kat.kategorija.ime, pot: `/iskanje?kat=${kat.kategorija.id}` });
    deli.push({ ime: kat.podkategorija.ime, pot: `/iskanje?kat=${kat.kategorija.id}&q=${encodeURIComponent(kat.podkategorija.ime)}` });
  }
  if (nazaj) {
    const q = izParametrov(new URLSearchParams(nazaj.split('?')[1] ?? '')).q;
    deli.push({ ime: q ? `»${q}«` : 'Rezultati iskanja', pot: nazaj });
  }

  return (
    <div className="oglas">
      <div className="oglas__vrh">
        {nazaj && (
          <Link to={nazaj} className="nazaj">
            <Ikona ime="levo" velikost={20} /> Nazaj na rezultate
          </Link>
        )}
        <Drobtine deli={deli} />
      </div>

      <div className="oglas__mreza">
        <article className="panel oglas__glavno" aria-labelledby="oglas-naslov">
          <Galerija key={oglas.id} slike={oglas.slike} naslov={oglas.naslov} />

          <div className="oglas__naslovna">
            <h1 id="oglas-naslov" className="oglas__naslov">
              {oglas.vrsta === 'kupim' && <span className="vrsta-oznaka">Kupim</span>}
              {oglas.naslov}
            </h1>
            <p className="oglas__cena">{formatCena(oglas.cena)}</p>
          </div>

          <dl className="oglas__lastnosti">
            <div>
              <dt>Stanje</dt>
              <dd>
                {STANJA[oglas.stanje]}
                {oglas.unikatno && ', unikatno'}
              </dd>
            </div>
            <div>
              <dt>Lokacija</dt>
              <dd>{oglas.kraj}</dd>
            </div>
            {kat && (
              <div>
                <dt>Kategorija</dt>
                <dd>
                  {kat.kategorija.ime} › {kat.podkategorija.ime}
                </dd>
              </div>
            )}
          </dl>

          <h2 className="oglas__podnaslov">Opis</h2>
          <p className="oglas__opis">{oglas.opis}</p>

          <dl className="oglas__meta">
            <div>
              <dt>Šifra oglasa:</dt>
              <dd>{oglas.id}</dd>
            </div>
            <div>
              <dt>Datum objave:</dt>
              <dd>{formatDatum(oglas.prvaObjava)}</dd>
            </div>
            {oglas.osvezeno && oglas.osvezeno !== oglas.prvaObjava && (
              <div>
                <dt>Osveženo:</dt>
                <dd>{formatDatum(oglas.osvezeno)}</dd>
              </div>
            )}
          </dl>
        </article>

        <PanelProdajalca key={oglas.id} oglas={oglas} />
      </div>
    </div>
  );
}
