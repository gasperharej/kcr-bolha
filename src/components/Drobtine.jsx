// Drobtine (breadcrumbs, Figma D05) – prikažejo, kje v strukturi je uporabnik, in omogočajo
// vrnitev na kategorijo, podkategorijo ali na prejšnje rezultate iskanja.

import { Link } from 'react-router-dom';
import Ikona from './Ikona.jsx';

export default function Drobtine({ deli }) {
  return (
    <nav aria-label="Drobtine" className="drobtine">
      <ol>
        {deli.map((del, i) => (
          <li key={del.ime + i}>
            {i > 0 && <Ikona ime="desno" velikost={16} />}
            {del.pot ? (
              <Link to={del.pot} state={del.state}>
                {del.ime}
              </Link>
            ) : (
              <span aria-current="page">{del.ime}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
