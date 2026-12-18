// Vnos kraja s predlogi (vzorec »combobox« iz WAI-ARIA APG). Vpišeš ime kraja ali
// poštno številko in izbereš predlog; velike črke in šumniki niso pomembni
// (»skofja« najde »Škofja Loka«, »4220« prav tako). Uporabljata ga okno »Lokacija«
// in obrazec za objavo oglasa.

import { useState } from 'react';
import { krajIzVnosa, predlagajKraje } from '../lib/lokacija.js';
import Ikona from './Ikona.jsx';

export default function KrajVnos({
  id,
  oznaka = 'Kraj ali poštna številka',
  obveznost = null,
  namig = null,
  kraj,
  onIzberi,
  napaka = null,
  obNeveljavnem = 'povrni', // 'povrni' = vrne izbrani kraj, 'pocisti' = izbira se izprazni (napako pokaže obrazec)
  onZapusti = () => {},
  placeholder = 'npr. Ljubljana ali 1000',
}) {
  const [besedilo, setBesedilo] = useState(kraj?.ime ?? '');
  const [prejsnji, setPrejsnji] = useState(kraj?.ime ?? '');
  const [odprto, setOdprto] = useState(false);
  const [aktivni, setAktivni] = useState(0);

  // Kraj se je spremenil od zunaj (npr. »Uporabi mojo trenutno lokacijo«).
  if ((kraj?.ime ?? '') !== prejsnji) {
    setPrejsnji(kraj?.ime ?? '');
    setBesedilo(kraj?.ime ?? '');
  }

  const predlogi = odprto && besedilo.trim() && besedilo !== kraj?.ime ? predlagajKraje(besedilo) : [];
  const prikazi = odprto && besedilo.trim() !== '' && besedilo !== kraj?.ime;
  const idSeznama = `${id}-predlogi`;
  const idNamiga = namig ? `${id}-namig` : null;
  const idNapake = napaka ? `${id}-napaka` : null;

  function izberi(k) {
    setBesedilo(k.ime);
    setPrejsnji(k.ime);
    setOdprto(false);
    onIzberi(k);
  }

  function tipka(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOdprto(true);
      setAktivni((a) => (predlogi.length ? (a + 1) % predlogi.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setAktivni((a) => (predlogi.length ? (a - 1 + predlogi.length) % predlogi.length : 0));
    } else if (e.key === 'Enter') {
      if (prikazi && predlogi.length) {
        e.preventDefault();
        izberi(predlogi[Math.min(aktivni, predlogi.length - 1)]);
      }
    } else if (e.key === 'Escape' && prikazi) {
      // Prvi Escape zapre samo predloge (ne celega okna).
      e.preventDefault();
      e.stopPropagation();
      setOdprto(false);
    }
  }

  function zapusti() {
    setOdprto(false);
    const natancen = krajIzVnosa(besedilo);
    if (natancen) {
      if (natancen.ime !== kraj?.ime) izberi(natancen);
      else setBesedilo(natancen.ime);
    } else if (obNeveljavnem === 'povrni' && kraj) {
      setBesedilo(kraj.ime);
    } else if (kraj) {
      onIzberi(null);
    }
    onZapusti();
  }

  return (
    <div className="polje kraj-vnos">
      <div className="polje__oznaka">
        <label htmlFor={id}>{oznaka}</label>
        {obveznost && <span className="polje__obveznost">{obveznost}</span>}
      </div>
      <div className={`vnos vnos--z-ikono ${napaka ? 'vnos--napaka' : ''}`}>
        <Ikona ime="lokacija" velikost={20} />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={prikazi && predlogi.length > 0}
          aria-controls={idSeznama}
          aria-activedescendant={prikazi && predlogi.length ? `${id}-moznost-${Math.min(aktivni, predlogi.length - 1)}` : undefined}
          aria-invalid={Boolean(napaka)}
          aria-describedby={[idNamiga, idNapake].filter(Boolean).join(' ') || undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={besedilo}
          onChange={(e) => {
            setBesedilo(e.target.value);
            setOdprto(true);
            setAktivni(0);
          }}
          onFocus={(e) => e.target.select()}
          onKeyDown={tipka}
          onBlur={zapusti}
        />
      </div>
      <ul id={idSeznama} role="listbox" aria-label="Predlagani kraji" className="kraj-vnos__predlogi" hidden={!prikazi || !predlogi.length}>
        {predlogi.map((k, i) => (
          <li
            key={k.ime}
            id={`${id}-moznost-${i}`}
            role="option"
            aria-selected={i === Math.min(aktivni, predlogi.length - 1)}
            className="kraj-vnos__predlog"
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setAktivni(i)}
            onClick={() => izberi(k)}
          >
            <span>{k.ime}</span>
            <span className="kraj-vnos__posta">{k.posta}</span>
          </li>
        ))}
      </ul>
      {prikazi && predlogi.length === 0 && (
        <p className="polje__pomoc" role="status">
          Kraja »{besedilo.trim()}« ni na seznamu. Vpišite drugo ime ali poštno številko.
        </p>
      )}
      {namig && (
        <p id={idNamiga} className="polje__pomoc">
          {namig}
        </p>
      )}
      {napaka && (
        <p id={idNapake} className="polje__napaka" role="alert">
          <Ikona ime="opozorilo" velikost={16} /> {napaka}
        </p>
      )}
    </div>
  );
}
