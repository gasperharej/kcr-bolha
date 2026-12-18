// Glava strani (Figma: Glava – Osnovna, Iskanje, Objava).
//   Osnovna (začetna stran): logotip + »Objavi oglas«; iskanje je osrednji element strani.
//   Iskanje (ostale strani): logotip + iskalna vrstica M + »Objavi oglas«.
//   Objava (#/objavi): logotip + »Prekliči objavo«.
// »Objavi oglas« je sekundarni gumb – oranžna je samo za glavno dejanje zaslona.

import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import logotip from '../assets/znamka/boljsa-logotip.svg';
import { izParametrov } from '../lib/iskanje.js';
import { mojiOglasi, osnutekImaPodatke, pozabiOsnutek } from '../lib/shramba.js';
import IskalnaVrstica from './IskalnaVrstica.jsx';
import Ikona from './Ikona.jsx';

export function Logotip() {
  return (
    <Link to="/" className="logotip" aria-label="Boljša – na začetno stran">
      <img src={logotip} alt="" width="80" height="51" />
    </Link>
  );
}

export default function Glava() {
  const { pathname, state } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const naZacetni = pathname === '/';
  const naObjavi = pathname === '/objavi';
  const naIskanju = pathname === '/iskanje';
  const imaMojeOglase = mojiOglasi().length > 0;

  // Na strani oglasa, odprtega iz rezultatov, iskalna vrstica pokaže zadnje iskanje,
  // da uporabnik vidi, od kod je prišel, in ga lahko le popravi.
  let izvor = new URLSearchParams();
  if (naIskanju) izvor = params;
  else if (typeof state?.nazaj === 'string' && state.nazaj.startsWith('/iskanje')) {
    izvor = new URLSearchParams(state.nazaj.split('?')[1] ?? '');
  }
  const pogoji = izParametrov(izvor);

  function prekliciObjavo() {
    if (osnutekImaPodatke() && !window.confirm('Prekličem objavo? Vneseni podatki in fotografije bodo izbrisani.')) return;
    pozabiOsnutek();
    navigate('/');
  }

  return (
    <header className="glava">
      <div className="glava__notranje">
        <Logotip />
        {!naZacetni && !naObjavi && (
          <div className="glava__iskanje">
            {/* key: ob vsakem novem iskanju se polja napolnijo s trenutnimi pogoji */}
            <IskalnaVrstica key={pathname + '?' + izvor.toString()} pogoji={pogoji} />
          </div>
        )}
        <div className="glava__dejanja">
          {naObjavi ? (
            <button type="button" className="gumb gumb--besedilni gumb--brez-crte" onClick={prekliciObjavo}>
              <Ikona ime="x" velikost={20} />
              Prekliči objavo
            </button>
          ) : (
            <>
              {imaMojeOglase && (
                <NavLink to="/moji-oglasi" className="gumb gumb--besedilni gumb--m glava__moji">
                  Moji oglasi
                </NavLink>
              )}
              <NavLink to="/objavi" className="gumb gumb--sekundarni gumb--m">
                <Ikona ime="plus" velikost={20} />
                Objavi oglas
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
