// Panel »Prodajalec« na strani oglasa (Figma: result) in okno za pošiljanje sporočila.
// Pošiljanje je simulirano: sporočilo se shrani v localStorage, uporabnik pa dobi potrditev.

import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { zacetnici } from '../lib/format.js';
import { poslanaSporocila, shraniSporocilo } from '../lib/shramba.js';
import { useObvestilo } from './Obvestila.jsx';
import Ikona from './Ikona.jsx';

export default function PanelProdajalca({ oglas }) {
  const id = useId();
  const obvesti = useObvestilo();
  const okno = useRef(null);
  const privzeto = `Pozdravljeni, zanima me oglas »${oglas.naslov}«. Ali je še na voljo?`;
  const [besedilo, setBesedilo] = useState(privzeto);
  const [napaka, setNapaka] = useState('');
  const [poslano, setPoslano] = useState(() => poslanaSporocila().some((s) => s.oglasId === oglas.id));
  const { prodajalec } = oglas;

  useEffect(() => {
    const el = okno.current;
    const obZaprtju = () => setNapaka('');
    el?.addEventListener('close', obZaprtju);
    return () => el?.removeEventListener('close', obZaprtju);
  }, []);

  function odpri() {
    setBesedilo(privzeto);
    okno.current?.showModal();
  }

  function poslji(e) {
    e.preventDefault();
    if (besedilo.trim().length < 5) {
      setNapaka('Sporočilo je prekratko. Napiši vsaj nekaj besed.');
      return;
    }
    shraniSporocilo({ oglasId: oglas.id, prodajalec: prodajalec.ime, besedilo: besedilo.trim(), cas: new Date().toISOString() });
    setPoslano(true);
    okno.current?.close();
    obvesti(`Sporočilo je poslano prodajalcu ${prodajalec.ime}.`);
  }

  return (
    <aside className="panel prodajalec" aria-labelledby={`${id}-naslov`}>
      <h2 id={`${id}-naslov`} className="prodajalec__naslov">
        Prodajalec
      </h2>
      <div className="prodajalec__oseba">
        <span className="avatar" aria-hidden="true">
          {zacetnici(prodajalec.ime)}
        </span>
        <Link
          to={`/iskanje?prodajalec=${encodeURIComponent(prodajalec.ime)}&vrsta=vse`}
          className="povezava prodajalec__ime"
          title="Vsi oglasi tega prodajalca"
        >
          {prodajalec.ime}
        </Link>
      </div>
      <ul className="prodajalec__podatki">
        <li>
          {prodajalec.preverjen ? (
            <>
              <Ikona ime="zascita" velikost={22} className="ikona--zelena" /> Preverjen
            </>
          ) : (
            <>
              <Ikona ime="opozorilo" velikost={22} /> Ni preverjen
            </>
          )}
        </li>
        <li>
          <Ikona ime="lokacija" velikost={22} /> {oglas.kraj}, Slovenija
        </li>
      </ul>

      <button type="button" className="gumb gumb--zelen prodajalec__kontakt" onClick={odpri}>
        <Ikona ime="sporocilo" velikost={26} />
        Kontaktiraj!
      </button>
      {poslano && (
        <p className="prodajalec__poslano">
          <Ikona ime="kljukica" velikost={18} /> Prodajalcu ste že poslali sporočilo.
        </p>
      )}

      <dialog ref={okno} className="okno" aria-labelledby={`${id}-okno-naslov`}>
        <form method="dialog" onSubmit={poslji} noValidate>
          <div className="okno__glava">
            <h2 id={`${id}-okno-naslov`}>Sporočilo za {prodajalec.ime}</h2>
            <button type="button" className="gumb-ikona" onClick={() => okno.current?.close()} aria-label="Zapri">
              <Ikona ime="x" />
            </button>
          </div>
          <p className="okno__oglas">
            Oglas: <strong>{oglas.naslov}</strong>
          </p>
          <label htmlFor={`${id}-sporocilo`} className="oznaka-polja">
            Sporočilo
          </label>
          <textarea
            id={`${id}-sporocilo`}
            className="vnos"
            rows={5}
            value={besedilo}
            onChange={(e) => setBesedilo(e.target.value)}
            aria-invalid={Boolean(napaka)}
            aria-describedby={napaka ? `${id}-napaka` : undefined}
          />
          {napaka && (
            <p id={`${id}-napaka`} className="napaka">
              <Ikona ime="opozorilo" velikost={18} /> {napaka}
            </p>
          )}
          <div className="okno__dejanja">
            <button type="button" className="gumb gumb--obroba" onClick={() => okno.current?.close()}>
              Prekliči
            </button>
            <button type="submit" className="gumb gumb--zelen">
              Pošlji sporočilo
            </button>
          </div>
        </form>
      </dialog>
    </aside>
  );
}
