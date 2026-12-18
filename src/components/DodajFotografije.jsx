// Gumb »Dodaj fotografijo« za že objavljen lastni oglas (po objavi in v »Moji oglasi«).
// Fotografije se dodajo na konec; datum prve objave ostane enak (oglas ne skoči na vrh).

import { useId, useRef, useState } from 'react';
import { NAJVEC_SLIK, obdelajFotografijo } from '../lib/fotografije.js';
import { posodobiOglas } from '../lib/shramba.js';
import Ikona from './Ikona.jsx';
import { useObvestilo } from './Obvestila.jsx';

export default function DodajFotografije({ oglas, onDodano, razred = 'gumb gumb--sekundarni gumb--m' }) {
  const id = useId();
  const vnos = useRef(null);
  const obvesti = useObvestilo();
  const [stanje, setStanje] = useState({ nalagam: false, napaka: '' });
  const prostih = NAJVEC_SLIK - (oglas.slike?.length ?? 0);

  async function izbrane(e) {
    const datoteke = [...e.target.files].slice(0, prostih);
    e.target.value = '';
    if (!datoteke.length) return;
    setStanje({ nalagam: true, napaka: '' });
    const nove = [];
    let napak = 0;
    for (const d of datoteke) {
      try {
        nove.push(await obdelajFotografijo(d));
      } catch {
        napak += 1;
      }
    }
    if (!nove.length) {
      setStanje({ nalagam: false, napaka: 'Fotografije ni bilo mogoče naložiti. Poskusite znova ali izberite drugo datoteko.' });
      return;
    }
    const slike = [...(oglas.slike ?? []), ...nove];
    if (!posodobiOglas(oglas.id, { slike })) {
      setStanje({ nalagam: false, napaka: 'V tem brskalniku ni dovolj prostora za fotografije. Poskusite z manj fotografijami.' });
      return;
    }
    setStanje({ nalagam: false, napaka: napak ? `${napak} od ${datoteke.length} fotografij ni bilo mogoče naložiti.` : '' });
    obvesti(nove.length === 1 ? 'Fotografija je dodana.' : `Dodanih fotografij: ${nove.length}.`);
    onDodano?.(slike);
  }

  if (prostih <= 0) return null;

  return (
    <div className="dodaj-fotografije">
      <input ref={vnos} id={id} type="file" accept="image/*" multiple className="vidno-skrito" tabIndex={-1} onChange={izbrane} />
      <button type="button" className={razred} onClick={() => vnos.current?.click()} disabled={stanje.nalagam}>
        <Ikona ime="dodajSliko" velikost={20} />
        {stanje.nalagam ? 'Nalagam …' : oglas.slike?.length ? 'Dodaj fotografije' : 'Dodaj fotografijo'}
      </button>
      {stanje.napaka && (
        <p className="polje__napaka" role="alert">
          <Ikona ime="opozorilo" velikost={16} /> {stanje.napaka}
        </p>
      )}
    </div>
  );
}
