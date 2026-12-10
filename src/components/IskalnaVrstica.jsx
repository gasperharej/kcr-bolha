// Iskalna vrstica z gumbom »Več možnosti« (Figma: search-osnovno, search-razširjeno).
// Razširjen panel vsebuje kategorije, cenovni razpon, lokacijo in razvrščanje.
// Iskanje se sproži z gumbom z lupo, tipko Enter ali gumbom »Išči« v panelu.

import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KATEGORIJE } from '../data/kategorije.js';
import { KRAJI } from '../data/kraji.js';
import { PRIVZETO, RAZVRSTITVE, vParametre } from '../lib/iskanje.js';
import Ikona from './Ikona.jsx';

export default function IskalnaVrstica({ pogoji = PRIVZETO, velika = false, zacetnoOdprto = false }) {
  const navigate = useNavigate();
  const id = useId();
  const [osnutek, setOsnutek] = useState({
    q: pogoji.q,
    kategorije: pogoji.kategorije,
    od: pogoji.od,
    do: pogoji.do,
    kraj: pogoji.kraj,
    razvrsti: pogoji.razvrsti,
  });
  const [odprto, setOdprto] = useState(zacetnoOdprto);
  const [napakaCena, setNapakaCena] = useState('');

  const posodobi = (polje, vrednost) => setOsnutek((o) => ({ ...o, [polje]: vrednost }));

  const preklopiKategorijo = (katId) =>
    posodobi(
      'kategorije',
      osnutek.kategorije.includes(katId)
        ? osnutek.kategorije.filter((k) => k !== katId)
        : [...osnutek.kategorije, katId],
    );

  // Koliko dodatnih možnosti je nastavljenih – prikazano na zaprtem gumbu.
  const steviloMoznosti =
    osnutek.kategorije.length +
    (osnutek.od !== '' || osnutek.do !== '' ? 1 : 0) +
    (osnutek.kraj.trim() ? 1 : 0) +
    (osnutek.razvrsti !== PRIVZETO.razvrsti ? 1 : 0);


  function isci(e) {
    e.preventDefault();
    if (osnutek.od !== '' && osnutek.do !== '' && Number(osnutek.od) > Number(osnutek.do)) {
      setOdprto(true);
      setNapakaCena('Najnižja cena ne sme biti višja od najvišje. Popravi razpon ali izprazni eno polje.');
      requestAnimationFrame(() => document.getElementById(`${id}-od`)?.focus());
      return;
    }
    setNapakaCena('');
    const params = vParametre({ ...pogoji, ...osnutek, prodajalec: '' });
    navigate(`/iskanje?${params}`);
  }

  function pocistiMoznosti() {
    setOsnutek((o) => ({ ...o, kategorije: [], od: '', do: '', kraj: '', razvrsti: PRIVZETO.razvrsti }));
    setNapakaCena('');
  }

  return (
    <form className={`iskanje ${velika ? 'iskanje--velika' : ''}`} role="search" onSubmit={isci} noValidate>
      <div className="iskanje__vrstica">
        <label htmlFor={`${id}-q`} className="vidno-skrito">
          Kaj iščeš?
        </label>
        <input
          id={`${id}-q`}
          className="iskanje__polje"
          type="search"
          placeholder="Išči ..."
          value={osnutek.q}
          onChange={(e) => posodobi('q', e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" className="iskanje__gumb" aria-label="Išči" title="Išči">
          <Ikona ime="lupa" velikost={26} debelina={2.4} />
        </button>
      </div>

      <button
        type="button"
        className="iskanje__vec"
        aria-expanded={odprto}
        aria-controls={`${id}-panel`}
        onClick={() => setOdprto((o) => !o)}
      >
        {odprto ? 'Manj možnosti' : 'Več možnosti'}
        {!odprto && steviloMoznosti > 0 && <span className="znacka">{steviloMoznosti}</span>}
        <Ikona ime={odprto ? 'gor' : 'dol'} velikost={18} />
      </button>

      <div id={`${id}-panel`} className="vec-moznosti" hidden={!odprto}>
        <fieldset className="vec-moznosti__vrstica">
          <legend className="vec-moznosti__oznaka">Kategorije:</legend>
          <div className="cipi">
            {KATEGORIJE.map((k) => (
              <button
                key={k.id}
                type="button"
                className="cip"
                aria-pressed={osnutek.kategorije.includes(k.id)}
                onClick={() => preklopiKategorijo(k.id)}
              >
                {osnutek.kategorije.includes(k.id) && <Ikona ime="kljukica" velikost={16} debelina={2.6} />}
                {k.ime}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="vec-moznosti__vrstica">
          <legend className="vec-moznosti__oznaka">Cena:</legend>
          <div className="cena-razpon">
            <div className="polje-z-enoto">
              <label htmlFor={`${id}-od`}>od</label>
              <input
                id={`${id}-od`}
                type="number"
                inputMode="decimal"
                min="0"
                value={osnutek.od}
                onChange={(e) => posodobi('od', e.target.value)}
                aria-invalid={Boolean(napakaCena)}
                aria-describedby={napakaCena ? `${id}-napaka-cena` : undefined}
              />
              <span aria-hidden="true">€</span>
            </div>
            <div className="polje-z-enoto">
              <label htmlFor={`${id}-do`}>do</label>
              <input
                id={`${id}-do`}
                type="number"
                inputMode="decimal"
                min="0"
                value={osnutek.do}
                onChange={(e) => posodobi('do', e.target.value)}
                aria-invalid={Boolean(napakaCena)}
                aria-describedby={napakaCena ? `${id}-napaka-cena` : undefined}
              />
              <span aria-hidden="true">€</span>
            </div>
          </div>
          {napakaCena && (
            <p id={`${id}-napaka-cena`} className="napaka">
              <Ikona ime="opozorilo" velikost={18} /> {napakaCena}
            </p>
          )}
        </fieldset>

        <div className="vec-moznosti__vrstica">
          <label className="vec-moznosti__oznaka" htmlFor={`${id}-kraj`}>
            Lokacija:
          </label>
          <input
            id={`${id}-kraj`}
            className="vnos"
            type="text"
            list={`${id}-kraji`}
            placeholder="npr. Ljubljana"
            value={osnutek.kraj}
            onChange={(e) => posodobi('kraj', e.target.value)}
            autoComplete="off"
          />
          <datalist id={`${id}-kraji`}>
            {KRAJI.map((k) => (
              <option key={k.ime} value={k.ime} />
            ))}
          </datalist>
        </div>

        <div className="vec-moznosti__vrstica">
          <label className="vec-moznosti__oznaka" htmlFor={`${id}-razvrsti`}>
            Sortiraj:
          </label>
          <select
            id={`${id}-razvrsti`}
            className="vnos izbirnik"
            value={osnutek.razvrsti}
            onChange={(e) => posodobi('razvrsti', e.target.value)}
          >
            {RAZVRSTITVE.map((r) => (
              <option key={r.id} value={r.id}>
                {r.ime}
              </option>
            ))}
          </select>
        </div>

        <div className="vec-moznosti__dejanja">
          <button type="button" className="gumb gumb--besedilo" onClick={pocistiMoznosti}>
            Počisti možnosti
          </button>
          <button type="submit" className="gumb gumb--temen">
            <Ikona ime="lupa" velikost={20} /> Išči
          </button>
        </div>
      </div>
    </form>
  );
}
