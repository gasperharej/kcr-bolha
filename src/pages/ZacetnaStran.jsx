// Začetna stran (Figma D01/D02): iskanje ostane glavni in najbolj poudarjen element.
// Pod njim je gumb z lokacijo in en sam razdelek »Nazadnje dodano« z največ 4 oglasi
// (P2 je na testu pričakoval že ponujene oglase, 15/19 anketirancev pa moti preveč
// elementov – zato brez pasic, vrtiljakov, priporočil in neskončnega drsenja).
//
// Vrstni red je res časoven (datum PRVE objave), upošteva izbrano lokacijo in razdaljo.
// Iskanje deluje tudi, če se oglasi ne naložijo.

import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import IskalnaVrstica from '../components/IskalnaVrstica.jsx';
import IzbiraLokacije from '../components/IzbiraLokacije.jsx';
import KarticaOglasa, { OgrodjeKartice } from '../components/KarticaOglasa.jsx';
import Ikona from '../components/Ikona.jsx';
import { useLokacija } from '../components/LokacijaKontekst.jsx';
import { useObvestilo } from '../components/Obvestila.jsx';
import { PRIVZETO, poisci } from '../lib/iskanje.js';
import { naslednjaRazdalja, opisLokacije, opisRazdalje, razdaljaDoOglasa } from '../lib/lokacija.js';
import { naloziOglase } from '../lib/shramba.js';

const NAJVEC = 4;

export default function ZacetnaStran() {
  const [params] = useSearchParams();
  const simuliraj = params.get('simuliraj'); // 'nalaganje' | 'napaka' – za preverjanje stanj
  const { lokacija, nastavi } = useLokacija();
  const obvesti = useObvestilo();
  const [nalaganje, setNalaganje] = useState({ faza: 'nalaganje', oglasi: [] });
  const [poskus, setPoskus] = useState(0);

  useEffect(() => {
    document.title = 'Boljša – spletni oglasnik';
  }, []);

  useEffect(() => {
    let velja = true;
    setNalaganje((s) => ({ ...s, faza: 'nalaganje' }));
    // Simulirana napaka velja samo za prvi poskus (»Poskusi znova« nato uspe).
    naloziOglase({ simuliraj: poskus === 0 ? simuliraj : null }).then(
      (oglasi) => velja && setNalaganje({ faza: 'nalozeno', oglasi }),
      () => velja && setNalaganje({ faza: 'napaka', oglasi: [] }),
    );
    return () => {
      velja = false;
    };
  }, [simuliraj, poskus]);

  const { faza, oglasi } = nalaganje;
  const pogoji = useMemo(() => ({ ...PRIVZETO, lokacija }), [lokacija]);
  const najnovejsi = useMemo(() => poisci(oglasi, pogoji).slice(0, NAJVEC), [oglasi, pogoji]);
  const naslednja = useMemo(
    () => (faza === 'nalozeno' && najnovejsi.length === 0 ? naslednjaRazdalja(lokacija, (l) => poisci(oglasi, { ...PRIVZETO, lokacija: l }).length) : null),
    [faza, najnovejsi.length, lokacija, oglasi],
  );

  function razsiriObmocje() {
    if (!naslednja) return;
    nastavi({ ...lokacija, radijKm: naslednja.radijKm });
    obvesti(`Območje je razširjeno: ${opisRazdalje(naslednja.radijKm)}.`);
  }

  return (
    <div className="zacetna">
      <section className="zacetna__iskanje" aria-labelledby="zacetna-naslov">
        <h1 id="zacetna-naslov" className="zacetna__naslov">
          Kaj iščete?
        </h1>
        <IskalnaVrstica velika dodatek={<IzbiraLokacije oglasi={faza === 'nalozeno' ? oglasi : null} />} />
      </section>

      <section className="nazadnje" aria-labelledby="nazadnje-naslov" aria-busy={faza === 'nalaganje'}>
        <div className="nazadnje__glava">
          <h2 id="nazadnje-naslov" className="nazadnje__naslov">
            Nazadnje dodano
          </h2>
          <p className="nazadnje__lokacija">
            <Ikona ime="lokacija" velikost={16} />
            {lokacija.radijKm === null ? 'Vsa Slovenija' : `v okolici: ${opisLokacije(lokacija)}`}
          </p>
        </div>

        {faza === 'nalaganje' && (
          <div className="nazadnje__mreza">
            {Array.from({ length: NAJVEC }, (_, i) => (
              <OgrodjeKartice key={i} />
            ))}
            <p className="vidno-skrito" role="status">
              Nalagam oglase …
            </p>
          </div>
        )}

        {faza === 'napaka' && (
          <div className="sporocilo-polje sporocilo-polje--napaka" role="alert">
            <Ikona ime="opozorilo" velikost={20} />
            <div>
              <p>Oglasov trenutno ni bilo mogoče naložiti. Iskanje deluje normalno.</p>
              <button type="button" className="gumb gumb--sekundarni gumb--m" onClick={() => setPoskus((p) => p + 1)}>
                <Ikona ime="osvezi" velikost={18} />
                Poskusi znova
              </button>
            </div>
          </div>
        )}

        {faza === 'nalozeno' && najnovejsi.length === 0 && (
          <div className="nazadnje__prazno">
            <p>V tej okolici še ni oglasov.</p>
            {naslednja && (
              <button type="button" className="gumb gumb--sekundarni gumb--m" onClick={razsiriObmocje}>
                Razširi območje
                <span className="vidno-skrito"> na {opisRazdalje(naslednja.radijKm)}</span>
              </button>
            )}
          </div>
        )}

        {faza === 'nalozeno' && najnovejsi.length > 0 && (
          <>
            <ul className="nazadnje__mreza">
              {najnovejsi.map((o) => (
                <li key={o.id}>
                  <KarticaOglasa
                    oglas={o}
                    postavitev="mreza"
                    naslovniNivo="h3"
                    razdalja={lokacija.radijKm !== null ? razdaljaDoOglasa(o, lokacija.kraj) : null}
                  />
                </li>
              ))}
            </ul>
            <div className="nazadnje__vse">
              <Link to="/iskanje" className="gumb gumb--sekundarni">
                Prikaži vse
                <span className="vidno-skrito"> oglase od najnovejšega</span>
                <Ikona ime="desno" velikost={20} />
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
