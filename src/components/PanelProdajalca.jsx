// Panel »Prodajalec« na strani oglasa (Figma D05) in okno za pošiljanje sporočila.
// Pošiljanje je simulirano: sporočilo se shrani v localStorage, uporabnik pa dobi potrditev.
// Prikazan je samo kraj prodajalca, nikoli točen naslov.

import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { stevilo, OGLAS } from '../lib/besedilo.js';
import { poslanaSporocila, shraniSporocilo, vsiOglasi } from '../lib/shramba.js';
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
  const steviloOglasov = vsiOglasi().filter((o) => o.prodajalec.ime === prodajalec.ime).length;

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
      setNapaka('Sporočilo je prekratko. Napišite vsaj nekaj besed.');
      return;
    }
    shraniSporocilo({ oglasId: oglas.id, prodajalec: prodajalec.ime, besedilo: besedilo.trim(), cas: new Date().toISOString() });
    setPoslano(true);
    okno.current?.close();
    obvesti(`Sporočilo je poslano prodajalcu ${prodajalec.ime}.`);
  }

  return (
    <aside className="panel prodajalec" aria-labelledby={`${id}-naslov`}>
      <h2 id={`${id}-naslov`} className="panel__naslov">
        Prodajalec
      </h2>
      <div className="prodajalec__oseba">
        <span className="avatar" aria-hidden="true">
          <Ikona ime="uporabnik" velikost={22} />
        </span>
        <div>
          <Link
            to={`/iskanje?prodajalec=${encodeURIComponent(prodajalec.ime)}&vrsta=vse`}
            className="povezava prodajalec__ime"
            title="Vsi oglasi tega prodajalca"
          >
            {prodajalec.ime}
          </Link>
          <p className="prodajalec__meta">{stevilo(steviloOglasov, OGLAS)} na Boljši</p>
        </div>
      </div>
      <p className="prodajalec__status">
        {prodajalec.preverjen ? (
          <>
            <Ikona ime="zascita" velikost={18} className="ikona--uspeh" /> Preverjen prodajalec
          </>
        ) : (
          <>
            <Ikona ime="info" velikost={18} /> Prodajalec še ni preverjen
          </>
        )}
      </p>
      <div className="prodajalec__lokacija">
        <p className="polje__oznaka">Lokacija</p>
        <p className="prodajalec__kraj">
          <Ikona ime="lokacija" velikost={20} /> {oglas.kraj}
        </p>
      </div>

      <button type="button" className="gumb gumb--primarni prodajalec__kontakt" onClick={odpri}>
        <Ikona ime="sporocilo" velikost={20} />
        Kontaktiraj prodajalca
      </button>
      {poslano && (
        <p className="prodajalec__poslano">
          <Ikona ime="kljukica" velikost={16} /> Prodajalcu ste že poslali sporočilo.
        </p>
      )}

      <dialog ref={okno} className="okno" aria-labelledby={`${id}-okno-naslov`}>
        <form method="dialog" onSubmit={poslji} noValidate>
          <div className="okno__glava">
            <h2 id={`${id}-okno-naslov`}>Sporočilo za {prodajalec.ime}</h2>
            <button type="button" className="gumb gumb--besedilni gumb--zapri" onClick={() => okno.current?.close()}>
              <Ikona ime="x" velikost={20} /> Zapri
            </button>
          </div>
          <p className="okno__oglas">
            Oglas: <strong>{oglas.naslov}</strong>
          </p>
          <div className="polje">
            <div className="polje__oznaka">
              <label htmlFor={`${id}-sporocilo`}>Sporočilo</label>
            </div>
            <textarea
              id={`${id}-sporocilo`}
              className={`vnos vnos--vecvrsticni ${napaka ? 'vnos--napaka' : ''}`}
              rows={5}
              value={besedilo}
              onChange={(e) => setBesedilo(e.target.value)}
              aria-invalid={Boolean(napaka)}
              aria-describedby={napaka ? `${id}-napaka` : undefined}
            />
            {napaka && (
              <p id={`${id}-napaka`} className="polje__napaka" role="alert">
                <Ikona ime="opozorilo" velikost={16} /> {napaka}
              </p>
            )}
          </div>
          <div className="okno__dejanja">
            <button type="button" className="gumb gumb--sekundarni" onClick={() => okno.current?.close()}>
              Prekliči
            </button>
            <button type="submit" className="gumb gumb--primarni">
              Pošlji sporočilo
            </button>
          </div>
        </form>
      </dialog>
    </aside>
  );
}
