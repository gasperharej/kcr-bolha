// Drobtine (breadcrumbs) – prikažejo, kje v strukturi je uporabnik, in omogočajo
// vrnitev na kategorijo ali na prejšnje rezultate iskanja (Figma: result).

import { Link } from 'react-router-dom';

export default function Drobtine({ deli }) {
  return (
    <nav aria-label="Drobtine" className="drobtine">
      <ol>
        {deli.map((del, i) => (
          <li key={del.ime + i}>
            {del.pot ? (
              <Link to={del.pot} state={del.state}>
                {del.ime}
              </Link>
            ) : (
              <span>{del.ime}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
