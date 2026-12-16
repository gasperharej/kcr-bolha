// Fotografija oglasa ali nevtralna nadomestna ploščica, če oglas fotografije nima:
// ikona kategorije in napis »Brez fotografije«. Namenoma ne uporabljamo splošne
// slike, ki bi bila videti kot pravi izdelek.

import Ikona, { IKONE_KATEGORIJ } from './Ikona.jsx';

export default function Fotografija({ src, alt, kategorija = null, className = '', velikostIkone = 40 }) {
  if (!src) {
    return (
      <div className={`fotografija fotografija--prazna ${className}`} role="img" aria-label="Brez fotografije">
        <Ikona ime={IKONE_KATEGORIJ[kategorija] ?? 'slika'} velikost={velikostIkone} debelina={1.5} />
        <span aria-hidden="true">Brez fotografije</span>
      </div>
    );
  }
  return <img className={`fotografija ${className}`} src={src} alt={alt} loading="lazy" decoding="async" />;
}
