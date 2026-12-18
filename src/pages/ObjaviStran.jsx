// Objava oglasa na ENI strani z oštevilčenimi razdelki (6/8 prodajalcev v anketi raje
// izpolni vse na eni strani; videz razdelkov in korakov sledi Figmi D06–D08):
//   1. Fotografije (prvo polje obrazca, neobvezne, a močno spodbujane)
//   2. Vrsta oglasa in kategorija (iskalnik kategorij)
//   3. Podatki (naslov, opis z vidnim minimumom, cena, stanje, lokacija)
//   4. Predogled kartice in »Objavi oglas«
// Gumb »Objavi oglas« je vedno aktiven. Ob napakah pomakne zaslon na prvo napačno polje,
// postavi vanj fokus in pokaže napako; vneseni podatki ostanejo. Osnutek se sproti
// shranjuje (sessionStorage), da se ob osvežitvi strani ne izgubi.

import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Ikona from '../components/Ikona.jsx';
import KarticaOglasa from '../components/KarticaOglasa.jsx';
import KrajVnos from '../components/KrajVnos.jsx';
import { useObvestilo } from '../components/Obvestila.jsx';
import FotografijeOglasa from '../components/objava/FotografijeOglasa.jsx';
import IzbiraKategorije from '../components/objava/IzbiraKategorije.jsx';
import PoljeOpisa from '../components/objava/PoljeOpisa.jsx';
import { najdiPodkategorijo } from '../data/kategorije.js';
import { POLJE, sklanjaj } from '../lib/besedilo.js';
import { danes, formatDatum, preberiCeno, STANJA } from '../lib/format.js';
import { krajPoImenu } from '../lib/lokacija.js';
import { besediloNapake, opisJeVeljaven, pocistiOpis } from '../lib/opis.js';
import { novaSifra, pozabiOsnutek, preberiOsnutek, shraniOglas, shraniOsnutek } from '../lib/shramba.js';

const NAJVEC_NASLOV = 70;

const PRAZEN = {
  slike: [], // [{ id, src }] – prva je naslovna
  vrsta: 'prodam', // prodam | kupim
  podkategorija: '',
  naslov: '',
  opis: '',
  cena: '',
  poDogovoru: false,
  podarim: false,
  stanje: '',
  unikatno: false,
  kraj: '', // ime kraja s seznama (nikoli točen naslov)
  opozoriloBrezFoto: false, // opozorilo »Objavite brez fotografije?« pokažemo največ enkrat na oglas
};

function zacetniOsnutek() {
  const o = preberiOsnutek();
  if (!o) return PRAZEN;
  // Starejši osnutki so imeli slike kot seznam nizov.
  const slike = (o.slike ?? []).map((s, i) => (typeof s === 'string' ? { id: `s${i}`, src: s } : s));
  return { ...PRAZEN, ...o, slike, vrsta: o.vrsta === 'kupim' ? 'kupim' : 'prodam', podarim: Boolean(o.podarim || o.vrsta === 'podarim') };
}

const brezCene = (o) => o.poDogovoru || (o.podarim && o.vrsta === 'prodam');

function napakaCene(o) {
  if (brezCene(o)) return null;
  if (!o.cena.trim()) return 'Vpišite ceno v evrih ali izberite »Cena po dogovoru«.';
  const cena = preberiCeno(o.cena);
  if (cena === null) return 'Cena mora biti število, npr. 450. Če je ne želite navesti, izberite »Cena po dogovoru«.';
  if (cena < 0) return 'Cena ne more biti negativna.';
  return null;
}

/** Napake po poljih, v vrstnem redu na strani (prva dobi fokus). */
function preveri(o) {
  const n = {};
  if (!o.podkategorija) n.kategorija = 'Izberite kategorijo, da bodo oglas našli pravi kupci.';
  if (!o.naslov.trim()) n.naslov = 'Vpišite naslov oglasa.';
  if (!opisJeVeljaven(o.opis)) n.opis = besediloNapake(o.opis);
  const cena = napakaCene(o);
  if (cena) n.cena = cena;
  if (!o.stanje) n.stanje = 'Izberite stanje izdelka.';
  if (!krajPoImenu(o.kraj)) n.kraj = 'Vpišite kraj ali poštno številko in izberite predlog s seznama.';
  return n;
}

const IMENA_POLJ = { kategorija: 'Kategorija', naslov: 'Naslov oglasa', opis: 'Opis', cena: 'Cena', stanje: 'Stanje', kraj: 'Lokacija' };

/** Cena za oglas: 0 = podarim, null = po dogovoru, undefined = še ni vpisana (samo v predogledu). */
function cenaOglasa(o) {
  if (o.podarim && o.vrsta === 'prodam') return 0;
  if (o.poDogovoru) return null;
  return preberiCeno(o.cena) ?? undefined;
}

/** Oglas, kot ga bo videl kupec (za predogled in za objavo). */
function sestaviOglas(o, id = 'predogled') {
  const kat = najdiPodkategorijo(o.podkategorija);
  return {
    id,
    vrsta: o.vrsta,
    naslov: o.naslov.trim(),
    opis: pocistiOpis(o.opis),
    cena: cenaOglasa(o),
    stanje: o.stanje,
    unikatno: o.unikatno,
    kategorija: kat?.kategorija.id ?? 'drugo',
    podkategorija: kat?.podkategorija.id ?? '',
    kraj: o.kraj,
    prodajalec: { ime: 'Moj_profil', preverjen: false },
    prvaObjava: danes(),
    osvezeno: null,
    slike: o.slike.map((s) => s.src),
  };
}

function Razdelek({ st, naslov, opravljeno, children, id }) {
  return (
    <section className="panel razdelek-objave" aria-labelledby={id}>
      <h2 className="razdelek-objave__naslov" id={id}>
        <span className={`korak__stevilka ${opravljeno ? 'korak__stevilka--opravljen' : ''}`} aria-hidden="true">
          {opravljeno ? <Ikona ime="kljukica" velikost={16} debelina={3} /> : st}
        </span>
        {naslov}
        {opravljeno && <span className="vidno-skrito"> (izpolnjeno)</span>}
      </h2>
      {children}
    </section>
  );
}

function Napaka({ id, besedilo }) {
  if (!besedilo) return null;
  return (
    <p className="polje__napaka" id={id}>
      <Ikona ime="opozorilo" velikost={18} />
      {besedilo}
    </p>
  );
}

const brezGibanja = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function ObjaviStran() {
  const id = useId();
  const navigate = useNavigate();
  const obvesti = useObvestilo();
  const [oglas, setOglas] = useState(zacetniOsnutek);
  const [poskus, setPoskus] = useState(false); // ali je uporabnik že poskusil objaviti
  const [cenaDotaknjena, setCenaDotaknjena] = useState(false);
  const [napakaOpisa, setNapakaOpisa] = useState(false);
  const [okno, setOkno] = useState(false); // »Objavite brez fotografije?«
  const gumbFotografiraj = useRef(null);
  const poljeOpisa = useRef(null);
  const oknoRef = useRef(null);

  useEffect(() => {
    document.title = 'Objavi oglas – Boljša';
  }, []);

  useEffect(() => {
    shraniOsnutek(oglas);
  }, [oglas]);

  useEffect(() => {
    if (okno && !oknoRef.current.open) oknoRef.current.showModal();
  }, [okno]);

  const posodobi = (polje, vrednost) => setOglas((o) => ({ ...o, [polje]: vrednost }));
  const spremeniSlike = (f) => setOglas((o) => ({ ...o, slike: typeof f === 'function' ? f(o.slike) : f }));

  const napake = preveri(oglas);
  const vidna = (polje) => {
    if (polje === 'opis') return napakaOpisa ? (napake.opis ?? null) : null;
    if (polje === 'cena') return poskus || (cenaDotaknjena && oglas.cena.trim()) ? (napake.cena ?? null) : null;
    return poskus ? (napake[polje] ?? null) : null;
  };
  const opisi = (polje, ...drugi) => [...drugi, vidna(polje) ? `${id}-${polje}-napaka` : null].filter(Boolean).join(' ') || undefined;
  const steviloNapak = poskus ? Object.keys(napake).length : 0;
  const kupim = oglas.vrsta === 'kupim';
  const kat = najdiPodkategorijo(oglas.podkategorija);
  const cenaOnemogocena = brezCene(oglas);

  const idPolja = (polje) => (polje === 'stanje' ? `${id}-stanje-novo` : `${id}-${polje}`);

  function pojdiNa(el) {
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: brezGibanja() ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  }

  function objavi() {
    oknoRef.current?.close();
    const novi = sestaviOglas(oglas, novaSifra());
    let shranjeno = shraniOglas(novi);
    let brezSlik = false;
    if (!shranjeno && novi.slike.length) {
      // V brskalniku ni dovolj prostora za fotografije: objavimo vsaj besedilo.
      shranjeno = shraniOglas({ ...novi, slike: [] });
      brezSlik = shranjeno;
    }
    if (!shranjeno) {
      obvesti('Oglasa ni bilo mogoče shraniti v tem brskalniku. Vaši podatki so ostali v obrazcu.');
      return;
    }
    pozabiOsnutek();
    obvesti(brezSlik ? 'Oglas je objavljen, fotografij pa ni bilo mogoče shraniti. Dodate jih lahko na strani oglasa.' : 'Oglas je objavljen.');
    navigate(`/oglas/${novi.id}`);
  }

  function oddaj(e) {
    e.preventDefault();
    const seznam = Object.keys(napake);
    if (seznam.length) {
      setPoskus(true);
      if (napake.opis) setNapakaOpisa(true);
      if (napake.cena) setCenaDotaknjena(true);
      requestAnimationFrame(() => pojdiNa(document.getElementById(idPolja(seznam[0]))));
      return;
    }
    // Opozorilo brez fotografije: največ enkrat na oglas, ne pri oglasih »kupim«.
    if (!oglas.slike.length && !kupim && !oglas.opozoriloBrezFoto) {
      posodobi('opozoriloBrezFoto', true);
      setOkno(true);
      return;
    }
    objavi();
  }

  function dodajFotografijoIzOkna() {
    oknoRef.current?.close();
    requestAnimationFrame(() => pojdiNa(gumbFotografiraj.current));
  }

  const predogled = sestaviOglas(oglas);
  const podatkiIzpolnjeni = !napake.naslov && !napake.opis && !napake.cena && !napake.stanje && !napake.kraj;

  return (
    <div className="objavi">
      <header className="objavi__glava">
        <h1 className="objavi__naslov">Objavi oglas</h1>
        <p className="objavi__uvod">Vse izpolnite na tej strani. Vneseni podatki se sproti shranjujejo, zato jih lahko kadar koli popravite.</p>
      </header>

      <form className="objavi__obrazec" onSubmit={oddaj} noValidate>
        <Razdelek st={1} id={`${id}-r1`} naslov="Fotografije" opravljeno={oglas.slike.length > 0}>
          <FotografijeOglasa
            id={`${id}-foto`}
            ref={gumbFotografiraj}
            slike={oglas.slike}
            onSpremeni={spremeniSlike}
            naslov={oglas.naslov.trim()}
            podkategorija={oglas.podkategorija}
          />
        </Razdelek>

        <Razdelek st={2} id={`${id}-r2`} naslov="Vrsta oglasa in kategorija" opravljeno={Boolean(kat)}>
          <fieldset className="polje">
            <legend className="polje__oznaka">Vrsta oglasa</legend>
            <div className="izbire-vrstica">
              {[
                ['prodam', 'Prodam'],
                ['kupim', 'Kupim'],
              ].map(([v, ime]) => (
                <label key={v} className="izbira">
                  <input type="radio" name={`${id}-vrsta`} value={v} checked={oglas.vrsta === v} onChange={() => posodobi('vrsta', v)} />
                  <span className="izbira__krog" aria-hidden="true" />
                  <span className="izbira__ime">{ime}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <IzbiraKategorije
            id={`${id}-kategorija`}
            podkategorija={oglas.podkategorija}
            onIzberi={(p) => posodobi('podkategorija', p)}
            napaka={vidna('kategorija')}
          />
        </Razdelek>

        <Razdelek st={3} id={`${id}-r3`} naslov="Podatki o oglasu" opravljeno={podatkiIzpolnjeni}>
          <div className="polje">
            <div className="polje__oznaka">
              <label htmlFor={`${id}-naslov`}>Naslov oglasa</label>
              <span className="polje__obveznost">Obvezno</span>
            </div>
            <input
              id={`${id}-naslov`}
              className={`vnos ${vidna('naslov') ? 'vnos--napaka' : ''}`}
              type="text"
              maxLength={NAJVEC_NASLOV}
              value={oglas.naslov}
              onChange={(e) => posodobi('naslov', e.target.value)}
              aria-required="true"
              aria-invalid={Boolean(vidna('naslov'))}
              aria-describedby={opisi('naslov', `${id}-naslov-namig`)}
            />
            <p className="polje__pomoc" id={`${id}-naslov-namig`}>
              Kaj {kupim ? 'iščete' : 'prodajate'}: znamka, model, velikost. Največ {NAJVEC_NASLOV} znakov.
            </p>
            <Napaka id={`${id}-naslov-napaka`} besedilo={vidna('naslov')} />
          </div>

          <PoljeOpisa
            id={`${id}-opis`}
            ref={poljeOpisa}
            opis={oglas.opis}
            onSpremeni={(v) => posodobi('opis', v)}
            podkategorija={oglas.podkategorija}
            napakaVidna={napakaOpisa}
            setNapakaVidna={setNapakaOpisa}
          />

          <div className="polje">
            <div className="polje__oznaka">
              <label htmlFor={`${id}-cena`}>{kupim ? 'Koliko ste pripravljeni plačati?' : 'Cena'}</label>
              <span className="polje__obveznost">Obvezno</span>
            </div>
            <div className="cena-objava">
              <div className={`vnos vnos--z-enoto ${vidna('cena') ? 'vnos--napaka' : ''} ${cenaOnemogocena ? 'vnos--onemogocen' : ''}`}>
                <input
                  id={`${id}-cena`}
                  type="text"
                  inputMode="decimal"
                  placeholder={cenaOnemogocena ? '' : 'npr. 450'}
                  value={cenaOnemogocena ? '' : oglas.cena}
                  disabled={cenaOnemogocena}
                  onChange={(e) => posodobi('cena', e.target.value)}
                  onBlur={() => setCenaDotaknjena(true)}
                  aria-invalid={Boolean(vidna('cena'))}
                  aria-describedby={opisi('cena', `${id}-cena-enota`)}
                />
                <span className="vnos__enota" id={`${id}-cena-enota`}>
                  <span aria-hidden="true">€</span>
                  <span className="vidno-skrito">v evrih</span>
                </span>
              </div>
              <div className="cena-objava__moznosti">
                <label className="potrditev">
                  <input
                    type="checkbox"
                    checked={oglas.poDogovoru}
                    onChange={(e) => setOglas((o) => ({ ...o, poDogovoru: e.target.checked, podarim: e.target.checked ? false : o.podarim }))}
                  />
                  <span className="potrditev__okvir" aria-hidden="true">
                    <Ikona ime="kljukica" velikost={14} debelina={3} />
                  </span>
                  <span className="potrditev__ime">Cena po dogovoru</span>
                </label>
                {!kupim && (
                  <label className="potrditev">
                    <input
                      type="checkbox"
                      checked={oglas.podarim}
                      onChange={(e) => setOglas((o) => ({ ...o, podarim: e.target.checked, poDogovoru: e.target.checked ? false : o.poDogovoru }))}
                    />
                    <span className="potrditev__okvir" aria-hidden="true">
                      <Ikona ime="kljukica" velikost={14} debelina={3} />
                    </span>
                    <span className="potrditev__ime">Podarim (brez cene)</span>
                  </label>
                )}
              </div>
            </div>
            <Napaka id={`${id}-cena-napaka`} besedilo={vidna('cena')} />
          </div>

          <fieldset className="polje" aria-describedby={opisi('stanje')}>
            <legend className="polje__oznaka">
              <span>Stanje</span>
              <span className="polje__obveznost">Obvezno</span>
            </legend>
            <div className="izbire-vrstica">
              {Object.entries(STANJA).map(([v, ime]) => (
                <label key={v} className="izbira">
                  <input
                    id={`${id}-stanje-${v}`}
                    type="radio"
                    name={`${id}-stanje`}
                    value={v}
                    checked={oglas.stanje === v}
                    onChange={() => posodobi('stanje', v)}
                  />
                  <span className="izbira__krog" aria-hidden="true" />
                  <span className="izbira__ime">{ime}</span>
                </label>
              ))}
            </div>
            <Napaka id={`${id}-stanje-napaka`} besedilo={vidna('stanje')} />
            <label className="potrditev">
              <input type="checkbox" checked={oglas.unikatno} onChange={(e) => posodobi('unikatno', e.target.checked)} />
              <span className="potrditev__okvir" aria-hidden="true">
                <Ikona ime="kljukica" velikost={14} debelina={3} />
              </span>
              <span className="potrditev__ime">
                Unikatno ali ročno izdelano <span className="polje__obveznost">Neobvezno</span>
              </span>
            </label>
          </fieldset>

          <KrajVnos
            id={`${id}-kraj`}
            oznaka="Lokacija"
            obveznost="Obvezno"
            namig="Kraj ali poštna številka. Točnega naslova ne objavimo."
            kraj={krajPoImenu(oglas.kraj)}
            onIzberi={(k) => posodobi('kraj', k?.ime ?? '')}
            obNeveljavnem="pocisti"
            napaka={vidna('kraj')}
          />
        </Razdelek>

        <Razdelek st={4} id={`${id}-r4`} naslov="Predogled in objava">
          <p className="razdelek-objave__uvod">Tako bo oglas viden v rezultatih iskanja.</p>
          <div className="predogled-oglasa">
            <KarticaOglasa oglas={predogled} povezava={false} naslovniNivo="h3" />
          </div>
          <p className="sporocilo-polje sporocilo-polje--info">
            <Ikona ime="info" velikost={20} />
            <span>Datum prve objave bo {formatDatum(danes())}. Ko boste oglas kasneje osvežili, bo ta datum še vedno viden kupcem.</span>
          </p>

          {steviloNapak > 0 && (
            <div className="sporocilo-polje sporocilo-polje--napaka povzetek-napak">
              <Ikona ime="opozorilo" velikost={20} />
              <div>
                <p>
                  Oglasa še ne moremo objaviti. Popravite {steviloNapak} {sklanjaj(steviloNapak, POLJE)}:
                </p>
                <ul>
                  {Object.entries(napake).map(([polje, besedilo]) => (
                    <li key={polje}>
                      <a
                        href={`#${idPolja(polje)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          pojdiNa(document.getElementById(idPolja(polje)));
                        }}
                      >
                        {IMENA_POLJ[polje]}: {besedilo}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="objavi__dejanja">
            <button type="submit" className="gumb gumb--primarni">
              <Ikona ime="kljukica" velikost={20} debelina={2.5} />
              Objavi oglas
            </button>
          </div>
        </Razdelek>
      </form>

      {okno && (
        <dialog
          ref={oknoRef}
          className="okno"
          aria-labelledby={`${id}-okno-naslov`}
          aria-describedby={`${id}-okno-besedilo`}
          onClose={() => setOkno(false)}
        >
          <div className="okno__glava">
            <h2 id={`${id}-okno-naslov`} className="okno__naslov">
              Objavite brez fotografije?
            </h2>
          </div>
          <p id={`${id}-okno-besedilo`} className="okno__besedilo">
            Kupci na seznamu ne bodo videli izdelka, oglas pa bo skrit, kadar uporabijo filter Samo s fotografijami.
          </p>
          <div className="okno__noga">
            <button type="button" className="gumb gumb--sekundarni" onClick={objavi}>
              Objavi brez
            </button>
            <button type="button" className="gumb gumb--primarni" onClick={dodajFotografijoIzOkna} autoFocus>
              <Ikona ime="kamera" velikost={20} />
              Dodaj fotografijo
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
