// Okno s sliko fotoaparata (na računalniku). Tok slike dobi od starša, ki je dovoljenje
// zahteval šele ob dotiku gumba »Fotografiraj«. Okno ostane odprto, da lahko uporabnik
// posname več fotografij zapored (spredaj, zadaj, napake). Fotoaparat ugasne starš ob zaprtju.

import { useEffect, useRef, useState } from 'react';
import { pomanjsajPlatno } from '../../lib/fotografije.js';
import { FOTOGRAFIJA, stevilo } from '../../lib/besedilo.js';
import Ikona from '../Ikona.jsx';

export default function KameraOkno({ tok, onPosnetek, onZapri, prostih }) {
  const okno = useRef(null);
  const video = useRef(null);
  const [posnetih, setPosnetih] = useState(0);

  useEffect(() => {
    const dialog = okno.current;
    if (!dialog.open) dialog.showModal();
    video.current.srcObject = tok;
  }, [tok]);

  function posnemi() {
    const v = video.current;
    if (!v.videoWidth) return;
    onPosnetek(pomanjsajPlatno(v, v.videoWidth, v.videoHeight));
    setPosnetih((n) => n + 1);
  }

  return (
    <dialog ref={okno} className="okno okno--kamera" aria-labelledby="kamera-naslov" onClose={onZapri}>
      <div className="okno__glava">
        <h2 id="kamera-naslov" className="okno__naslov">Fotografiraj</h2>
      </div>
      <video ref={video} className="kamera__slika" autoPlay playsInline muted />
      <p className="kamera__stanje" role="status">
        {posnetih > 0 ? `Posneto: ${stevilo(posnetih, FOTOGRAFIJA)}.` : 'Izdelek postavite v okvir in pritisnite »Posnemi«.'}
        {prostih === 0 && ' Dodali ste največ fotografij.'}
      </p>
      <div className="okno__noga">
        <button type="button" className="gumb gumb--sekundarni" onClick={() => okno.current.close()}>
          {posnetih > 0 ? 'Končano' : 'Zapri'}
        </button>
        <button type="button" className="gumb gumb--primarni" onClick={posnemi} disabled={prostih === 0}>
          <Ikona ime="kamera" velikost={20} />
          Posnemi
        </button>
      </div>
    </dialog>
  );
}
