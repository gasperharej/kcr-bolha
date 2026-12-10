// Fotografija oglasa ali nevtralna nadomestna slika, če oglas fotografij nima.

import Ikona from './Ikona.jsx';

export default function Fotografija({ src, alt, className = '' }) {
  if (!src) {
    return (
      <div className={`fotografija fotografija--prazna ${className}`} role="img" aria-label={`${alt} – brez fotografije`}>
        <Ikona ime="slika" velikost={40} debelina={1.5} />
        <span aria-hidden="true">Brez fotografije</span>
      </div>
    );
  }
  return <img className={`fotografija ${className}`} src={src} alt={alt} loading="lazy" decoding="async" />;
}
