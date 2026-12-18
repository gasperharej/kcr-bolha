// Razdelek »Fotografije« obrazca za objavo (prvi razdelek). Fotografija NI obvezna,
// jo pa močno spodbujamo: na testu je P1 objavila oglas brez nje, 13/19 kupcev pa so
// resnične fotografije najpomembnejše.
//   - glavni gumb »Fotografiraj«, drugi »Izberi iz galerije« (več hkrati);
//   - dovoljenje za fotoaparat zahtevamo šele ob dotiku; če je zavrnjeno, galerija deluje;
//   - neobvezni namigi za posnetke, prilagojeni kategoriji;
//   - prva fotografija je »Naslovna«; razvrščanje z gumbi (Gor/Dol) ali vlečenjem;
//   - napredek nalaganja in »Poskusi znova« ob napaki (ostali podatki ostanejo).

import { forwardRef, useEffect, useRef, useState } from 'react';
import { altFotografije, NAJVEC_SLIK, namigiPosnetkov, obdelajFotografijo } from '../../lib/fotografije.js';
import { FOTOGRAFIJA, FOTOGRAFIJA_TOZILNIK, stevilo } from '../../lib/besedilo.js';
import Ikona from '../Ikona.jsx';
import KameraOkno from './KameraOkno.jsx';

const novId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const SPOROCILA_KAMERE = {
  zavrnjeno: 'Dostop do fotoaparata ni dovoljen. Fotografije lahko še vedno izberete iz galerije, dovoljenje pa spremenite v nastavitvah brskalnika.',
  ni: 'Fotoaparata ni bilo mogoče najti. Fotografije izberite iz galerije.',
  napaka: 'Fotoaparata ni bilo mogoče vklopiti. Fotografije izberite iz galerije ali poskusite znova.',
};

const FotografijeOglasa = forwardRef(function FotografijeOglasa({ id, slike, onSpremeni, naslov, podkategorija }, gumbFotografiraj) {
  const galerija = useRef(null);
  const galerijaVnos = useRef(null);
  const kameraVnos = useRef(null);
  const seznam = useRef(null);
  const datoteke = useRef(new Map()); // id -> File, za »Poskusi znova«
  const fokusPo = useRef(null); // { id, akcija } – kam postaviti fokus po premiku/odstranitvi
  const vlecem = useRef(null);
  const [nalaganja, setNalaganja] = useState([]); // [{ id, ime, napredek, napaka }]
  const [kamera, setKamera] = useState(null); // MediaStream, ko je okno odprto
  const [sporocilo, setSporocilo] = useState(null); // { vrsta: 'napaka' | 'opozorilo', besedilo }
  const [najava, setNajava] = useState('');

  // Fotoaparat ugasnemo, ko se okno zapre ali ko uporabnik zapusti stran.
  const tok = useRef(null);
  tok.current = kamera;
  useEffect(() => () => tok.current?.getTracks().forEach((t) => t.stop()), []);

  function zapriKamero() {
    kamera?.getTracks().forEach((t) => t.stop());
    setKamera(null);
    gumbFotografiraj?.current?.focus();
  }

  const zasedenih = slike.length + nalaganja.filter((n) => !n.napaka).length;
  const prostih = Math.max(0, NAJVEC_SLIK - zasedenih);
  const namigi = namigiPosnetkov(podkategorija);

  useEffect(() => {
    if (!fokusPo.current) return;
    const { id: fotoId, akcija } = fokusPo.current;
    fokusPo.current = null;
    const cilj =
      seznam.current?.querySelector(`[data-foto="${fotoId}"][data-akcija="${akcija}"]`) ??
      seznam.current?.querySelector(`[data-foto="${fotoId}"] button`) ??
      galerija.current;
    cilj?.focus();
  }, [slike]);

  function dodajSliko(src) {
    onSpremeni((s) => (s.length >= NAJVEC_SLIK ? s : [...s, { id: novId(), src }]));
  }

  function obdelaj(nalaganjeId) {
    const datoteka = datoteke.current.get(nalaganjeId);
    setNalaganja((n) => n.map((x) => (x.id === nalaganjeId ? { ...x, napredek: 0, napaka: '' } : x)));
    obdelajFotografijo(datoteka, (napredek) =>
      setNalaganja((n) => n.map((x) => (x.id === nalaganjeId ? { ...x, napredek } : x))),
    ).then(
      (src) => {
        datoteke.current.delete(nalaganjeId);
        setNalaganja((n) => n.filter((x) => x.id !== nalaganjeId));
        onSpremeni((s) => (s.length >= NAJVEC_SLIK ? s : [...s, { id: nalaganjeId, src }]));
        setNajava(`Fotografija ${datoteka.name} je dodana.`);
      },
      (napaka) => {
        const ponovljivo = napaka.ponovljivo !== false;
        setNalaganja((n) => n.map((x) => (x.id === nalaganjeId ? { ...x, napaka: napaka.message, ponovljivo } : x)));
        setNajava(`Fotografije ${datoteka.name} ni bilo mogoče naložiti. ${napaka.message}`);
      },
    );
  }

  function izbrane(e) {
    const izbrano = [...e.target.files];
    e.target.value = '';
    if (!izbrano.length) return;
    const sprejete = izbrano.slice(0, prostih);
    setSporocilo(
      izbrano.length > sprejete.length
        ? {
            vrsta: 'opozorilo',
            besedilo: `Dodate lahko največ ${NAJVEC_SLIK} fotografij. ${stevilo(izbrano.length - sprejete.length, FOTOGRAFIJA_TOZILNIK)} nismo dodali.`,
          }
        : null,
    );
    const nova = sprejete.map((d) => {
      const nalaganjeId = novId();
      datoteke.current.set(nalaganjeId, d);
      return { id: nalaganjeId, ime: d.name, napredek: 0, napaka: '' };
    });
    setNalaganja((n) => [...n, ...nova]);
    nova.forEach((n) => obdelaj(n.id));
  }

  function opustiNalaganje(nalaganjeId) {
    datoteke.current.delete(nalaganjeId);
    setNalaganja((n) => n.filter((x) => x.id !== nalaganjeId));
    galerija.current?.focus();
  }

  async function fotografiraj() {
    setSporocilo(null);
    // Na telefonu odpremo sistemski fotoaparat (dovoljenje zahteva sistem ob tem dotiku).
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      kameraVnos.current.click();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setSporocilo({ vrsta: 'opozorilo', besedilo: SPOROCILA_KAMERE.ni });
      return;
    }
    try {
      // Dovoljenje zahtevamo šele zdaj, ob dotiku gumba.
      setKamera(await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }));
    } catch (napaka) {
      const vrsta =
        napaka.name === 'NotAllowedError' || napaka.name === 'SecurityError'
          ? 'zavrnjeno'
          : napaka.name === 'NotFoundError' || napaka.name === 'OverconstrainedError'
            ? 'ni'
            : 'napaka';
      setSporocilo({ vrsta: 'opozorilo', besedilo: SPOROCILA_KAMERE[vrsta] });
    }
  }

  function premakni(i, smer) {
    const j = i + smer;
    if (j < 0 || j >= slike.length) return;
    const nove = [...slike];
    [nove[i], nove[j]] = [nove[j], nove[i]];
    fokusPo.current = { id: slike[i].id, akcija: smer < 0 ? 'gor' : 'dol' };
    onSpremeni(nove);
    setNajava(`Fotografija je zdaj ${j + 1}. od ${slike.length}.${j === 0 ? ' To je naslovna fotografija.' : ''}`);
  }

  function odstrani(i) {
    const naslednja = slike[i + 1] ?? slike[i - 1];
    fokusPo.current = naslednja ? { id: naslednja.id, akcija: 'odstrani' } : { id: null, akcija: null };
    onSpremeni(slike.filter((_, j) => j !== i));
    setNajava(`Fotografija ${i + 1} je odstranjena.`);
  }

  function spusti(i) {
    const od = vlecem.current;
    vlecem.current = null;
    if (od === null || od === i) return;
    const nove = [...slike];
    const [premaknjena] = nove.splice(od, 1);
    nove.splice(i, 0, premaknjena);
    onSpremeni(nove);
  }

  return (
    <div className="fotografije">
      <p className="fotografije__uvod" id={`${id}-uvod`}>
        Dodajte svoje fotografije izdelka. Kupci želijo videti dejansko stanje.
      </p>

      <div className="fotografije__gumbi">
        <button
          type="button"
          ref={gumbFotografiraj}
          className="gumb gumb--temni"
          onClick={fotografiraj}
          disabled={prostih === 0}
          aria-describedby={`${id}-uvod`}
        >
          <Ikona ime="kamera" velikost={20} />
          Fotografiraj
        </button>
        <button type="button" ref={galerija} className="gumb gumb--sekundarni" onClick={() => galerijaVnos.current.click()} disabled={prostih === 0}>
          <Ikona ime="dodajSliko" velikost={20} />
          Izberi iz galerije
        </button>
        <input ref={galerijaVnos} type="file" accept="image/*" multiple hidden onChange={izbrane} />
        <input ref={kameraVnos} type="file" accept="image/*" capture="environment" hidden onChange={izbrane} />
      </div>

      <div className="fotografije__namigi">
        <span className="fotografije__namigi-naslov">Predlagani posnetki (neobvezno):</span>
        <ul>
          {namigi.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      {sporocilo && (
        <p className={`sporocilo-polje sporocilo-polje--${sporocilo.vrsta}`} role="status">
          <Ikona ime="opozorilo" velikost={20} />
          <span>{sporocilo.besedilo}</span>
        </p>
      )}

      {(slike.length > 0 || nalaganja.length > 0) && (
        <>
          <p className="fotografije__stevec" id={`${id}-stevec`}>
            {stevilo(slike.length, FOTOGRAFIJA)} od {NAJVEC_SLIK}. Prva je naslovna – vrstni red spremenite z gumboma Gor in Dol ali s potegom.
          </p>
          <ol className="foto-seznam" ref={seznam} aria-describedby={`${id}-stevec`}>
            {slike.map((s, i) => (
              <li
                key={s.id}
                data-foto={s.id}
                className="foto-vrstica"
                draggable
                onDragStart={(e) => {
                  vlecem.current = i;
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  spusti(i);
                }}
              >
                <img className="foto-vrstica__slika" src={s.src} alt={altFotografije(i, slike.length, naslov)} />
                <div className="foto-vrstica__opis">
                  {i === 0 ? (
                    <>
                      <span className="znacka znacka--naslovna">Naslovna</span>
                      <span className="foto-vrstica__meta">Kupci jo vidijo na seznamu oglasov.</span>
                    </>
                  ) : (
                    <span className="foto-vrstica__meta">Fotografija {i + 1}</span>
                  )}
                </div>
                <div className="foto-vrstica__dejanja">
                  {i > 0 && (
                    <button type="button" className="gumb gumb--besedilni gumb--m" data-foto={s.id} data-akcija="gor" onClick={() => premakni(i, -1)}>
                      <Ikona ime="puscicaGor" velikost={18} />
                      <span className="vidno-skrito">Premakni fotografijo {i + 1} </span>Gor
                    </button>
                  )}
                  {i < slike.length - 1 && (
                    <button type="button" className="gumb gumb--besedilni gumb--m" data-foto={s.id} data-akcija="dol" onClick={() => premakni(i, 1)}>
                      <Ikona ime="puscicaDol" velikost={18} />
                      <span className="vidno-skrito">Premakni fotografijo {i + 1} </span>Dol
                    </button>
                  )}
                  <button type="button" className="gumb gumb--besedilni gumb--m" data-foto={s.id} data-akcija="odstrani" onClick={() => odstrani(i)}>
                    <Ikona ime="smeti" velikost={18} />
                    Odstrani<span className="vidno-skrito"> fotografijo {i + 1}</span>
                  </button>
                </div>
              </li>
            ))}
            {nalaganja.map((n) => (
              <li key={n.id} className={`foto-vrstica foto-vrstica--nalaganje ${n.napaka ? 'foto-vrstica--napaka' : ''}`}>
                <div className="foto-vrstica__slika foto-vrstica__slika--prazna" aria-hidden="true">
                  <Ikona ime={n.napaka ? 'opozorilo' : 'slika'} velikost={28} />
                </div>
                <div className="foto-vrstica__opis">
                  <span className="foto-vrstica__ime">{n.ime}</span>
                  {n.napaka ? (
                    <span className="polje__napaka">
                      <Ikona ime="opozorilo" velikost={16} />
                      {n.napaka}
                    </span>
                  ) : (
                    <>
                      <progress className="napredek" max={100} value={n.napredek} aria-label={`Nalaganje ${n.ime}`} />
                      <span className="foto-vrstica__meta">Nalagam … {n.napredek} %</span>
                    </>
                  )}
                </div>
                {n.napaka && (
                  <div className="foto-vrstica__dejanja">
                    {n.ponovljivo && (
                      <button type="button" className="gumb gumb--sekundarni gumb--m" onClick={() => obdelaj(n.id)}>
                        <Ikona ime="osvezi" velikost={18} />
                        Poskusi znova
                      </button>
                    )}
                    <button type="button" className="gumb gumb--besedilni gumb--m" onClick={() => opustiNalaganje(n.id)}>
                      Odstrani<span className="vidno-skrito"> {n.ime}</span>
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      <p className="vidno-skrito" role="status">
        {najava}
      </p>

      {kamera && (
        <KameraOkno
          tok={kamera}
          prostih={prostih}
          onPosnetek={dodajSliko}
          onZapri={zapriKamero}
        />
      )}
    </div>
  );
});

export default FotografijeOglasa;
