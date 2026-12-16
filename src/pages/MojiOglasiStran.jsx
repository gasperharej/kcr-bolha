// »Moji oglasi«: oglasi, ki jih je uporabnik objavil v tem brskalniku. Pri oglasih »prodam«
// brez fotografije je gumb »Dodaj fotografijo« (fotografija ni obvezna, jo pa spodbujamo;
// pri oglasih »kupim« ne opozarjamo, enako kot pri objavi).

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DodajFotografije from '../components/DodajFotografije.jsx';
import KarticaOglasa from '../components/KarticaOglasa.jsx';
import Ikona from '../components/Ikona.jsx';
import { mojiOglasi } from '../lib/shramba.js';

export default function MojiOglasiStran() {
  const [oglasi, setOglasi] = useState(mojiOglasi);

  useEffect(() => {
    document.title = 'Moji oglasi – Boljša';
  }, []);

  return (
    <div className="moji">
      <h1 className="moji__naslov">Moji oglasi</h1>
      {oglasi.length === 0 ? (
        <div className="panel prazno">
          <p>Še nimate objavljenih oglasov.</p>
          <Link to="/objavi" className="gumb gumb--primarni">
            <Ikona ime="plus" velikost={20} />
            Objavi oglas
          </Link>
        </div>
      ) : (
        <ol className="seznam-oglasov">
          {oglasi.map((o) => (
            <li key={o.id} className="moji__oglas">
              <KarticaOglasa oglas={o} />
              {!o.slike?.length && o.vrsta !== 'kupim' && (
                <div className="moji__brez-foto">
                  <p>
                    <Ikona ime="kamera" velikost={18} /> Oglas nima fotografije, zato ga filter »Samo s fotografijami« skrije.
                  </p>
                  <DodajFotografije oglas={o} onDodano={() => setOglasi(mojiOglasi())} />
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
