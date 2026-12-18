// Uveljavljena lokacija (kraj + razdalja) za celo aplikacijo. Shrani se lokalno,
// zato ob naslednjem obisku ostane izbrana. Osnutek v oknu »Lokacija« je ločen
// (glej IzbiraLokacije.jsx) – tu je samo potrjena vrednost.

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { PRIVZETA_LOKACIJA, preberiLokacijo, shraniLokacijo } from '../lib/lokacija.js';

const Kontekst = createContext({ lokacija: PRIVZETA_LOKACIJA, nastavi: () => {} });

export function LokacijaProvider({ children }) {
  const [lokacija, setLokacija] = useState(preberiLokacijo);

  const nastavi = useCallback((nova) => {
    setLokacija(nova);
    shraniLokacijo(nova);
  }, []);

  const vrednost = useMemo(() => ({ lokacija, nastavi }), [lokacija, nastavi]);
  return <Kontekst.Provider value={vrednost}>{children}</Kontekst.Provider>;
}

export const useLokacija = () => useContext(Kontekst);
