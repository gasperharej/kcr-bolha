// Stranski panel »Filtri« na strani z rezultati (Figma D03): kategorija s podkategorijami,
// vrsta oglasa, cena in lastnosti. Spremembe se uveljavijo takoj. Ob vsaki možnosti je
// število zadetkov, ki bi jih uporabnik dobil, če jo izbere (prepoznavanje namesto ugibanja).
// Podkategorije so tu, ker so bile na testu dosegljive samo v obrazcu za objavo (ugotovitev 6).

import { useEffect, useId, useState } from 'react';
import { KATEGORIJE } from '../data/kategorije.js';
import { OGLAS, sklanjaj } from '../lib/besedilo.js';
import { FILTRI, VRSTE, poisciZRazsiritvijo } from '../lib/iskanje.js';
import Ikona from './Ikona.jsx';

function Potrditev({ izbrano, onChange, ime, stevilo, zamik = false }) {
  return (
    <label className={`potrditev ${zamik ? 'potrditev--zamik' : ''} ${!izbrano && stevilo === 0 ? 'potrditev--prazno' : ''}`}>
      <input type="checkbox" checked={izbrano} onChange={onChange} />
      <span className="potrditev__okvir" aria-hidden="true">
        <Ikona ime="kljukica" velikost={14} debelina={3} />
      </span>
      <span className="potrditev__ime">{ime}</span>
      <span className="stevec">
        {stevilo}
        <span className="vidno-skrito"> {sklanjaj(stevilo, OGLAS)}</span>
      </span>
    </label>
  );
}

export default function PanelFiltrov({ pogoji, oglasi, onSpremeni }) {
  const id = useId();
  const prestej = (p) => poisciZRazsiritvijo(oglasi, p).zadetki.length;
  const [cena, setCena] = useState({ od: pogoji.od, do: pogoji.do });
  const [napakaCena, setNapakaCena] = useState('');

  // Cena se spremeni od zunaj (npr. »Počisti vse«).
  useEffect(() => {
    setCena({ od: pogoji.od, do: pogoji.do });
    setNapakaCena('');
  }, [pogoji.od, pogoji.do]);

  const aktivnih =
    pogoji.filtri.length + pogoji.kategorije.length + (pogoji.podkategorije?.length ?? 0) + (pogoji.vrsta !== 'prodam' ? 1 : 0) + (pogoji.od !== '' || pogoji.do !== '' ? 1 : 0);

  const preklopiFilter = (filterId) =>
    onSpremeni({
      ...pogoji,
      filtri: pogoji.filtri.includes(filterId) ? pogoji.filtri.filter((f) => f !== filterId) : [...pogoji.filtri, filterId],
    });

  const preklopiKategorijo = (kat) => {
    const izbrana = pogoji.kategorije.includes(kat.id);
    onSpremeni({
      ...pogoji,
      kategorije: izbrana ? pogoji.kategorije.filter((k) => k !== kat.id) : [...pogoji.kategorije, kat.id],
      podkategorije: izbrana ? pogoji.podkategorije.filter((p) => !kat.podkategorije.some((x) => x.id === p)) : pogoji.podkategorije,
    });
  };

  const preklopiPodkategorijo = (podId) =>
    onSpremeni({
      ...pogoji,
      podkategorije: pogoji.podkategorije.includes(podId) ? pogoji.podkategorije.filter((p) => p !== podId) : [...pogoji.podkategorije, podId],
    });

  function uveljaviCeno(nova) {
    setCena(nova);
    if (nova.od !== '' && nova.do !== '' && Number(nova.od) > Number(nova.do)) {
      setNapakaCena('Najnižja cena ne sme biti višja od najvišje.');
      return;
    }
    setNapakaCena('');
    onSpremeni({ ...pogoji, od: nova.od, do: nova.do });
  }

  const steviloKategorije = (kat) =>
    prestej({ ...pogoji, kategorije: [...new Set([...pogoji.kategorije, kat.id])], podkategorije: pogoji.podkategorije.filter((p) => kat.podkategorije.some((x) => x.id === p)) });
  const steviloPodkategorije = (podId) => prestej({ ...pogoji, podkategorije: [...new Set([...pogoji.podkategorije, podId])] });
  const steviloFiltra = (filterId) => prestej({ ...pogoji, filtri: [...new Set([...pogoji.filtri, filterId])] });

  return (
    <section className="panel filtri" aria-labelledby={`${id}-naslov`}>
      <div className="filtri__glava">
        <h2 id={`${id}-naslov`} className="filtri__naslov">
          Filtri
        </h2>
        {aktivnih > 0 && (
          <button
            type="button"
            className="gumb gumb--besedilni gumb--m"
            onClick={() => onSpremeni({ ...pogoji, filtri: [], vrsta: 'prodam', kategorije: [], podkategorije: [], od: '', do: '' })}
          >
            Počisti
          </button>
        )}
      </div>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Kategorija</legend>
        <ul className="potrditve">
          {KATEGORIJE.map((k) => {
            const izbrana = pogoji.kategorije.includes(k.id);
            return (
              <li key={k.id}>
                <Potrditev izbrano={izbrana} onChange={() => preklopiKategorijo(k)} ime={k.ime} stevilo={steviloKategorije(k)} />
                {izbrana && (
                  <ul className="potrditve potrditve--pod" aria-label={`Podkategorije: ${k.ime}`}>
                    {k.podkategorije.map((p) => (
                      <li key={p.id}>
                        <Potrditev
                          zamik
                          izbrano={pogoji.podkategorije.includes(p.id)}
                          onChange={() => preklopiPodkategorijo(p.id)}
                          ime={p.ime}
                          stevilo={steviloPodkategorije(p.id)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Vrsta oglasa</legend>
        {VRSTE.map((v) => (
          <label key={v.id} className="izbira">
            <input type="radio" name={`${id}-vrsta`} value={v.id} checked={pogoji.vrsta === v.id} onChange={() => onSpremeni({ ...pogoji, vrsta: v.id })} />
            <span className="izbira__krog" aria-hidden="true" />
            <span className="izbira__ime">{v.ime}</span>
            <span className="stevec">{prestej({ ...pogoji, vrsta: v.id })}</span>
          </label>
        ))}
        <p className="polje__pomoc">Oglasi »kupim« so privzeto skriti.</p>
      </fieldset>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Cena</legend>
        <div className="cena-razpon cena-razpon--stolpec">
          {['od', 'do'].map((polje) => (
            <div key={polje} className="cena-razpon__polje">
              <label htmlFor={`${id}-${polje}`}>{polje}</label>
              <div className={`vnos vnos--m ${napakaCena ? 'vnos--napaka' : ''}`}>
                <input
                  id={`${id}-${polje}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={cena[polje]}
                  onChange={(e) => uveljaviCeno({ ...cena, [polje]: e.target.value })}
                  aria-invalid={Boolean(napakaCena)}
                  aria-describedby={napakaCena ? `${id}-napaka-cena` : undefined}
                />
                <span className="vnos__enota" aria-hidden="true">€</span>
              </div>
            </div>
          ))}
        </div>
        {napakaCena && (
          <p id={`${id}-napaka-cena`} className="polje__napaka" role="alert">
            <Ikona ime="opozorilo" velikost={16} /> {napakaCena}
          </p>
        )}
        <ul className="potrditve">
          {FILTRI.filter((f) => f.skupina === 'cena').map((f) => (
            <li key={f.id}>
              <Potrditev izbrano={pogoji.filtri.includes(f.id)} onChange={() => preklopiFilter(f.id)} ime={f.ime} stevilo={steviloFiltra(f.id)} />
            </li>
          ))}
        </ul>
      </fieldset>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Lastnosti</legend>
        <ul className="potrditve">
          {FILTRI.filter((f) => f.skupina === 'lastnosti').map((f) => (
            <li key={f.id}>
              <Potrditev izbrano={pogoji.filtri.includes(f.id)} onChange={() => preklopiFilter(f.id)} ime={f.ime} stevilo={steviloFiltra(f.id)} />
            </li>
          ))}
        </ul>
      </fieldset>
    </section>
  );
}
