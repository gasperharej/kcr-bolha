// Začetna stran (Figma: search-osnovno / search-razširjeno): samo iskanje,
// brez oglasnih pasic in drugih motečih elementov (15/18 anketirancev jih moti).

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { KATEGORIJE } from '../data/kategorije.js';
import IskalnaVrstica from '../components/IskalnaVrstica.jsx';

export default function ZacetnaStran() {
  useEffect(() => {
    document.title = 'Oglasnik – iskanje oglasov';
  }, []);

  return (
    <div className="zacetna">
      <h1 className="zacetna__naslov">Kaj iščeš?</h1>
      <IskalnaVrstica velika />

      <nav className="zacetna__kategorije" aria-label="Brskaj po kategorijah">
        <h2 className="vidno-skrito">Brskaj po kategorijah</h2>
        <ul>
          {KATEGORIJE.map((k) => (
            <li key={k.id}>
              <Link to={`/iskanje?kat=${k.id}`} className="zacetna__kategorija">
                {k.ime}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="zacetna__objavi">
        Imaš kaj za prodati? <Link to="/objavi">Objavi oglas</Link>
      </p>
    </div>
  );
}
