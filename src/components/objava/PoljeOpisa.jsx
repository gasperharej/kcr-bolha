// Polje »Opis« (odziv na test: oba udeleženca sta naletela na skrito zahtevo 20 znakov).
//   - zahteva je vidna, še preden uporabnik začne pisati (napis pod poljem, ne placeholder);
//   - med pisanjem nevtralen števec »Še 8 znakov«, nato kljukica in »Dovolj dolgo«;
//   - rdeča napaka šele ob zapustitvi polja (če je opis začet) ali ob objavi;
//     izgine takoj, ko je minimum dosežen;
//   - gumbi za pomoč nad poljem vstavijo oznako (»Stanje: «), prilagojeni kategoriji.
// Števec, napaka in preverjanje ob objavi uporabljajo isto funkcijo (lib/opis.js).

import { forwardRef, useRef, useState } from 'react';
import {
  besediloNapake,
  besediloStevca,
  NAJMANJ_ZNAKOV,
  NAJVEC_ZNAKOV,
  opisJeVeljaven,
  opisJeZacet,
  oznakeZaKategorijo,
  vstaviOznako,
} from '../../lib/opis.js';
import Ikona from '../Ikona.jsx';

const PoljeOpisa = forwardRef(function PoljeOpisa({ id, opis, onSpremeni, podkategorija, napakaVidna, setNapakaVidna }, vnos) {
  const pomoc = useRef(null);
  const [najava, setNajava] = useState('');
  const veljaven = opisJeVeljaven(opis);
  const prikaziNapako = napakaVidna && !veljaven;
  const idNapisa = `${id}-napis`;
  const idStevca = `${id}-stevec`;
  const idNapake = `${id}-napaka`;

  function spremeni(novo) {
    const bilVeljaven = opisJeVeljaven(opis);
    const zdajVeljaven = opisJeVeljaven(novo);
    onSpremeni(novo);
    if (zdajVeljaven) setNapakaVidna(false); // napaka izgine takoj, ko je minimum dosežen
    // Bralniku zaslona povemo samo prehod na »Dovolj dolgo«, ne vsakega znaka.
    if (zdajVeljaven && !bilVeljaven) setNajava('Opis je dovolj dolg.');
    else if (!zdajVeljaven && bilVeljaven) setNajava('');
  }

  function vstavi(oznaka) {
    const { besedilo, kazalec } = vstaviOznako(opis, oznaka);
    spremeni(besedilo.slice(0, NAJVEC_ZNAKOV));
    requestAnimationFrame(() => {
      const polje = vnos.current;
      if (!polje) return;
      polje.focus();
      polje.setSelectionRange(kazalec, kazalec);
    });
  }

  function zapusti(e) {
    // Klik na gumb za pomoč ni »zapustitev« polja – fokus se takoj vrne vanj.
    if (pomoc.current?.contains(e.relatedTarget)) return;
    if (opisJeZacet(opis) && !opisJeVeljaven(opis)) {
      setNapakaVidna(true);
      setNajava(`Opis: ${besediloNapake(opis)}`);
    }
  }

  return (
    <div className="polje polje-opisa">
      <div className="polje__oznaka">
        <label htmlFor={id}>Opis</label>
        <span className="polje__obveznost">Obvezno</span>
      </div>

      <div className="polje-opisa__pomoc" ref={pomoc} role="group" aria-label="Pomoč pri pisanju (neobvezno)">
        <span className="polje-opisa__pomoc-naslov" aria-hidden="true">
          Dodaj v opis:
        </span>
        {oznakeZaKategorijo(podkategorija).map((oznaka) => (
          <button key={oznaka} type="button" className="cip cip--majhen" onClick={() => vstavi(oznaka)}>
            <Ikona ime="plus" velikost={16} />
            {oznaka}
          </button>
        ))}
      </div>

      <textarea
        id={id}
        ref={vnos}
        className={`vnos vnos--vecvrsticni ${prikaziNapako ? 'vnos--napaka' : ''}`}
        rows={6}
        maxLength={NAJVEC_ZNAKOV}
        value={opis}
        onChange={(e) => spremeni(e.target.value)}
        onBlur={zapusti}
        aria-required="true"
        aria-invalid={prikaziNapako}
        aria-describedby={[idNapisa, prikaziNapako ? idNapake : idStevca].join(' ')}
      />

      <p className="polje__pomoc" id={idNapisa}>
        Vsaj {NAJMANJ_ZNAKOV} znakov. Opišite stanje, starost in morebitne napake.
      </p>

      {prikaziNapako ? (
        <p className="polje__napaka" id={idNapake}>
          <Ikona ime="opozorilo" velikost={18} />
          {besediloNapake(opis)}
        </p>
      ) : (
        <p className={`stevec-opisa ${veljaven ? 'stevec-opisa--dovolj' : ''}`} id={idStevca}>
          {veljaven ? (
            <>
              <Ikona ime="kljukica" velikost={18} debelina={2.5} />
              Dovolj dolgo
            </>
          ) : (
            besediloStevca(opis)
          )}
        </p>
      )}

      <p className="vidno-skrito" aria-live="polite">
        {najava}
      </p>
    </div>
  );
});

export default PoljeOpisa;
