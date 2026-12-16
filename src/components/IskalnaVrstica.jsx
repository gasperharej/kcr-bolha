// Iskalna vrstica (Figma: Iskalna vrstica L/M, D01–D05). Viden gumb »Išči« (na
// začetnem testu je del uporabnikov iskal samo z Enter). Na začetni strani ima še
// gumb »Filtriraj« s panelom (D02): kategorije s podkategorijami, cena in razvrščanje.
// Lokacija ima svoj gumb (IzbiraLokacije), ki ga stran poda kot `dodatek`.

import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KATEGORIJE } from '../data/kategorije.js';
import { PRIVZETO, RAZVRSTITVE, vParametre } from '../lib/iskanje.js';
import Ikona from './Ikona.jsx';

export default function IskalnaVrstica({ pogoji = PRIVZETO, velika = false, dodatek = null }) {
  const navigate = useNavigate();
  const id = useId();
  const [osnutek, setOsnutek] = useState({
    q: pogoji.q,
    kategorije: pogoji.kategorije,
    podkategorije: pogoji.podkategorije ?? [],
    od: pogoji.od,
    do: pogoji.do,
    razvrsti: pogoji.razvrsti,
  });
  const [odprto, setOdprto] = useState(false);
  const [napakaCena, setNapakaCena] = useState('');

  const posodobi = (polje, vrednost) => setOsnutek((o) => ({ ...o, [polje]: vrednost }));

  const preklopiKategorijo = (katId) =>
    setOsnutek((o) => {
      const izbrana = o.kategorije.includes(katId);
      const kat = KATEGORIJE.find((k) => k.id === katId);
      return {
        ...o,
        kategorije: izbrana ? o.kategorije.filter((k) => k !== katId) : [...o.kategorije, katId],
        // Ob odstranitvi kategorije odstranimo tudi njene podkategorije.
        podkategorije: izbrana ? o.podkategorije.filter((p) => !kat.podkategorije.some((x) => x.id === p)) : o.podkategorije,
      };
    });

  const preklopiPodkategorijo = (podId) =>
    posodobi('podkategorije', osnutek.podkategorije.includes(podId) ? osnutek.podkategorije.filter((p) => p !== podId) : [...osnutek.podkategorije, podId]);

  // Koliko možnosti je nastavljenih – prikazano na zaprtem gumbu »Filtriraj«.
  const steviloMoznosti =
    osnutek.kategorije.length +
    osnutek.podkategorije.length +
    (osnutek.od !== '' || osnutek.do !== '' ? 1 : 0) +
    (osnutek.razvrsti !== PRIVZETO.razvrsti ? 1 : 0);

  function isci(e) {
    e.preventDefault();
    if (osnutek.od !== '' && osnutek.do !== '' && Number(osnutek.od) > Number(osnutek.do)) {
      setOdprto(true);
      setNapakaCena('Najnižja cena ne sme biti višja od najvišje. Popravite razpon ali izpraznite eno polje.');
      requestAnimationFrame(() => document.getElementById(`${id}-od`)?.focus());
      return;
    }
    setNapakaCena('');
    // V glavi (na rezultatih) nova poizvedba ohrani ostale filtre; na začetni strani velja panel.
    const params = vParametre({ ...pogoji, ...osnutek, prodajalec: '' });
    navigate(`/iskanje?${params}`);
  }

  function pocistiMoznosti() {
    setOsnutek((o) => ({ ...o, kategorije: [], podkategorije: [], od: '', do: '', razvrsti: PRIVZETO.razvrsti }));
    setNapakaCena('');
  }

  return (
    <form className={`iskanje ${velika ? 'iskanje--velika' : ''}`} role="search" onSubmit={isci} noValidate>
      <div className="iskanje__vrstica">
        <label htmlFor={`${id}-q`} className="vidno-skrito">
          Kaj iščete?
        </label>
        <div className="vnos vnos--z-ikono iskanje__polje">
          <Ikona ime="lupa" velikost={20} />
          <input
            id={`${id}-q`}
            type="search"
            placeholder="npr. iPhone 14, kolo, kavč"
            value={osnutek.q}
            onChange={(e) => posodobi('q', e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
        <button type="submit" className={`gumb gumb--primarni ${velika ? '' : 'gumb--m'}`}>
          Išči
        </button>
      </div>

      {velika && (
        <>
          <div className="iskanje__orodja">
            {dodatek}
            <button
              type="button"
              className="gumb gumb--sekundarni gumb--m"
              aria-expanded={odprto}
              aria-controls={`${id}-panel`}
              onClick={() => setOdprto((o) => !o)}
            >
              <Ikona ime="filter" velikost={20} />
              Filtriraj
              {!odprto && steviloMoznosti > 0 && <span className="stevilka">{steviloMoznosti}</span>}
              <Ikona ime={odprto ? 'gor' : 'dol'} velikost={20} />
            </button>
          </div>

          <div id={`${id}-panel`} className="panel filtri-panel" hidden={!odprto}>
            <fieldset className="filtri-panel__vrstica">
              <legend className="filtri-panel__oznaka">Kategorija</legend>
              <div>
                <div className="cipi">
                  {KATEGORIJE.map((k) => {
                    const izbrana = osnutek.kategorije.includes(k.id);
                    return (
                      <button key={k.id} type="button" className="cip" aria-pressed={izbrana} onClick={() => preklopiKategorijo(k.id)}>
                        {izbrana && <Ikona ime="kljukica" velikost={16} debelina={2.6} />}
                        {k.ime}
                      </button>
                    );
                  })}
                </div>
                {KATEGORIJE.filter((k) => osnutek.kategorije.includes(k.id)).map((k) => (
                  <div key={k.id} className="cipi cipi--pod" role="group" aria-label={`Podkategorije: ${k.ime}`}>
                    <span className="cipi__oznaka">{k.ime}:</span>
                    {k.podkategorije.map((p) => {
                      const izbrana = osnutek.podkategorije.includes(p.id);
                      return (
                        <button key={p.id} type="button" className="cip cip--majhen" aria-pressed={izbrana} onClick={() => preklopiPodkategorijo(p.id)}>
                          {izbrana && <Ikona ime="kljukica" velikost={14} debelina={2.6} />}
                          {p.ime}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </fieldset>

            <fieldset className="filtri-panel__vrstica">
              <legend className="filtri-panel__oznaka">Cena</legend>
              <div>
                <div className="cena-razpon">
                  <label htmlFor={`${id}-od`}>od</label>
                  <div className={`vnos vnos--kratek ${napakaCena ? 'vnos--napaka' : ''}`}>
                    <input
                      id={`${id}-od`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      placeholder="0"
                      value={osnutek.od}
                      onChange={(e) => posodobi('od', e.target.value)}
                      aria-invalid={Boolean(napakaCena)}
                      aria-describedby={napakaCena ? `${id}-napaka-cena` : undefined}
                    />
                    <span className="vnos__enota" aria-hidden="true">€</span>
                  </div>
                  <label htmlFor={`${id}-do`}>do</label>
                  <div className={`vnos vnos--kratek ${napakaCena ? 'vnos--napaka' : ''}`}>
                    <input
                      id={`${id}-do`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      placeholder="brez omejitve"
                      value={osnutek.do}
                      onChange={(e) => posodobi('do', e.target.value)}
                      aria-invalid={Boolean(napakaCena)}
                      aria-describedby={napakaCena ? `${id}-napaka-cena` : undefined}
                    />
                    <span className="vnos__enota" aria-hidden="true">€</span>
                  </div>
                </div>
                {napakaCena && (
                  <p id={`${id}-napaka-cena`} className="polje__napaka" role="alert">
                    <Ikona ime="opozorilo" velikost={16} /> {napakaCena}
                  </p>
                )}
              </div>
            </fieldset>

            <div className="filtri-panel__vrstica">
              <label className="filtri-panel__oznaka" htmlFor={`${id}-razvrsti`}>
                Razvrsti
              </label>
              <div className="izbirnik">
                <select id={`${id}-razvrsti`} value={osnutek.razvrsti} onChange={(e) => posodobi('razvrsti', e.target.value)}>
                  {RAZVRSTITVE.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.ime}
                    </option>
                  ))}
                </select>
                <Ikona ime="dol" velikost={20} />
              </div>
            </div>

            <div className="filtri-panel__dejanja">
              {steviloMoznosti > 0 && (
                <button type="button" className="gumb gumb--besedilni" onClick={pocistiMoznosti}>
                  Počisti izbiro
                </button>
              )}
              <button type="button" className="gumb gumb--besedilni" onClick={() => setOdprto(false)}>
                <Ikona ime="x" velikost={20} />
                Zapri filtre
              </button>
            </div>
          </div>
        </>
      )}
    </form>
  );
}
