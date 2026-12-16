// Noga z gumbom »Ponastavi prototip« – moderator testa uporabnosti z njim
// pred vsakim udeležencem pobriše objavljene oglase, poslana sporočila in izbrano lokacijo.

import { useNavigate } from 'react-router-dom';
import { PRIVZETA_LOKACIJA } from '../lib/lokacija.js';
import { ponastavi } from '../lib/shramba.js';
import { useLokacija } from './LokacijaKontekst.jsx';
import { useObvestilo } from './Obvestila.jsx';
import Ikona from './Ikona.jsx';

export default function Noga() {
  const navigate = useNavigate();
  const obvesti = useObvestilo();
  const { nastavi } = useLokacija();

  function ponastaviPrototip() {
    if (!window.confirm('Ponastavim prototip? Izbrisani bodo objavljeni oglasi, poslana sporočila in izbrana lokacija.')) return;
    ponastavi();
    nastavi(PRIVZETA_LOKACIJA);
    navigate('/');
    obvesti('Prototip je ponastavljen.');
  }

  return (
    <footer className="noga">
      <div className="noga__notranje">
        <p>
          Boljša – prototip za predmet Komunikacija človek–računalnik (UL FRI, 2026/27), skupina 05. Vsi oglasi so testni.
        </p>
        <button type="button" className="gumb gumb--besedilni gumb--m" onClick={ponastaviPrototip}>
          <Ikona ime="osvezi" velikost={18} /> Ponastavi prototip
        </button>
      </div>
    </footer>
  );
}
