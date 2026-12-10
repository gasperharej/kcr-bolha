// Glava strani: logotip (pot na začetno stran), iskalna vrstica (razen na začetni
// strani, kjer je iskanje osrednji element) in gumb »Objavi oglas«.

import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { izParametrov } from '../lib/iskanje.js';
import IskalnaVrstica from './IskalnaVrstica.jsx';
import Ikona from './Ikona.jsx';

export function Logotip() {
  return (
    <Link to="/" className="logotip" aria-label="Oglasnik – na začetno stran">
      <span className="logotip__znak" aria-hidden="true">
        <Ikona ime="lupa" velikost={20} debelina={2.6} />
      </span>
      <span className="logotip__ime">oglasnik</span>
    </Link>
  );
}

export default function Glava() {
  const { pathname, state } = useLocation();
  const [params] = useSearchParams();
  const naZacetni = pathname === '/';
  const naIskanju = pathname === '/iskanje';
  // Na strani oglasa, odprtega iz rezultatov, iskalna vrstica pokaže zadnje iskanje,
  // da uporabnik vidi, od kod je prišel, in ga lahko le popravi.
  let izvor = new URLSearchParams();
  if (naIskanju) izvor = params;
  else if (typeof state?.nazaj === 'string' && state.nazaj.startsWith('/iskanje')) {
    izvor = new URLSearchParams(state.nazaj.split('?')[1] ?? '');
  }
  const pogoji = izParametrov(izvor);

  return (
    <header className="glava">
      <div className="glava__notranje">
        <Logotip />
        {!naZacetni && (
          <div className="glava__iskanje">
            {/* key: ob vsakem novem iskanju se polja napolnijo s trenutnimi pogoji */}
            <IskalnaVrstica key={pathname + '?' + izvor.toString()} pogoji={pogoji} />
          </div>
        )}
        <NavLink to="/objavi" className="gumb gumb--temen glava__objavi">
          <Ikona ime="plus" velikost={20} />
          Objavi oglas
        </NavLink>
      </div>
    </header>
  );
}
