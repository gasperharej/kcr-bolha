// Objava oglasa v treh korakih: 1. kategorija, 2. podatki, 3. pregled.
// Odziv na raziskavo: 4/7 objavljavcev ima težave z izbiro kategorije, zato ima
// prvi korak iskalnik kategorij (»kolo« -> Šport in prosti čas › Kolesa).
// Obvezna polja so označena z *, napake so opisane z besedilom ob polju.
// Osnutek se sproti shranjuje v sessionStorage, da se ob osvežitvi ne izgubi.

import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Fotografija from '../components/Fotografija.jsx';
import Ikona from '../components/Ikona.jsx';
import { useObvestilo } from '../components/Obvestila.jsx';
import { KATEGORIJE, najdiPodkategorijo } from '../data/kategorije.js';
import { KRAJI } from '../data/kraji.js';
import { danes, formatCena, STANJA } from '../lib/format.js';
import { predlagajKategorije } from '../lib/iskanje.js';
import { novaSifra, shraniOglas } from '../lib/shramba.js';

const KORAKI = ['Kategorija', 'Podatki', 'Pregled'];
const KLJUC_OSNUTEK = 'kcr-bolha:osnutek';
const NAJVEC_SLIK = 5;

const PRAZEN = {
  podkategorija: '',
  vrsta: 'prodam', // prodam | kupim | podarim
  naslov: '',
  cena: '',
  poDogovoru: false,
  stanje: '',
  unikatno: false,
  opis: '',
  kraj: '',
  slike: [],
};

function preveri(o, korak) {
  const n = {};
  if (korak >= 0 && !o.podkategorija) n.podkategorija = 'Izberi kategorijo, da bodo oglas našli pravi kupci.';
  if (korak >= 1) {
    if (o.naslov.trim().length < 5) n.naslov = 'Vpiši naslov oglasa (vsaj 5 znakov).';
    if (o.vrsta !== 'podarim' && !o.poDogovoru) {
      if (o.cena === '') n.cena = 'Vpiši ceno v evrih ali označi »Cena po dogovoru«.';
      else if (Number(o.cena) < 0) n.cena = 'Cena ne more biti negativna.';
    }
    if (!o.stanje) n.stanje = 'Izberi stanje predmeta.';
    if (o.opis.trim().length < 20) n.opis = 'Opis naj ima vsaj 20 znakov – opiši stanje in posebnosti.';
    if (!o.kraj.trim()) n.kraj = 'Vpiši kraj, kjer je predmet na voljo.';
  }
  return n;
}

/** Pomanjša fotografijo na največ 800 px in jo vrne kot data URL (da gre v localStorage). */
function pomanjsaj(datoteka) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(datoteka);
    const slika = new Image();
    slika.onload = () => {
      const faktor = Math.min(1, 800 / Math.max(slika.width, slika.height));
      const platno = document.createElement('canvas');
      platno.width = Math.round(slika.width * faktor);
      platno.height = Math.round(slika.height * faktor);
      platno.getContext('2d').drawImage(slika, 0, 0, platno.width, platno.height);
      URL.revokeObjectURL(url);
      resolve(platno.toDataURL('image/jpeg', 0.8));
    };
    slika.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Datoteke ni mogoče prebrati kot slike.'));
    };
    slika.src = url;
  });
}

export default function ObjaviStran() {
  const id = useId();
  const navigate = useNavigate();
  const obvesti = useObvestilo();
  const naslovKoraka = useRef(null);
  const [korak, setKorak] = useState(0);
  const [oglas, setOglas] = useState(() => {
    try {
      return { ...PRAZEN, ...JSON.parse(sessionStorage.getItem(KLJUC_OSNUTEK)) };
    } catch {
      return PRAZEN;
    }
  });
  const [poskus, setPoskus] = useState(false); // ali je uporabnik že kliknil »Naprej«
  const [dotaknjena, setDotaknjena] = useState({});
  const [iskanjeKat, setIskanjeKat] = useState('');
  const [brskanjeKat, setBrskanjeKat] = useState(() => najdiPodkategorijo(oglas.podkategorija)?.kategorija.id ?? '');
  const [napakaSlik, setNapakaSlik] = useState('');

  useEffect(() => {
    document.title = `Objavi oglas (${korak + 1}/3: ${KORAKI[korak]}) – Oglasnik`;
  }, [korak]);

  useEffect(() => {
    try {
      sessionStorage.setItem(KLJUC_OSNUTEK, JSON.stringify(oglas));
    } catch {
      /* osnutek s prevelikimi slikami ne gre v sessionStorage – ni kritično */
    }
  }, [oglas]);

  const napake = preveri(oglas, korak);
  const pokaziNapako = (polje) => (poskus || dotaknjena[polje]) && napake[polje];
  const posodobi = (polje, vrednost) => setOglas((o) => ({ ...o, [polje]: vrednost }));
  const dotakni = (polje) => setDotaknjena((d) => ({ ...d, [polje]: true }));
  const izbrana = najdiPodkategorijo(oglas.podkategorija);

  function pojdiNa(novKorak) {
    setKorak(novKorak);
    setPoskus(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      naslovKoraka.current?.focus();
    });
  }

  function naprej(e) {
    e.preventDefault();
    if (Object.keys(napake).length > 0) {
      setPoskus(true);
      const prvo = Object.keys(napake)[0];
      requestAnimationFrame(() => document.getElementById(`${id}-${prvo}`)?.focus());
      return;
    }
    if (korak < KORAKI.length - 1) pojdiNa(korak + 1);
    else objavi();
  }

  function objavi() {
    const novi = {
      id: novaSifra(),
      vrsta: oglas.vrsta === 'kupim' ? 'kupim' : 'prodam',
      naslov: oglas.naslov.trim(),
      opis: oglas.opis.trim(),
      cena: oglas.vrsta === 'podarim' ? 0 : oglas.poDogovoru ? null : Number(oglas.cena),
      stanje: oglas.stanje,
      unikatno: oglas.unikatno,
      kategorija: izbrana.kategorija.id,
      podkategorija: izbrana.podkategorija.id,
      kraj: oglas.kraj.trim(),
      prodajalec: { ime: 'Moj_profil', preverjen: false },
      prvaObjava: danes(),
      osvezeno: null,
      slike: oglas.slike,
    };
    let shranjeno = shraniOglas(novi);
    if (!shranjeno) shranjeno = shraniOglas({ ...novi, slike: [] }); // premalo prostora za slike
    sessionStorage.removeItem(KLJUC_OSNUTEK);
    obvesti(shranjeno ? 'Oglas je objavljen.' : 'Oglasa ni bilo mogoče shraniti v tem brskalniku.');
    navigate(`/oglas/${novi.id}`);
  }

  async function dodajSlike(e) {
    const datoteke = [...e.target.files];
    e.target.value = '';
    const prostih = NAJVEC_SLIK - oglas.slike.length;
    if (datoteke.length > prostih) setNapakaSlik(`Dodaš lahko največ ${NAJVEC_SLIK} fotografij.`);
    else setNapakaSlik('');
    try {
      const nove = await Promise.all(datoteke.slice(0, prostih).map(pomanjsaj));
      setOglas((o) => ({ ...o, slike: [...o.slike, ...nove] }));
    } catch (err) {
      setNapakaSlik(err.message);
    }
  }

  const predlogi = predlagajKategorije(iskanjeKat);
  const steviloNapak = poskus ? Object.keys(napake).length : 0;

  return (
    <div className="objavi">
      <h1 className="objavi__naslov">Objavi oglas</h1>

      <ol className="koraki" aria-label="Koraki objave">
        {KORAKI.map((ime, i) => (
          <li key={ime} className={`korak ${i === korak ? 'korak--trenutni' : ''} ${i < korak ? 'korak--opravljen' : ''}`} aria-current={i === korak ? 'step' : undefined}>
            {i < korak ? (
              <button type="button" className="korak__gumb" onClick={() => pojdiNa(i)}>
                <span className="korak__stevilka"><Ikona ime="kljukica" velikost={16} debelina={3} /></span>
                {ime}
                <span className="vidno-skrito"> (opravljeno, uredi)</span>
              </button>
            ) : (
              <span className="korak__gumb">
                <span className="korak__stevilka">{i + 1}</span>
                {ime}
              </span>
            )}
          </li>
        ))}
      </ol>

      <form className="panel objavi__obrazec" onSubmit={naprej} noValidate>
        <h2 className="objavi__korak-naslov" tabIndex={-1} ref={naslovKoraka}>
          {korak + 1}. {['Kam sodi tvoj oglas?', 'Podatki o oglasu', 'Preveri oglas pred objavo'][korak]}
        </h2>

        {steviloNapak > 0 && (
          <div className="povzetek-napak" role="alert">
            <p>
              <Ikona ime="opozorilo" velikost={20} /> Preden nadaljuješ, popravi {steviloNapak === 1 ? 'eno polje' : `${steviloNapak} polja`}:
            </p>
            <ul>
              {Object.entries(napake).map(([polje, sporocilo]) => (
                <li key={polje}>
                  <a href={`#${id}-${polje}`} onClick={(e) => { e.preventDefault(); document.getElementById(`${id}-${polje}`)?.focus(); }}>
                    {sporocilo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {korak === 0 && (
          <div className="objavi__vsebina">
            <div className="polje">
              <label htmlFor={`${id}-podkategorija`} className="oznaka-polja">
                Poišči kategorijo <span className="obvezno" aria-hidden="true">*</span>
              </label>
              <p className="namig" id={`${id}-kat-namig`}>
                Vpiši, kaj prodajaš, npr. »kolo«, »telefon« ali »miza«.
              </p>
              <div className="iskalnik-kategorij">
                <Ikona ime="lupa" velikost={20} />
                <input
                  id={`${id}-podkategorija`}
                  className="vnos"
                  type="search"
                  value={iskanjeKat}
                  onChange={(e) => setIskanjeKat(e.target.value)}
                  aria-describedby={`${id}-kat-namig`}
                  aria-invalid={Boolean(pokaziNapako('podkategorija'))}
                  aria-controls={`${id}-predlogi`}
                  autoComplete="off"
                />
              </div>
              {iskanjeKat.trim() && (
                <ul id={`${id}-predlogi`} className="predlogi" aria-label="Predlagane kategorije">
                  {predlogi.length === 0 && <li className="predlogi__prazno">Ni zadetkov. Izberi kategorijo spodaj.</li>}
                  {predlogi.map(({ kategorija, podkategorija }) => (
                    <li key={podkategorija.id}>
                      <button
                        type="button"
                        className="predlog"
                        aria-pressed={oglas.podkategorija === podkategorija.id}
                        onClick={() => {
                          posodobi('podkategorija', podkategorija.id);
                          setBrskanjeKat(kategorija.id);
                        }}
                      >
                        <span className="predlog__pot">{kategorija.ime} ›</span> <strong>{podkategorija.ime}</strong>
                        {oglas.podkategorija === podkategorija.id && <Ikona ime="kljukica" velikost={18} />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <fieldset className="polje">
              <legend className="oznaka-polja">ali izberi sam</legend>
              <div className="cipi">
                {KATEGORIJE.map((k) => (
                  <button key={k.id} type="button" className="cip" aria-pressed={brskanjeKat === k.id} onClick={() => setBrskanjeKat(k.id)}>
                    {k.ime}
                  </button>
                ))}
              </div>
              {brskanjeKat && (
                <div className="cipi cipi--pod" role="group" aria-label="Podkategorije">
                  {KATEGORIJE.find((k) => k.id === brskanjeKat).podkategorije.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="cip cip--majhen"
                      aria-pressed={oglas.podkategorija === p.id}
                      onClick={() => posodobi('podkategorija', p.id)}
                    >
                      {oglas.podkategorija === p.id && <Ikona ime="kljukica" velikost={16} debelina={2.6} />}
                      {p.ime}
                    </button>
                  ))}
                </div>
              )}
            </fieldset>

            <p className={`izbrana-kategorija ${izbrana ? '' : 'izbrana-kategorija--prazno'}`} aria-live="polite">
              {izbrana ? (
                <>
                  <Ikona ime="kljukica" velikost={20} /> Izbrano: <strong>{izbrana.kategorija.ime} › {izbrana.podkategorija.ime}</strong>
                </>
              ) : (
                'Kategorija še ni izbrana.'
              )}
            </p>
            {pokaziNapako('podkategorija') && <p className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.podkategorija}</p>}
          </div>
        )}

        {korak === 1 && (
          <div className="objavi__vsebina">
            <p className="namig">
              Polja z <span className="obvezno">*</span> so obvezna. Kategorija: <strong>{izbrana.kategorija.ime} › {izbrana.podkategorija.ime}</strong>{' '}
              <button type="button" className="povezava-gumb" onClick={() => pojdiNa(0)}>spremeni</button>
            </p>

            <fieldset className="polje">
              <legend className="oznaka-polja">Vrsta oglasa <span className="obvezno" aria-hidden="true">*</span></legend>
              <div className="segment">
                {[['prodam', 'Prodam'], ['kupim', 'Kupim'], ['podarim', 'Podarim']].map(([v, ime]) => (
                  <label key={v} className="segment__moznost">
                    <input type="radio" name={`${id}-vrsta`} value={v} checked={oglas.vrsta === v} onChange={() => posodobi('vrsta', v)} />
                    <span>{ime}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="polje">
              <label htmlFor={`${id}-naslov`} className="oznaka-polja">
                Naslov oglasa <span className="obvezno" aria-hidden="true">*</span>
              </label>
              <p className="namig" id={`${id}-naslov-namig`}>Kratko in jasno, npr. »Mestno kolo Rog, 28 col«.</p>
              <input
                id={`${id}-naslov`}
                className="vnos"
                type="text"
                maxLength={70}
                value={oglas.naslov}
                onChange={(e) => posodobi('naslov', e.target.value)}
                onBlur={() => dotakni('naslov')}
                aria-required="true"
                aria-invalid={Boolean(pokaziNapako('naslov'))}
                aria-describedby={`${id}-naslov-namig ${pokaziNapako('naslov') ? `${id}-naslov-napaka` : ''}`}
              />
              <p className="stevec-znakov" aria-hidden="true">{oglas.naslov.length}/70</p>
              {pokaziNapako('naslov') && <p id={`${id}-naslov-napaka`} className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.naslov}</p>}
            </div>

            {oglas.vrsta !== 'podarim' && (
              <div className="polje">
                <label htmlFor={`${id}-cena`} className="oznaka-polja">
                  {oglas.vrsta === 'kupim' ? 'Koliko si pripravljen plačati?' : 'Cena'} <span className="obvezno" aria-hidden="true">*</span>
                </label>
                <div className="cena-vnos">
                  <div className="polje-z-enoto polje-z-enoto--siroko">
                    <input
                      id={`${id}-cena`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      value={oglas.poDogovoru ? '' : oglas.cena}
                      disabled={oglas.poDogovoru}
                      onChange={(e) => posodobi('cena', e.target.value)}
                      onBlur={() => dotakni('cena')}
                      aria-invalid={Boolean(pokaziNapako('cena'))}
                      aria-describedby={pokaziNapako('cena') ? `${id}-cena-napaka` : undefined}
                    />
                    <span aria-hidden="true">€</span>
                  </div>
                  <label className="potrditev potrditev--majhna">
                    <input type="checkbox" checked={oglas.poDogovoru} onChange={(e) => posodobi('poDogovoru', e.target.checked)} />
                    <span className="potrditev__okvir" aria-hidden="true"><Ikona ime="kljukica" velikost={18} debelina={3} /></span>
                    <span>Cena po dogovoru</span>
                  </label>
                </div>
                {pokaziNapako('cena') && <p id={`${id}-cena-napaka`} className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.cena}</p>}
              </div>
            )}

            <fieldset className="polje" id={`${id}-stanje`} tabIndex={-1} aria-describedby={pokaziNapako('stanje') ? `${id}-stanje-napaka` : undefined}>
              <legend className="oznaka-polja">Stanje <span className="obvezno" aria-hidden="true">*</span></legend>
              <div className="segment">
                {Object.entries(STANJA).map(([v, ime]) => (
                  <label key={v} className="segment__moznost">
                    <input type="radio" name={`${id}-stanje-izbira`} value={v} checked={oglas.stanje === v} onChange={() => posodobi('stanje', v)} />
                    <span>{ime}</span>
                  </label>
                ))}
              </div>
              {pokaziNapako('stanje') && <p id={`${id}-stanje-napaka`} className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.stanje}</p>}
              <label className="potrditev potrditev--majhna">
                <input type="checkbox" checked={oglas.unikatno} onChange={(e) => posodobi('unikatno', e.target.checked)} />
                <span className="potrditev__okvir" aria-hidden="true"><Ikona ime="kljukica" velikost={18} debelina={3} /></span>
                <span>Unikatno / ročno izdelano <span className="neobvezno">(neobvezno)</span></span>
              </label>
            </fieldset>

            <div className="polje">
              <label htmlFor={`${id}-opis`} className="oznaka-polja">
                Opis <span className="obvezno" aria-hidden="true">*</span>
              </label>
              <p className="namig" id={`${id}-opis-namig`}>Opiši stanje, starost, morebitne poškodbe in kaj je priloženo.</p>
              <textarea
                id={`${id}-opis`}
                className="vnos"
                rows={6}
                maxLength={2000}
                value={oglas.opis}
                onChange={(e) => posodobi('opis', e.target.value)}
                onBlur={() => dotakni('opis')}
                aria-required="true"
                aria-invalid={Boolean(pokaziNapako('opis'))}
                aria-describedby={`${id}-opis-namig ${pokaziNapako('opis') ? `${id}-opis-napaka` : ''}`}
              />
              <p className="stevec-znakov" aria-hidden="true">{oglas.opis.length}/2000</p>
              {pokaziNapako('opis') && <p id={`${id}-opis-napaka`} className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.opis}</p>}
            </div>

            <div className="polje">
              <label htmlFor={`${id}-kraj`} className="oznaka-polja">
                Lokacija <span className="obvezno" aria-hidden="true">*</span>
              </label>
              <input
                id={`${id}-kraj`}
                className="vnos vnos--srednji"
                type="text"
                list={`${id}-kraji`}
                placeholder="npr. Ljubljana Center"
                value={oglas.kraj}
                onChange={(e) => posodobi('kraj', e.target.value)}
                onBlur={() => dotakni('kraj')}
                autoComplete="off"
                aria-required="true"
                aria-invalid={Boolean(pokaziNapako('kraj'))}
                aria-describedby={pokaziNapako('kraj') ? `${id}-kraj-napaka` : undefined}
              />
              <datalist id={`${id}-kraji`}>
                {KRAJI.map((k) => <option key={k.ime} value={k.ime} />)}
              </datalist>
              {pokaziNapako('kraj') && <p id={`${id}-kraj-napaka`} className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napake.kraj}</p>}
            </div>

            <div className="polje">
              <p className="oznaka-polja" id={`${id}-slike-oznaka`}>
                Fotografije <span className="neobvezno">(neobvezno, največ {NAJVEC_SLIK})</span>
              </p>
              <ul className="nalozene-slike" aria-labelledby={`${id}-slike-oznaka`}>
                {oglas.slike.map((src, i) => (
                  <li key={i}>
                    <img src={src} alt={`Fotografija ${i + 1}`} />
                    <button
                      type="button"
                      className="gumb-ikona gumb-ikona--na-sliki"
                      onClick={() => posodobi('slike', oglas.slike.filter((_, j) => j !== i))}
                      aria-label={`Odstrani fotografijo ${i + 1}`}
                    >
                      <Ikona ime="x" velikost={18} />
                    </button>
                  </li>
                ))}
                {oglas.slike.length < NAJVEC_SLIK && (
                  <li>
                    <label className="dodaj-sliko">
                      <input type="file" accept="image/*" multiple onChange={dodajSlike} className="vidno-skrito" />
                      <Ikona ime="plus" velikost={28} />
                      <span>Dodaj fotografijo</span>
                    </label>
                  </li>
                )}
              </ul>
              {napakaSlik && <p className="napaka"><Ikona ime="opozorilo" velikost={18} /> {napakaSlik}</p>}
            </div>
          </div>
        )}

        {korak === 2 && (
          <div className="objavi__vsebina">
            <div className="predogled">
              <Fotografija src={oglas.slike[0]} alt={oglas.naslov} className="predogled__slika" />
              <div>
                <p className="predogled__naslov">
                  {oglas.vrsta === 'kupim' && <span className="vrsta-oznaka">Kupim</span>}
                  {oglas.naslov}
                </p>
                <p className="predogled__cena">
                  {formatCena(oglas.vrsta === 'podarim' ? 0 : oglas.poDogovoru ? null : Number(oglas.cena))}
                </p>
              </div>
            </div>
            <dl className="pregled">
              {[
                ['Kategorija', `${izbrana.kategorija.ime} › ${izbrana.podkategorija.ime}`, 0],
                ['Vrsta oglasa', { prodam: 'Prodam', kupim: 'Kupim', podarim: 'Podarim' }[oglas.vrsta], 1],
                ['Stanje', STANJA[oglas.stanje] + (oglas.unikatno ? ', unikatno' : ''), 1],
                ['Lokacija', oglas.kraj, 1],
                ['Opis', oglas.opis, 1],
                ['Fotografije', oglas.slike.length ? `${oglas.slike.length}` : 'brez fotografij', 1],
              ].map(([ime, vrednost, k]) => (
                <div key={ime} className="pregled__vrstica">
                  <dt>{ime}</dt>
                  <dd>{vrednost}</dd>
                  <dd>
                    <button type="button" className="povezava-gumb" onClick={() => pojdiNa(k)}>
                      Uredi<span className="vidno-skrito"> {ime.toLowerCase()}</span>
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="objavi__dejanja">
          {korak > 0 ? (
            <button type="button" className="gumb gumb--obroba" onClick={() => pojdiNa(korak - 1)}>
              <Ikona ime="levo" velikost={20} /> Nazaj
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className={`gumb ${korak === 2 ? 'gumb--zelen' : 'gumb--temen'}`}>
            {korak === 2 ? 'Objavi oglas' : 'Naprej'}
            {korak < 2 && <Ikona ime="desno" velikost={20} />}
          </button>
        </div>
      </form>
    </div>
  );
}
