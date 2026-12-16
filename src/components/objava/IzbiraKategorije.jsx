// Izbira kategorije pri objavi (Figma D06): vpišeš, kaj prodajaš (»kolo«), in izbereš
// predlagano podkategorijo. Kdor ne najde prave, lahko prebrska vse kategorije.
// Ko je kategorija izbrana, je prikazan povzetek z gumbom »Spremeni« (D07).

import { useRef, useState } from 'react';
import { KATEGORIJE, najdiPodkategorijo } from '../../data/kategorije.js';
import { normaliziraj } from '../../lib/besedilo.js';
import { predlagajKategorije } from '../../lib/iskanje.js';
import Ikona from '../Ikona.jsx';

/** Odebeli začetek besed, ki se ujema z vpisanim besedilom (»kol« -> **Kol**esa). */
function Poudari({ besedilo, vnos }) {
  const iskane = normaliziraj(vnos).split(/\s+/).filter(Boolean);
  return besedilo.split(/(\s+)/).map((beseda, i) => {
    const norm = normaliziraj(beseda);
    const ujemanje = iskane.find((b) => norm.startsWith(b));
    if (!ujemanje) return beseda;
    return (
      <span key={i}>
        <strong>{beseda.slice(0, ujemanje.length)}</strong>
        {beseda.slice(ujemanje.length)}
      </span>
    );
  });
}

export default function IzbiraKategorije({ id, podkategorija, onIzberi, napaka }) {
  const izbrana = najdiPodkategorijo(podkategorija);
  const [urejam, setUrejam] = useState(!izbrana);
  const [vnos, setVnos] = useState('');
  const [brskam, setBrskam] = useState(false);
  const [odprtaKat, setOdprtaKat] = useState(izbrana?.kategorija.id ?? null);
  const iskalnik = useRef(null);
  const povzetek = useRef(null);

  const predlogi = predlagajKategorije(vnos, 6);
  const idNamiga = `${id}-namig`;
  const idNapake = `${id}-napaka`;

  function izberi(podId, katId) {
    onIzberi(podId);
    setOdprtaKat(katId);
    setUrejam(false);
    setBrskam(false);
    setVnos('');
    requestAnimationFrame(() => povzetek.current?.focus());
  }

  function spremeni() {
    setUrejam(true);
    requestAnimationFrame(() => iskalnik.current?.focus());
  }

  if (izbrana && !urejam) {
    return (
      <div className="izbrana-kategorija" ref={povzetek} tabIndex={-1}>
        <Ikona ime="oznaka" velikost={18} />
        <p>
          <span className="izbrana-kategorija__oznaka">Kategorija: </span>
          <span>
            {izbrana.kategorija.ime} › {izbrana.podkategorija.ime}
          </span>
        </p>
        <button type="button" className="gumb gumb--besedilni gumb--m" onClick={spremeni}>
          Spremeni<span className="vidno-skrito"> kategorijo</span>
        </button>
      </div>
    );
  }

  return (
    <div className="polje kategorija-izbira">
      <div className="polje__oznaka">
        <label htmlFor={id}>Kategorija</label>
        <span className="polje__obveznost">Obvezno</span>
      </div>
      <div className={`vnos vnos--z-ikono ${napaka ? 'vnos--napaka' : ''}`}>
        <Ikona ime="lupa" velikost={20} />
        <input
          id={id}
          ref={iskalnik}
          type="text"
          autoComplete="off"
          spellCheck={false}
          placeholder="npr. kolo, kavč, prenosnik"
          value={vnos}
          onChange={(e) => setVnos(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault(); // Enter ne odda obrazca
          }}
          aria-describedby={[idNamiga, napaka ? idNapake : null].filter(Boolean).join(' ')}
          aria-invalid={Boolean(napaka)}
          aria-controls={`${id}-predlogi`}
        />
      </div>
      <p className="polje__pomoc" id={idNamiga}>
        Vpišite, kaj prodajate, npr. kolo, kavč, prenosnik. Predlagali bomo kategorijo.
      </p>
      {napaka && (
        <p className="polje__napaka" id={idNapake}>
          <Ikona ime="opozorilo" velikost={18} />
          {napaka}
        </p>
      )}

      <div id={`${id}-predlogi`} className="predlogi-kategorij" hidden={!vnos.trim()}>
        {vnos.trim() && (
          <>
            <p className="predlogi-kategorij__naslov" role="status">
              {predlogi.length ? `Predlagane kategorije za »${vnos.trim()}«` : `Za »${vnos.trim()}« nismo našli kategorije. Prebrskajte vse kategorije.`}
            </p>
            {predlogi.length > 0 && (
              <ul>
                {predlogi.map(({ kategorija, podkategorija: p }) => (
                  <li key={p.id}>
                    <button type="button" className="predlog-kategorije" onClick={() => izberi(p.id, kategorija.id)}>
                      <span className="predlog-kategorije__besedilo">
                        <span className="predlog-kategorije__ime">
                          <Poudari besedilo={p.ime} vnos={vnos} />
                        </span>
                        <span className="predlog-kategorije__pot">
                          {kategorija.ime} › {p.ime}
                        </span>
                      </span>
                      <Ikona ime="desno" velikost={20} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <p className="kategorija-izbira__brskaj">
        <span>Ne najdete prave?</span>{' '}
        <button type="button" className="gumb gumb--besedilni gumb--m" aria-expanded={brskam} onClick={() => setBrskam((b) => !b)}>
          Prebrskaj vse kategorije
          <Ikona ime={brskam ? 'gor' : 'dol'} velikost={18} />
        </button>
      </p>

      {brskam && (
        <div className="brskanje-kategorij">
          <div className="cipi" role="group" aria-label="Kategorije">
            {KATEGORIJE.map((k) => (
              <button key={k.id} type="button" className="cip" aria-pressed={odprtaKat === k.id} onClick={() => setOdprtaKat(k.id)}>
                {odprtaKat === k.id && <Ikona ime="kljukica" velikost={16} debelina={2.6} />}
                {k.ime}
              </button>
            ))}
          </div>
          {odprtaKat && (
            <div className="cipi cipi--pod" role="group" aria-label={`Podkategorije: ${KATEGORIJE.find((k) => k.id === odprtaKat).ime}`}>
              {KATEGORIJE.find((k) => k.id === odprtaKat).podkategorije.map((p) => (
                <button key={p.id} type="button" className="cip cip--majhen" aria-pressed={podkategorija === p.id} onClick={() => izberi(p.id, odprtaKat)}>
                  {p.ime}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
