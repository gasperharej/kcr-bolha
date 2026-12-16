// Stran oglasa (Figma D05): drobtine, galerija, značka vrste, naslov, cena, opis,
// desno panel prodajalca in panel »Datum objave« (prva objava + osvežitev).
// Pri lastnem oglasu brez fotografije ponudi »Dodaj fotografijo«.

import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import DodajFotografije from '../components/DodajFotografije.jsx';
import Drobtine from '../components/Drobtine.jsx';
import Galerija from '../components/Galerija.jsx';
import Ikona from '../components/Ikona.jsx';
import PanelProdajalca from '../components/PanelProdajalca.jsx';
import { najdiPodkategorijo } from '../data/kategorije.js';
import { formatCena, formatDatum, kratekOpis, relativniCas, STANJA } from '../lib/format.js';
import { izParametrov } from '../lib/iskanje.js';
import { jeMojOglas, najdiOglas } from '../lib/shramba.js';

export default function OglasStran() {
  const { id } = useParams();
  const lokacija = useLocation();
  const [osvezitev, setOsvezitev] = useState(0);
  const oglas = najdiOglas(id);
  const moj = oglas ? jeMojOglas(oglas.id) : false;
  const nazaj = lokacija.state?.nazaj ?? null; // pot na rezultate, s katerih je uporabnik prišel

  useEffect(() => {
    document.title = oglas ? `${oglas.naslov} – Boljša` : 'Oglas ne obstaja – Boljša';
  }, [oglas]);

  if (!oglas) {
    return (
      <div className="prazno prazno--stran">
        <h1>Oglas ne obstaja</h1>
        <p>Oglas je bil morda odstranjen ali pa je povezava napačna.</p>
        <Link to="/" className="gumb gumb--primarni">
          Na začetno stran
        </Link>
      </div>
    );
  }

  const kat = najdiPodkategorijo(oglas.podkategorija);
  const deli = [{ ime: 'Domov', pot: '/' }];
  if (kat) {
    deli.push({ ime: kat.kategorija.ime, pot: `/iskanje?kat=${kat.kategorija.id}` });
    deli.push({ ime: kat.podkategorija.ime, pot: `/iskanje?kat=${kat.kategorija.id}&pod=${kat.podkategorija.id}` });
  }
  if (nazaj) {
    const q = izParametrov(new URLSearchParams(nazaj.split('?')[1] ?? '')).q;
    if (q) deli.push({ ime: `»${q}«`, pot: nazaj });
  }
  deli.push({ ime: oglas.naslov });

  return (
    <div className="oglas" key={osvezitev}>
      <div className="oglas__vrh">
        {nazaj && (
          <Link to={nazaj} className="gumb gumb--besedilni gumb--m nazaj">
            <Ikona ime="puscicaLevo" velikost={20} /> Nazaj na rezultate
          </Link>
        )}
        <Drobtine deli={deli} />
      </div>

      <div className="oglas__mreza">
        <article className="oglas__glavno" aria-labelledby="oglas-naslov">
          {moj && !oglas.slike?.length && (
            <div className="sporocilo-polje sporocilo-polje--info oglas__brez-foto">
              <Ikona ime="kamera" velikost={20} />
              <div>
                <p>
                  <strong>Oglas nima fotografije.</strong> Kupci na seznamu ne vidijo izdelka, filter »Samo s fotografijami« pa oglas skrije.
                </p>
                <DodajFotografije oglas={oglas} onDodano={() => setOsvezitev((n) => n + 1)} />
              </div>
            </div>
          )}

          <Galerija key={oglas.id + (oglas.slike?.length ?? 0)} slike={oglas.slike ?? []} naslov={oglas.naslov} kategorija={oglas.kategorija} />

          <div className="oglas__naslovna">
            <span className={`znacka ${oglas.vrsta === 'kupim' ? 'znacka--kupim' : oglas.cena === 0 ? 'znacka--podarim' : 'znacka--prodam'}`}>
              {oglas.vrsta === 'kupim' ? 'Kupim' : oglas.cena === 0 ? 'Podarim' : 'Prodam'}
            </span>
            <h1 id="oglas-naslov" className="oglas__naslov">
              {oglas.naslov}
            </h1>
            <p className="oglas__cena">{formatCena(oglas.cena)}</p>
            <p className="oglas__povzetek">
              {STANJA[oglas.stanje]}
              {oglas.unikatno && ' · unikatno'}
              {kratekOpis(oglas.opis) && ` · ${kratekOpis(oglas.opis)}`}
            </p>
          </div>

          <h2 className="oglas__podnaslov">Opis</h2>
          <p className="oglas__opis">{oglas.opis}</p>

          <dl className="oglas__lastnosti">
            <div>
              <dt>Stanje</dt>
              <dd>
                {STANJA[oglas.stanje]}
                {oglas.unikatno && ', unikatno'}
              </dd>
            </div>
            {kat && (
              <div>
                <dt>Kategorija</dt>
                <dd>
                  {kat.kategorija.ime} › {kat.podkategorija.ime}
                </dd>
              </div>
            )}
            <div>
              <dt>Šifra oglasa</dt>
              <dd>{oglas.id}</dd>
            </div>
          </dl>
        </article>

        <div className="oglas__stranski">
          <PanelProdajalca key={oglas.id} oglas={oglas} />

          <section className="panel datum-objave" aria-labelledby="datum-objave-naslov">
            <h2 id="datum-objave-naslov" className="panel__naslov">
              Datum objave
            </h2>
            <dl className="datum-objave__seznam">
              <div className="datum-objave__vrstica">
                <span className="datum-objave__ikona" aria-hidden="true">
                  <Ikona ime="koledar" velikost={20} />
                </span>
                <div>
                  <dt>Prvič objavljeno</dt>
                  <dd>
                    <strong>{formatDatum(oglas.prvaObjava)}</strong> <span className="datum-objave__rel">{relativniCas(oglas.prvaObjava)}</span>
                  </dd>
                </div>
              </div>
              {oglas.osvezeno && oglas.osvezeno !== oglas.prvaObjava && (
                <div className="datum-objave__vrstica">
                  <span className="datum-objave__ikona" aria-hidden="true">
                    <Ikona ime="osvezi" velikost={20} />
                  </span>
                  <div>
                    <dt>Nazadnje osveženo</dt>
                    <dd>
                      <strong>{formatDatum(oglas.osvezeno)}</strong> <span className="datum-objave__rel">{relativniCas(oglas.osvezeno)}</span>
                    </dd>
                  </div>
                </div>
              )}
            </dl>
            <p className="sporocilo-polje sporocilo-polje--info">
              <Ikona ime="info" velikost={18} />
              <span>Osvežitev ne spremeni datuma prve objave, zato vedno vidite, kako star je oglas.</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
