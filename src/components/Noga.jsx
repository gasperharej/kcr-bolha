// Noga z gumbom »Ponastavi prototip« – moderator testa uporabnosti z njim
// pred vsakim udeležencem pobriše objavljene oglase in poslana sporočila.

import { useNavigate } from 'react-router-dom';
import { ponastavi } from '../lib/shramba.js';
import { useObvestilo } from './Obvestila.jsx';
import Ikona from './Ikona.jsx';

export default function Noga() {
  const navigate = useNavigate();
  const obvesti = useObvestilo();

  function ponastaviPrototip() {
    if (!window.confirm('Ponastavim prototip? Izbrisani bodo objavljeni oglasi in poslana sporočila.')) return;
    ponastavi();
    navigate('/');
    obvesti('Prototip je ponastavljen.');
  }

  return (
    <footer className="noga">
      <div className="noga__notranje">
        <p>
          Prototip za predmet Komunikacija človek–računalnik (UL FRI, 2026/27), skupina 05. Vsi oglasi so testni.
        </p>
        <button type="button" className="gumb gumb--besedilo noga__ponastavi" onClick={ponastaviPrototip}>
          <Ikona ime="osvezi" velikost={18} /> Ponastavi prototip
        </button>
      </div>
    </footer>
  );
}
