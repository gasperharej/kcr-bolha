// Kratka obvestila (»toast«) v spodnjem delu zaslona, npr. »Sporočilo je poslano«.
// Bralniki zaslona jih preberejo prek aria-live.

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Ikona from './Ikona.jsx';

const ObvestilaKontekst = createContext(() => {});

export function useObvestilo() {
  return useContext(ObvestilaKontekst);
}

export function ObvestilaProvider({ children }) {
  const [obvestilo, setObvestilo] = useState(null);
  const casovnik = useRef(null);

  const pokazi = useCallback((besedilo) => {
    clearTimeout(casovnik.current);
    setObvestilo({ besedilo, kljuc: Date.now() });
    casovnik.current = setTimeout(() => setObvestilo(null), 5000);
  }, []);

  return (
    <ObvestilaKontekst.Provider value={pokazi}>
      {children}
      <div className="obvestilo-podrocje" role="status" aria-live="polite">
        {obvestilo && (
          <div className="obvestilo" key={obvestilo.kljuc}>
            <Ikona ime="kljukica" velikost={20} />
            <span>{obvestilo.besedilo}</span>
            <button type="button" className="obvestilo__zapri" onClick={() => setObvestilo(null)} aria-label="Zapri obvestilo">
              <Ikona ime="x" velikost={18} />
            </button>
          </div>
        )}
      </div>
    </ObvestilaKontekst.Provider>
  );
}
