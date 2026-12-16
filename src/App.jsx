// Usmerjanje med stranmi. HashRouter (#/iskanje ...) deluje na GitHub Pages
// brez nastavitev strežnika.

import { useEffect } from 'react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import Glava from './components/Glava.jsx';
import { LokacijaProvider } from './components/LokacijaKontekst.jsx';
import Noga from './components/Noga.jsx';
import { ObvestilaProvider } from './components/Obvestila.jsx';
import MojiOglasiStran from './pages/MojiOglasiStran.jsx';
import ObjaviStran from './pages/ObjaviStran.jsx';
import OglasStran from './pages/OglasStran.jsx';
import RezultatiStran from './pages/RezultatiStran.jsx';
import ZacetnaStran from './pages/ZacetnaStran.jsx';

/** Ob menjavi strani se pomakne na vrh (ne pa ob spremembi filtrov). */
function NaVrhObMenjavi() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NiStrani() {
  return (
    <div className="prazno prazno--stran">
      <h1>Strani ni mogoče najti</h1>
      <Link to="/" className="gumb gumb--primarni">
        Na začetno stran
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <LokacijaProvider>
        <ObvestilaProvider>
          <NaVrhObMenjavi />
          <a className="preskoci" href="#vsebina" onClick={(e) => { e.preventDefault(); document.getElementById('vsebina')?.focus(); }}>
            Preskoči na vsebino
          </a>
          <div className="aplikacija">
            <Glava />
            <main id="vsebina" className="vsebina" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<ZacetnaStran />} />
                <Route path="/iskanje" element={<RezultatiStran />} />
                <Route path="/oglas/:id" element={<OglasStran />} />
                <Route path="/objavi" element={<ObjaviStran />} />
                <Route path="/moji-oglasi" element={<MojiOglasiStran />} />
                <Route path="*" element={<NiStrani />} />
              </Routes>
            </main>
            <Noga />
          </div>
        </ObvestilaProvider>
      </LokacijaProvider>
    </HashRouter>
  );
}
