// Čip z izbrano lokacijo (»Ljubljana · 25 km« ali »Vsa Slovenija«) in okno, v katerem
// jo uporabnik nastavi: kraj, razdalja, predogled na zemljevidu in živo število zadetkov.
//
// Dve kopiji stanja: UVELJAVLJENA lokacija (LokacijaKontekst) in OSNUTEK v oknu.
// Odpiranje okna kopira uveljavljeno v osnutek; kraj, razdalja in »Ponastavi« spreminjajo
// samo osnutek (zemljevid in število zadetkov ga sledita). »Prikaži N oglasov« osnutek
// uveljavi in shrani; zapiranje okna ga zavrže. Tako lahko uporabnik varno raziskuje.
//
// Na telefonu se okno odpre od spodaj (»bottom sheet«), na širokem zaslonu na sredini.

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { OGLAS, OGLAS_TOZILNIK, sklanjaj, stevilo } from '../lib/besedilo.js';
import { PRIVZETO, poisciZRazsiritvijo } from '../lib/iskanje.js';
import {
  PRIVZETA_LOKACIJA,
  RAZDALJE,
  najblizjiKraj,
  naslednjaRazdalja,
  opisLokacije,
  opisRazdalje,
} from '../lib/lokacija.js';
import { vsiOglasi } from '../lib/shramba.js';
import Ikona from './Ikona.jsx';
import KrajVnos from './KrajVnos.jsx';
import { useLokacija } from './LokacijaKontekst.jsx';
import ZemljevidLokacije from './ZemljevidLokacije.jsx';

export default function IzbiraLokacije({ pogoji = PRIVZETO, oglasi = null, razred = '' }) {
  const id = useId();
  const { lokacija, nastavi } = useLokacija();
  const okno = useRef(null);
  const sprozilec = useRef(null);
  const [odprto, setOdprto] = useState(false);
  const [osnutek, setOsnutek] = useState(lokacija);
  const [sporocilo, setSporocilo] = useState(null);
  const [iscem, setIscem] = useState(false);

  const vsi = useMemo(() => (odprto ? (oglasi ?? vsiOglasi()) : []), [odprto, oglasi]);
  const steviloZa = (lok) => poisciZRazsiritvijo(vsi, { ...pogoji, lokacija: lok }).zadetki.length;
  const zadetkov = odprto ? steviloZa(osnutek) : 0;
  const naslednja = odprto && zadetkov === 0 ? naslednjaRazdalja(osnutek, steviloZa) : null;

  useEffect(() => {
    if (odprto && !okno.current?.open) okno.current?.showModal();
  }, [odprto]);

  function odpri() {
    setOsnutek(lokacija); // osnutek = kopija uveljavljene lokacije
    setSporocilo(null);
    setOdprto(true);
  }

  function zapri() {
    okno.current?.close(); // osnutek se zavrže
  }

  function obZaprtju() {
    setOdprto(false);
    setIscem(false);
    requestAnimationFrame(() => sprozilec.current?.focus());
  }

  function potrdi() {
    nastavi(osnutek);
    zapri();
  }

  function uporabiMojoLokacijo() {
    if (!('geolocation' in navigator)) {
      setSporocilo({ vrsta: 'napaka', besedilo: 'Brskalnik ne podpira določanja lokacije. Vpišite kraj ali poštno številko.' });
      return;
    }
    // Dovoljenje brskalnik zahteva šele zdaj, ob dotiku gumba.
    setIscem(true);
    setSporocilo(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { kraj, razdalja } = najblizjiKraj(coords.latitude, coords.longitude);
        setOsnutek((o) => ({ ...o, kraj }));
        setIscem(false);
        setSporocilo({
          vrsta: 'uspeh',
          besedilo:
            razdalja > 30
              ? `Izbran je najbližji kraj s seznama: ${kraj.ime} (${Math.round(razdalja)} km od vas).`
              : `Izbran je najbližji kraj: ${kraj.ime}.`,
        });
      },
      (napaka) => {
        setIscem(false);
        setSporocilo({
          vrsta: 'napaka',
          besedilo:
            napaka.code === 1
              ? 'Dostop do lokacije ni dovoljen. Kraj lahko vpišete sami.'
              : 'Lokacije ni bilo mogoče določiti. Vpišite kraj ali poštno številko.',
        });
      },
      { timeout: 10000, maximumAge: 600000 },
    );
  }

  return (
    <>
      <button
        ref={sprozilec}
        type="button"
        className={`cip-lokacija ${razred}`}
        aria-haspopup="dialog"
        onClick={odpri}
      >
        <Ikona ime="lokacija" velikost={18} />
        <span className="vidno-skrito">Lokacija: </span>
        <span>{opisLokacije(lokacija)}</span>
        <Ikona ime="dol" velikost={18} />
      </button>

      {odprto &&
        createPortal(
          <dialog
            ref={okno}
            className="list"
            aria-labelledby={`${id}-naslov`}
            onClose={obZaprtju}
            onClick={(e) => e.target === okno.current && zapri()}
          >
            <div className="list__okvir">
              <div className="list__rocaj" aria-hidden="true" />
              <header className="list__glava">
                <h2 id={`${id}-naslov`} className="list__naslov">
                  Lokacija
                </h2>
                <button type="button" className="gumb gumb--besedilni gumb--zapri" onClick={zapri}>
                  <Ikona ime="x" velikost={20} />
                  Zapri
                </button>
              </header>

              <div className="list__telo">
                <KrajVnos
                  id={`${id}-kraj`}
                  kraj={osnutek.kraj}
                  onIzberi={(kraj) => kraj && setOsnutek((o) => ({ ...o, kraj }))}
                />
                <div className="lokacija-gps">
                  <button type="button" className="gumb gumb--sekundarni gumb--m" onClick={uporabiMojoLokacijo} disabled={iscem}>
                    <Ikona ime="tarca" velikost={20} />
                    {iscem ? 'Določam lokacijo …' : 'Uporabi mojo trenutno lokacijo'}
                  </button>
                  <p className={`lokacija-gps__sporocilo ${sporocilo ? `lokacija-gps__sporocilo--${sporocilo.vrsta}` : ''}`} role="status">
                    {sporocilo && (
                      <>
                        <Ikona ime={sporocilo.vrsta === 'napaka' ? 'opozorilo' : 'kljukica'} velikost={16} /> {sporocilo.besedilo}
                      </>
                    )}
                  </p>
                </div>

                <fieldset className="razdalje">
                  <legend className="polje__oznaka">Razdalja</legend>
                  <div className="razdalje__gumbi">
                    {RAZDALJE.map((r) => {
                      const izbrana = osnutek.radijKm === r;
                      return (
                        <label key={String(r)} className={`razdalja ${izbrana ? 'razdalja--izbrana' : ''}`}>
                          <input
                            type="radio"
                            name={`${id}-razdalja`}
                            checked={izbrana}
                            onChange={() => setOsnutek((o) => ({ ...o, radijKm: r }))}
                          />
                          <span className="razdalja__napis">
                            {izbrana && <Ikona ime="kljukica" velikost={16} debelina={2.6} />}
                            {r === null ? 'Vsa Slovenija' : `${r} km`}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {zadetkov === 0 && (
                  <div className="sporocilo-polje sporocilo-polje--opozorilo">
                    <Ikona ime="info" velikost={20} />
                    <div>
                      <p>
                        {osnutek.radijKm === null
                          ? 'Tudi v vsej Sloveniji ni oglasov, ki bi ustrezali iskanju. Spremenite iskanje ali filtre.'
                          : `Do ${osnutek.radijKm} km od kraja ${osnutek.kraj.ime} ni oglasov${pogoji.q ? ` za »${pogoji.q}«` : ''}.`}
                      </p>
                      {naslednja && (
                        <button
                          type="button"
                          className="gumb gumb--sekundarni gumb--m"
                          onClick={() => setOsnutek((o) => ({ ...o, radijKm: naslednja.radijKm }))}
                        >
                          Povečaj na {opisRazdalje(naslednja.radijKm)} ({stevilo(naslednja.stevilo, OGLAS)})
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <ZemljevidLokacije kraj={osnutek.kraj} radijKm={osnutek.radijKm} />

                <p className="vidno-skrito" aria-live="polite">
                  {stevilo(zadetkov, OGLAS)}
                </p>
              </div>

              <footer className="list__noga">
                <button type="button" className="gumb gumb--besedilni" onClick={() => { setOsnutek(PRIVZETA_LOKACIJA); setSporocilo(null); }}>
                  Ponastavi
                </button>
                <button type="button" className="gumb gumb--primarni" onClick={potrdi}>
                  Prikaži {zadetkov} {sklanjaj(zadetkov, OGLAS_TOZILNIK)}
                </button>
              </footer>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
