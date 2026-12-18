// Stran z rezultati iskanja (Figma D03, D04): panel »Filtri« levo, kartice oglasov desno.
// Nad seznamom sta vedno vidna čip lokacije in preklop »Samo s fotografijami«.
// Pogoji iskanja so v URL-ju (gumb »Nazaj« in osvežitev ohranita rezultate),
// lokacija pa je trajna nastavitev uporabnika (LokacijaKontekst).

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Ikona from '../components/Ikona.jsx';
import IzbiraLokacije from '../components/IzbiraLokacije.jsx';
import KarticaOglasa from '../components/KarticaOglasa.jsx';
import { useLokacija } from '../components/LokacijaKontekst.jsx';
import PanelFiltrov from '../components/PanelFiltrov.jsx';
import { najdiKategorijo, najdiPodkategorijo } from '../data/kategorije.js';
import { OGLAS, stevilo } from '../lib/besedilo.js';
import { steviloOglasov } from '../lib/format.js';
import {
  RAZVRSTITVE,
  aktivniPogoji,
  analizaPraznih,
  brezFiltrov,
  izParametrov,
  izhodisceZa,
  poisciZRazsiritvijo,
  razdaljaDoOglasa,
  vParametre,
} from '../lib/iskanje.js';
import { opisRazdalje } from '../lib/lokacija.js';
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

/** Prazno stanje (D04): pove, kateri pogoj je izločil zadetke, in ponudi popravek z enim klikom. */
function PraznoStanje({ oglasi, pogoji, spremeni }) {
  const a = useMemo(() => analizaPraznih(oglasi, pogoji), [oglasi, pogoji]);
  const { lokacija } = pogoji;
  const omejenaLokacija = lokacija && lokacija.radijKm !== null;

  const opisi = a.aktivni.map((p) => p.opis);
  if (omejenaLokacija) opisi.push(`do ${lokacija.radijKm} km od kraja ${lokacija.kraj.ime}`);

  let pojasnilo;
  if (pogoji.q && a.steviloZaPoizvedbo === 0) pojasnilo = `Za »${pogoji.q}« nismo našli nobenega oglasa, niti v vsej Sloveniji.`;
  else if (pogoji.q) pojasnilo = `Za »${pogoji.q}« imamo v vsej Sloveniji ${stevilo(a.steviloZaPoizvedbo, OGLAS)}, a noben ne ustreza vsem pogojem hkrati: ${opisi.join(', ')}.`;
  else pojasnilo = `Noben oglas ne ustreza vsem pogojem hkrati: ${opisi.join(', ')}.`;

  // Predlogi, razvrščeni po številu zadetkov (največ trije).
  const predlogi = a.predlogi.map((p) => ({
    kljuc: p.kljuc,
    napis: `Odstrani »${p.ime}«`,
    stevilo: p.stevilo,
    izvedi: () => spremeni({ ...pogoji, ...p.odstrani }),
  }));
  if (a.razdalja) {
    predlogi.push({
      kljuc: 'razdalja',
      napis: a.razdalja.radijKm === null ? 'Išči po vsej Sloveniji' : `Povečaj razdaljo na ${opisRazdalje(a.razdalja.radijKm)}`,
      stevilo: a.razdalja.stevilo,
      izvedi: () => spremeni({ ...pogoji, lokacija: { ...lokacija, radijKm: a.razdalja.radijKm } }),
    });
  }
  predlogi.sort((x, y) => y.stevilo - x.stevilo);
  const prikazani = predlogi.slice(0, 3);
  const ponudiPocisti = a.aktivni.length > 1 && a.steviloBrezFiltrov > 0;

  return (
    <div className="panel prazno">
      <span className="prazno__ikona" aria-hidden="true">
        <Ikona ime="lupaX" velikost={28} />
      </span>
      <h2 className="prazno__naslov">{opisi.length ? 'Ni oglasov, ki bi ustrezali vsem filtrom' : 'Ni zadetkov'}</h2>
      <p className="prazno__pojasnilo">{pojasnilo}</p>

      {(prikazani.length > 0 || ponudiPocisti) && (
        <>
          <p className="prazno__poskusi">Poskusite tole:</p>
          <div className="prazno__gumbi">
            {prikazani.map((p) => (
              <button key={p.kljuc} type="button" className="gumb gumb--sekundarni gumb--m" onClick={p.izvedi}>
                {p.kljuc === 'razdalja' ? <Ikona ime="lokacija" velikost={18} /> : <Ikona ime="x" velikost={18} />}
                {p.napis} ({stevilo(p.stevilo, OGLAS)})
              </button>
            ))}
            {ponudiPocisti && (
              <button type="button" className="gumb gumb--sekundarni gumb--m" onClick={() => spremeni(brezFiltrov(pogoji))}>
                Počisti vse filtre ({stevilo(a.steviloBrezFiltrov, OGLAS)})
              </button>
            )}
          </div>
        </>
      )}

      {pogoji.q && (
        <div className="prazno__nasveti">
          <p>Ali poiščite drugače:</p>
          <ul>
            <li>preverite črkovanje, npr. »iphone« namesto »ifone«,</li>
            <li>uporabite splošnejši izraz, npr. »telefon« namesto »iphone 8 64 gb«.</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default function RezultatiStran() {
  const [params, setParams] = useSearchParams();
  const { lokacija, nastavi } = useLokacija();
  const izUrl = useMemo(() => izParametrov(params), [params]);
  const pogoji = useMemo(() => ({ ...izUrl, lokacija }), [izUrl, lokacija]);
  const oglasi = useMemo(() => vsiOglasi(), []);
  const { zadetki, poKljucnih } = useMemo(() => poisciZRazsiritvijo(oglasi, pogoji), [oglasi, pogoji]);
  const izhodisce = izhodisceZa(pogoji);
  const pokaziRazdaljo = lokacija.radijKm !== null || pogoji.razvrsti === 'najblizje';
  const [filtriOdprti, setFiltriOdprti] = useState(false);

  const iskanje = params.toString() + '|' + lokacija.kraj.ime + lokacija.radijKm;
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

  /** Spremeni pogoje: lokacija gre v LokacijaKontekst, ostalo v URL. */
  function spremeni(novi) {
    const { lokacija: novaLokacija, ...ostalo } = novi;
    if (novaLokacija && novaLokacija !== lokacija) nastavi(novaLokacija);
    setParams(vParametre(ostalo), { replace: true });
  }

  const enaKategorija = pogoji.kategorije.length === 1 ? najdiKategorijo(pogoji.kategorije[0])?.ime : null;
  const enaPodkategorija = pogoji.podkategorije.length === 1 ? najdiPodkategorijo(pogoji.podkategorije[0])?.podkategorija.ime : null;
  const naslov = pogoji.q
    ? `Rezultati za »${pogoji.q}«`
    : pogoji.prodajalec
      ? `Oglasi prodajalca ${pogoji.prodajalec}`
      : (enaPodkategorija ?? enaKategorija ?? (pogoji.kategorije.length > 1 ? 'Oglasi v izbranih kategorijah' : 'Vsi oglasi'));

  useEffect(() => {
    document.title = `${naslov} – Boljša`;
  }, [naslov]);

  const aktivni = aktivniPogoji(pogoji).filter((p) => !p.brezCipa);
  const steviloFiltrov = pogoji.filtri.length + pogoji.kategorije.length + pogoji.podkategorije.length + (pogoji.vrsta !== 'prodam' ? 1 : 0) + (pogoji.od !== '' || pogoji.do !== '' ? 1 : 0);
  const podobneKategorije = poKljucnih
    ? [...new Set(zadetki.map((o) => najdiPodkategorijo(o.podkategorija)?.podkategorija.ime).filter(Boolean))].slice(0, 3)
    : [];

  return (
    <div className="rezultati">
      <div className="rezultati__stranski">
        <button
          type="button"
          className="gumb gumb--sekundarni gumb--m rezultati__filtri-gumb"
          aria-expanded={filtriOdprti}
          aria-controls="panel-filtrov"
          onClick={() => setFiltriOdprti((o) => !o)}
        >
          <Ikona ime="filter" velikost={20} />
          Filtri{steviloFiltrov > 0 && <span className="stevilka">{steviloFiltrov}</span>}
          <Ikona ime={filtriOdprti ? 'gor' : 'dol'} velikost={20} />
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
            <div className="izbirnik">
              <select id="razvrsti" value={pogoji.razvrsti} onChange={(e) => spremeni({ ...pogoji, razvrsti: e.target.value })}>
                {RAZVRSTITVE.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.ime}
                  </option>
                ))}
              </select>
              <Ikona ime="dol" velikost={20} />
            </div>
          </div>
        </div>

        <div className="rezultati__orodja">
          <IzbiraLokacije pogoji={izUrl} oglasi={oglasi} />
          <button
            type="button"
            className="cip cip--preklop"
            aria-pressed={pogoji.foto}
            onClick={() => spremeni({ ...pogoji, foto: !pogoji.foto })}
          >
            <Ikona ime={pogoji.foto ? 'kljukica' : 'kamera'} velikost={18} debelina={pogoji.foto ? 2.6 : 2} />
            Samo s fotografijami
          </button>
        </div>

        {aktivni.length > 0 && (
          <div className="aktivni">
            <span className="aktivni__oznaka" id="aktivni-oznaka">
              Aktivni filtri:
            </span>
            <ul aria-labelledby="aktivni-oznaka">
              {aktivni.map((a) => (
                <li key={a.kljuc}>
                  <button type="button" className="cip cip--aktiven" onClick={() => spremeni({ ...pogoji, ...a.odstrani })}>
                    {a.ime}
                    <Ikona ime="x" velikost={16} debelina={2.4} />
                    <span className="vidno-skrito">(odstrani)</span>
                  </button>
                </li>
              ))}
            </ul>
            {aktivni.length > 1 && (
              <button type="button" className="gumb gumb--besedilni gumb--m" onClick={() => spremeni(brezFiltrov(pogoji))}>
                Počisti vse
              </button>
            )}
          </div>
        )}

        {poKljucnih && zadetki.length > 0 && (
          <p className="sporocilo-polje sporocilo-polje--info">
            <Ikona ime="info" velikost={20} />
            <span>
              Noben oglas ne vsebuje besed »{pogoji.q}«. Prikazujemo podobne oglase iz kategorij: {podobneKategorije.join(', ')}.
            </span>
          </p>
        )}

        {zadetki.length > 0 ? (
          <>
            <ol className="seznam-oglasov">
              {zadetki.slice(0, prikazanih).map((o) => (
                <li key={o.id}>
                  <KarticaOglasa oglas={o} razdalja={pokaziRazdaljo ? razdaljaDoOglasa(o, izhodisce) : null} />
                </li>
              ))}
            </ol>
            {zadetki.length > prikazanih && (
              <div className="rezultati__vec">
                <p className="polje__pomoc">
                  Prikazanih {prikazanih} od {zadetki.length}
                </p>
                <button type="button" className="gumb gumb--sekundarni" onClick={prikaziVec}>
                  Prikaži več oglasov
                  <Ikona ime="dol" velikost={20} />
                </button>
              </div>
            )}
          </>
        ) : (
          <PraznoStanje oglasi={oglasi} pogoji={pogoji} spremeni={spremeni} />
        )}
      </section>
    </div>
  );
}
