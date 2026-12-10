// Stranski panel »Filtri« na strani z rezultati (Figma: query).
// Spremembe se uveljavijo takoj. Ob vsakem filtru je število zadetkov, ki bi jih
// uporabnik dobil, če filter vklopi (prepoznavanje namesto ugibanja).

import { FILTRI, VRSTE, poisci } from '../lib/iskanje.js';
import Ikona from './Ikona.jsx';

export default function PanelFiltrov({ pogoji, oglasi, onSpremeni, id = 'filtri' }) {
  const aktivnih = pogoji.filtri.length + (pogoji.vrsta !== 'prodam' ? 1 : 0);

  const preklopi = (filterId) =>
    onSpremeni({
      ...pogoji,
      filtri: pogoji.filtri.includes(filterId)
        ? pogoji.filtri.filter((f) => f !== filterId)
        : [...pogoji.filtri, filterId],
    });

  const steviloZ = (filterId) =>
    poisci(oglasi, { ...pogoji, filtri: [...new Set([...pogoji.filtri, filterId])] }).length;

  const steviloVrste = (vrsta) => poisci(oglasi, { ...pogoji, vrsta }).length;

  return (
    <section className="panel filtri" aria-labelledby={`${id}-naslov`}>
      <div className="filtri__glava">
        <h2 id={`${id}-naslov`} className="filtri__naslov">
          Filtri
        </h2>
        <button
          type="button"
          className="gumb gumb--besedilo filtri__pocisti"
          onClick={() => onSpremeni({ ...pogoji, filtri: [], vrsta: 'prodam' })}
          disabled={aktivnih === 0}
        >
          <Ikona ime="prepoved" velikost={20} className="ikona--rdeca" />
          Počisti
        </button>
      </div>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Vrsta oglasa</legend>
        <div className="segment" role="radiogroup" aria-label="Vrsta oglasa">
          {VRSTE.map((v) => (
            <label key={v.id} className="segment__moznost">
              <input
                type="radio"
                name={`${id}-vrsta`}
                value={v.id}
                checked={pogoji.vrsta === v.id}
                onChange={() => onSpremeni({ ...pogoji, vrsta: v.id })}
              />
              <span>
                {v.ime} <span className="stevec">{steviloVrste(v.id)}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="namig">Oglasi »kupim / odkupim« so privzeto skriti.</p>
      </fieldset>

      <fieldset className="filtri__skupina">
        <legend className="filtri__podnaslov">Prikaži samo</legend>
        <ul className="potrditve">
          {FILTRI.map((f) => {
            const vklopljen = pogoji.filtri.includes(f.id);
            const stevilo = steviloZ(f.id);
            return (
              <li key={f.id}>
                <label className={`potrditev ${!vklopljen && stevilo === 0 ? 'potrditev--prazno' : ''}`}>
                  <input type="checkbox" checked={vklopljen} onChange={() => preklopi(f.id)} />
                  <span className="potrditev__okvir" aria-hidden="true">
                    <Ikona ime="kljukica" velikost={22} debelina={3} />
                  </span>
                  <span className="potrditev__ime">{f.ime}</span>
                  <span className="stevec">{stevilo}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </section>
  );
}
