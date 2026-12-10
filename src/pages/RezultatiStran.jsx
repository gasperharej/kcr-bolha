// Stran z rezultati iskanja (Figma: query): panel »Filtri« levo, kartice oglasov desno.
// Vsi iskalni pogoji so v URL-ju, zato gumb »Nazaj« in osvežitev strani ohranita rezultate.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import KarticaOglasa from '../components/KarticaOglasa.jsx';
import PanelFiltrov from '../components/PanelFiltrov.jsx';
import Ikona from '../components/Ikona.jsx';
import { najdiKategorijo } from '../data/kategorije.js';
import { formatCena, steviloOglasov } from '../lib/format.js';
import {
  FILTRI,
  PRIVZETO,
  RAZVRSTITVE,
  izParametrov,
  izhodisceZa,
  poisci,
  razdaljaDoOglasa,
  vParametre,
} from '../lib/iskanje.js';
import { vsiOglasi } from '../lib/shramba.js';

// Seznam prikazujemo po delih, da je stran pregledna in hitra tudi pri veliko zadetkih.
const NA_STRAN = 20;
const KLJUC_PRIKAZANIH = 'kcr-bolha:prikazanih';

/** Koliko oglasov je bilo prikazanih za ta iskanja (da gumb »Nazaj« z oglasa ne skrije že odprtih). */
function shranjenoPrikazanih(iskanje) {
  try {
    const s = JSON.parse(sessionStorage.getItem(KLJUC_PRIKAZANIH) ?? 'null');
    return s?.iskanje === iskanje ? s.stevilo : NA_STRAN;
  } catch {
    return NA_STRAN;
  }
}

export default function RezultatiStran() {
  const [params, setParams] = useSearchParams();
  const pogoji = izParametrov(params);
  const oglasi = useMemo(() => vsiOglasi(), []);
  const zadetki = poisci(oglasi, pogoji);
  const izhodisce = izhodisceZa(pogoji);
  const poRazdalji = pogoji.razvrsti === 'najblizje';
  const [filtriOdprti, setFiltriOdprti] = useState(false);

  const iskanje = params.toString();
  const [prikaz, setPrikaz] = useState(() => ({ iskanje, stevilo: shranjenoPrikazanih(iskanje) }));
  // Novo iskanje ali spremenjen filter: spet začnemo s prvimi oglasi.
  if (prikaz.iskanje !== iskanje) setPrikaz({ iskanje, stevilo: NA_STRAN });
  const prikazanih = prikaz.iskanje === iskanje ? prikaz.stevilo : NA_STRAN;
  const prviNovi = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(KLJUC_PRIKAZANIH, JSON.stringify(prikaz));
  }, [prikaz]);

  function prikaziVec() {
    prviNovi.current = zadetki[prikazanih]?.id ?? null;
    setPrikaz({ iskanje, stevilo: prikazanih + NA_STRAN });
  }

  // Po »Prikaži več« premaknemo fokus na prvi novi oglas (pomembno za tipkovnico in bralnike zaslona).
  useEffect(() => {
    if (!prviNovi.current) return;
    document.querySelector(`#oglas-${prviNovi.current}-naslov a`)?.focus();
    prviNovi.current = null;
  }, [prikazanih]);

  const spremeni = (novi) => setParams(vParametre(novi), { replace: true });

  const imeKategorije = pogoji.kategorije.length === 1 ? najdiKategorijo(pogoji.kategorije[0])?.ime : null;
  const naslov = pogoji.q
    ? `Rezultati za »${pogoji.q}«`
    : pogoji.prodajalec
      ? `Oglasi prodajalca ${pogoji.prodajalec}`
      : (imeKategorije ?? (pogoji.kategorije.length > 1 ? 'Oglasi v izbranih kategorijah' : 'Vsi oglasi'));

  useEffect(() => {
    document.title = `${naslov} – Oglasnik`;
  }, [naslov]);

  // Aktivni pogoji kot »čipi« z gumbom ×, da jih lahko uporabnik posamič odstrani.
  const aktivni = [];
  pogoji.kategorije.forEach((k) =>
    aktivni.push({ ime: najdiKategorijo(k)?.ime ?? k, odstrani: { kategorije: pogoji.kategorije.filter((x) => x !== k) } }),
  );
  if (pogoji.od !== '' || pogoji.do !== '') {
    const od = pogoji.od !== '' ? `od ${formatCena(Number(pogoji.od))}` : '';
    const doC = pogoji.do !== '' ? `do ${formatCena(Number(pogoji.do))}` : '';
    aktivni.push({ ime: `Cena ${od} ${doC}`.replace(/\s+/g, ' ').trim(), odstrani: { od: '', do: '' } });
  }
  if (pogoji.kraj) aktivni.push({ ime: `Lokacija: ${pogoji.kraj}`, odstrani: { kraj: '' } });
  if (pogoji.vrsta !== 'prodam') aktivni.push({ ime: pogoji.vrsta === 'kupim' ? 'Samo »kupim«' : 'Prodam in kupim', odstrani: { vrsta: 'prodam' } });
  pogoji.filtri.forEach((f) =>
    aktivni.push({ ime: FILTRI.find((x) => x.id === f)?.ime ?? f, odstrani: { filtri: pogoji.filtri.filter((x) => x !== f) } }),
  );
  if (pogoji.prodajalec) aktivni.push({ ime: `Prodajalec: ${pogoji.prodajalec}`, odstrani: { prodajalec: '' } });

  const steviloFiltrov = pogoji.filtri.length + (pogoji.vrsta !== 'prodam' ? 1 : 0);

  return (
    <div className="rezultati">
      <div className="rezultati__stranski">
        <button
          type="button"
          className="gumb gumb--obroba rezultati__filtri-gumb"
          aria-expanded={filtriOdprti}
          aria-controls="panel-filtrov"
          onClick={() => setFiltriOdprti((o) => !o)}
        >
          <Ikona ime="filter" velikost={20} />
          Filtri{steviloFiltrov > 0 && <span className="znacka">{steviloFiltrov}</span>}
          <Ikona ime={filtriOdprti ? 'gor' : 'dol'} velikost={18} />
        </button>
        <div id="panel-filtrov" className={`rezultati__filtri ${filtriOdprti ? 'je-odprto' : ''}`}>
          <PanelFiltrov pogoji={pogoji} oglasi={oglasi} onSpremeni={spremeni} />
        </div>
      </div>

      <section className="rezultati__seznam" aria-labelledby="rezultati-naslov">
        <div className="rezultati__glava">
          <div>
            <h1 id="rezultati-naslov" className="rezultati__naslov">
              {naslov}
            </h1>
            <p className="rezultati__stevilo" role="status">
              {steviloOglasov(zadetki.length)}
            </p>
          </div>
          <div className="rezultati__razvrsti">
            <label htmlFor="razvrsti">Razvrsti:</label>
            <select
              id="razvrsti"
              className="vnos izbirnik"
              value={pogoji.razvrsti}
              onChange={(e) => spremeni({ ...pogoji, razvrsti: e.target.value })}
            >
              {RAZVRSTITVE.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.ime}
                </option>
              ))}
            </select>
          </div>
        </div>

        {poRazdalji && (
          <p className="namig rezultati__namig">
            <Ikona ime="lokacija" velikost={18} /> Razdalje so izračunane od kraja <strong>{izhodisce.ime}</strong>
            {!pogoji.kraj && ' (privzeta lokacija – drug kraj vpiši pod »Več možnosti«)'}.
          </p>
        )}

        {aktivni.length > 0 && (
          <ul className="aktivni" aria-label="Uporabljeni pogoji">
            {aktivni.map((a) => (
              <li key={a.ime}>
                <button type="button" className="cip cip--aktiven" onClick={() => spremeni({ ...pogoji, ...a.odstrani })}>
                  {a.ime}
                  <Ikona ime="x" velikost={16} debelina={2.6} />
                  <span className="vidno-skrito">(odstrani)</span>
                </button>
              </li>
            ))}
            {aktivni.length > 1 && (
              <li>
                <button
                  type="button"
                  className="gumb gumb--besedilo"
                  onClick={() => spremeni({ ...PRIVZETO, q: pogoji.q, razvrsti: pogoji.razvrsti })}
                >
                  Počisti vse
                </button>
              </li>
            )}
          </ul>
        )}

        {zadetki.length > 0 ? (
          <>
            <ol className="seznam-oglasov">
              {zadetki.slice(0, prikazanih).map((o) => (
                <li key={o.id}>
                  <KarticaOglasa oglas={o} razdalja={poRazdalji ? razdaljaDoOglasa(o, izhodisce) : null} />
                </li>
              ))}
            </ol>
            {zadetki.length > prikazanih && (
              <div className="rezultati__vec">
                <p className="namig">
                  Prikazanih {prikazanih} od {zadetki.length}
                </p>
                <button type="button" className="gumb gumb--obroba" onClick={prikaziVec}>
                  Prikaži več oglasov
                  <Ikona ime="dol" velikost={18} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="prazno">
            <Ikona ime="lupa" velikost={48} debelina={1.5} />
            <h2>Ni oglasov, ki bi ustrezali vsem pogojem.</h2>
            <p>Poskusi z drugačnim ali krajšim iskalnim nizom ali odstrani kakšen filter.</p>
            {aktivni.length > 0 && (
              <button type="button" className="gumb gumb--temen" onClick={() => spremeni({ ...PRIVZETO, q: pogoji.q })}>
                Odstrani vse filtre
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
