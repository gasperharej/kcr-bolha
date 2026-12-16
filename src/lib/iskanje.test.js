// Testi iskalne logike. Zaženeš jih z ukazom: npm test

import { describe, expect, it } from 'vitest';
import { OGLASI } from '../data/oglasi.js';
import {
  PRIVZETO,
  RAZVRSTITVE,
  aktivniPogoji,
  analizaPraznih,
  izParametrov,
  normaliziraj,
  poisci,
  poisciZRazsiritvijo,
  predlagajKategorije,
  razvrsti,
  ustrezaPoizvedbi,
  vParametre,
} from './iskanje.js';
import { formatCena, formatDatum, preberiCeno, relativniCas, steviloOglasov } from './format.js';
import { krajPoImenu, razdaljaDoOglasa } from './lokacija.js';

const isci = (pogoji) => poisci(OGLASI, { ...PRIVZETO, ...pogoji });
const naslovi = (oglasi) => oglasi.map((o) => o.naslov);

describe('normaliziraj', () => {
  it('odstrani šumnike, velike črke in ločila', () => {
    expect(normaliziraj('Šport in PROSTI čas!')).toBe('sport in prosti cas');
    expect(normaliziraj('IPHONE 8_64 gb')).toBe('iphone 8 64 gb');
    expect(normaliziraj("Levi's 501")).toBe('levis 501');
  });
});

describe('ustrezaPoizvedbi', () => {
  const oglas = OGLASI.find((o) => o.id === '16810672');
  it('najde oglas po začetkih besed', () => {
    expect(ustrezaPoizvedbi(oglas, 'iphone 8')).toBe(true);
    expect(ustrezaPoizvedbi(oglas, 'iph')).toBe(true);
    expect(ustrezaPoizvedbi(oglas, 'IPHONE')).toBe(true);
  });
  it('vse besede morajo ustrezati', () => {
    expect(ustrezaPoizvedbi(oglas, 'iphone 13')).toBe(false);
  });
  it('»8« ne ustreza »128 GB« ali »86 %«', () => {
    const iphone13 = OGLASI.find((o) => o.id === '16940112');
    expect(ustrezaPoizvedbi(iphone13, 'iphone 8')).toBe(false);
  });
});

describe('poisci', () => {
  it('privzeto skrije oglase »kupim«', () => {
    const rez = isci({ q: 'iphone 8' });
    expect(rez.every((o) => o.vrsta === 'prodam')).toBe(true);
    expect(naslovi(rez)).not.toContain('KUPIM iPhone 8 ali 8 Plus');
  });

  it('vrsta »vse« prikaže tudi oglase »kupim«', () => {
    expect(naslovi(isci({ q: 'iphone 8', vrsta: 'vse' }))).toContain('KUPIM iPhone 8 ali 8 Plus');
  });

  it('filtrira po cenovnem razponu in izloči oglase brez cene', () => {
    const rez = isci({ od: '60', do: '100' });
    expect(rez.length).toBeGreaterThan(0);
    expect(rez.every((o) => o.cena !== null && o.cena >= 60 && o.cena <= 100)).toBe(true);
  });

  it('»Nedoločena cena« pusti oglase brez cene tudi ob razponu', () => {
    const rez = isci({ od: '10', filtri: ['nedolocena'] });
    expect(rez.length).toBeGreaterThan(0);
    expect(rez.every((o) => o.cena === null)).toBe(true);
  });

  it('filtrira po lokaciji: zračna razdalja do kraja oglasa <= izbrana razdalja', () => {
    const ljubljana = krajPoImenu('Ljubljana');
    const rez = isci({ lokacija: { kraj: ljubljana, radijKm: 25 } });
    expect(rez.length).toBeGreaterThan(10);
    expect(rez.every((o) => razdaljaDoOglasa(o, ljubljana) <= 25)).toBe(true);
    expect(naslovi(rez)).not.toContain(naslovi(isci({ q: 'maribor' }))[0]);
  });

  it('večja razdalja nikoli ne vrne manj oglasov (Šiška 5 → 10 → 25 → 50 km → vsa Slovenija)', () => {
    const siska = krajPoImenu('Ljubljana Šiška');
    const stevila = [5, 10, 25, 50, null].map((radijKm) => isci({ lokacija: { kraj: siska, radijKm } }).length);
    expect(stevila).toEqual([...stevila].sort((a, b) => a - b));
    expect(stevila.at(-1)).toBe(isci({}).length);
  });

  it('»Vsa Slovenija« ne izloči nobenega oglasa', () => {
    expect(isci({ lokacija: { kraj: krajPoImenu('Koper'), radijKm: null } }).length).toBe(isci({}).length);
  });

  it('»Samo s fotografijami« skrije vse oglase brez fotografije in nobenega drugega', () => {
    const vsi = isci({ vrsta: 'vse' });
    const sFoto = isci({ vrsta: 'vse', foto: true });
    expect(sFoto.every((o) => o.slike.length > 0)).toBe(true);
    expect(sFoto.length).toBe(vsi.filter((o) => o.slike.length > 0).length);
    expect(sFoto.length).toBeLessThan(vsi.length);
  });

  it('filtrira po podkategoriji', () => {
    const rez = isci({ podkategorije: ['kolesa'] });
    expect(rez.length).toBeGreaterThan(0);
    expect(rez.every((o) => o.podkategorija === 'kolesa')).toBe(true);
  });

  it('podkategorija zoži samo svojo kategorijo', () => {
    const rez = isci({ kategorije: ['sport', 'dom'], podkategorije: ['kolesa'] });
    expect(rez.some((o) => o.kategorija === 'dom')).toBe(true);
    expect(rez.filter((o) => o.kategorija === 'sport').every((o) => o.podkategorija === 'kolesa')).toBe(true);
  });

  it('filtrira po kategoriji', () => {
    const rez = isci({ kategorije: ['sport'] });
    expect(rez.every((o) => o.kategorija === 'sport')).toBe(true);
  });

  it('filtri v panelu se seštevajo (več kljukic = manj zadetkov)', () => {
    const samoRabljeno = isci({ filtri: ['rabljeno'] });
    const rabljenoInPodarim = isci({ filtri: ['rabljeno', 'podarim'] });
    expect(rabljenoInPodarim.length).toBeLessThan(samoRabljeno.length);
    expect(rabljenoInPodarim.every((o) => o.cena === 0 && o.stanje === 'rabljeno')).toBe(true);
  });

  it('filtrira po prodajalcu', () => {
    const rez = isci({ prodajalec: 'Joze_Potrebujes33', vrsta: 'vse' });
    expect(naslovi(rez)).toEqual(['IPHONE 8_64 gb']);
  });
});

describe('iskanje po lastnostih in ključnih besedah', () => {
  it('»rabljen telefon« najde rabljene telefone, čeprav »rabljen« ni v naslovu', () => {
    const rez = isci({ q: 'rabljen telefon' });
    expect(rez.length).toBeGreaterThan(0);
    expect(rez.every((o) => o.stanje === 'rabljeno' || normaliziraj(o.naslov + ' ' + o.opis).includes('rablj'))).toBe(true);
    expect(rez.some((o) => !normaliziraj(o.naslov + ' ' + o.opis).includes('rablj'))).toBe(true);
  });

  it('»podarim« najde oglase s ceno 0', () => {
    const rez = isci({ q: 'podarim' });
    expect(rez.length).toBeGreaterThan(0);
    expect(rez.some((o) => o.cena === 0)).toBe(true);
  });

  it('ključne besede podkategorij uporabi samo, ko navadno iskanje nič ne najde', () => {
    const navadno = poisciZRazsiritvijo(OGLASI, { ...PRIVZETO, q: 'iphone' });
    expect(navadno.poKljucnih).toBe(false);
    const { zadetki, poKljucnih } = poisciZRazsiritvijo(OGLASI, { ...PRIVZETO, q: 'skuter' });
    expect(poisci(OGLASI, { ...PRIVZETO, q: 'skuter' })).toEqual([]);
    expect(poKljucnih).toBe(true);
    expect(zadetki.length).toBeGreaterThan(0);
    expect(zadetki.every((o) => o.podkategorija === 'motorji')).toBe(true);
  });
});

describe('prazno stanje', () => {
  const pogoji = { ...PRIVZETO, q: 'iphone', filtri: ['unikatno'], od: '200', do: '600' };

  it('pove, kateri pogoj je kriv, in predlaga odstranitev z največ zadetki', () => {
    expect(isci(pogoji)).toEqual([]);
    const a = analizaPraznih(OGLASI, pogoji);
    expect(a.aktivni.map((p) => p.kljuc)).toEqual(['cena', 'f:unikatno']);
    expect(a.predlogi.length).toBeGreaterThan(0);
    expect(a.predlogi[0].kljuc).toBe('f:unikatno');
    expect(a.predlogi.map((p) => p.stevilo)).toEqual([...a.predlogi.map((p) => p.stevilo)].sort((x, y) => y - x));
    expect(a.steviloBrezFiltrov).toBe(isci({ q: 'iphone' }).length);
  });

  it('za lokacijo predlaga naslednjo večjo razdaljo, ki ima zadetke', () => {
    const p = { ...PRIVZETO, q: 'iphone', lokacija: { kraj: krajPoImenu('Kočevje'), radijKm: 5 } };
    if (isci(p).length > 0) return; // podatki so se spremenili – test ni več smiseln
    const { razdalja } = analizaPraznih(OGLASI, p);
    expect(razdalja).not.toBeNull();
    expect(razdalja.stevilo).toBe(isci({ ...p, lokacija: { ...p.lokacija, radijKm: razdalja.radijKm } }).length);
  });

  it('čip »Samo s fotografijami« ni med aktivnimi čipi (ima svoj gumb)', () => {
    expect(aktivniPogoji({ ...PRIVZETO, foto: true }).find((p) => p.kljuc === 'foto').brezCipa).toBe(true);
  });
});

describe('razvrsti', () => {
  it('ima edinstvene načine razvrščanja', () => {
    const id = RAZVRSTITVE.map((r) => r.id);
    expect(new Set(id).size).toBe(id.length);
  });

  it('»Najnovejše« upošteva datum PRVE objave, ne osvežitve', () => {
    const rez = isci({ q: 'iphone 8', razvrsti: 'najnovejse' });
    // »IPHONE 8« (prva objava 12. 2., osvežen 9. 12.) mora biti zadnji
    expect(rez.at(-1).naslov).toBe('IPHONE 8');
  });

  it('»Najcenejše« uredi naraščajoče, oglasi brez cene so na koncu', () => {
    const rez = razvrsti(OGLASI, 'najcenejse');
    const s_ceno = rez.filter((o) => o.cena !== null).map((o) => o.cena);
    expect(s_ceno).toEqual([...s_ceno].sort((a, b) => a - b));
    expect(rez.at(-1).cena).toBeNull();
  });

  it('»Najbližje« uredi po razdalji od privzete lokacije (Ljubljana)', () => {
    const rez = isci({ q: 'iphone', razvrsti: 'najblizje' });
    expect(rez[0].kraj).toBe('Ljubljana Center');
    expect(rez.at(-1).kraj).toBe('Turnišče');
  });

  it('»Najbližje« upošteva vpisan kraj', () => {
    const rez = razvrsti(OGLASI, 'najblizje', { lat: 46.5547, lon: 15.6459 }); // Maribor
    expect(rez[0].kraj).toBe('Maribor');
  });
});

describe('URL parametri', () => {
  it('pretvorba v parametre in nazaj ohrani pogoje', () => {
    const pogoji = { ...PRIVZETO, q: 'iphone 8', kategorije: ['elektronika'], do: '100', filtri: ['rabljeno'], razvrsti: 'najcenejse' };
    expect(izParametrov(vParametre(pogoji))).toEqual(pogoji);
  });
  it('zapiše podkategorije in filter fotografij', () => {
    const pogoji = { ...PRIVZETO, podkategorije: ['kolesa'], foto: true };
    expect(vParametre(pogoji).toString()).toBe('pod=kolesa&foto=1');
    expect(izParametrov(vParametre(pogoji))).toEqual(pogoji);
  });
  it('privzetih vrednosti ne zapiše', () => {
    expect(vParametre(PRIVZETO).toString()).toBe('');
  });
  it('neznane vrednosti zamenja s privzetimi', () => {
    const p = izParametrov(new URLSearchParams('razvrsti=xyz&vrsta=abc'));
    expect(p.razvrsti).toBe('najnovejse');
    expect(p.vrsta).toBe('prodam');
  });
});

describe('predlagajKategorije', () => {
  it('»kolo« predlaga Šport in prosti čas › Kolesa na prvem mestu', () => {
    const [prvi] = predlagajKategorije('kolo');
    expect(prvi.podkategorija.ime).toBe('Kolesa');
    expect(prvi.kategorija.ime).toBe('Šport in prosti čas');
  });
  it('»telefon« predlaga Mobilne telefone', () => {
    expect(predlagajKategorije('telefon')[0].podkategorija.id).toBe('mobilni-telefoni');
  });
  it('deluje brez šumnikov', () => {
    expect(predlagajKategorije('cevlji')[0].podkategorija.id).toBe('obutev');
  });
});

describe('format', () => {
  it('cene', () => {
    expect(formatCena(90)).toBe('90 €');
    expect(formatCena(3900)).toBe('3900 €'); // slovenski pravopis: 4-mestna števila brez pike
    expect(formatCena(39000)).toBe('39.000 €');
    expect(formatCena(0)).toBe('Podarim');
    expect(formatCena(null)).toBe('Po dogovoru');
  });
  it('datum kot v Figmi (s presledki po slovenskem pravopisu)', () => {
    expect(formatDatum('2026-10-18')).toBe('18. 10. 2026');
    expect(formatDatum('2026-02-12')).toBe('12. 2. 2026');
  });
  it('relativni čas', () => {
    expect(relativniCas('2026-12-10', '2026-12-10')).toBe('danes');
    expect(relativniCas('2026-12-09', '2026-12-10')).toBe('včeraj');
    expect(relativniCas('2026-12-08', '2026-12-10')).toBe('pred 2 dnevoma');
    expect(relativniCas('2026-11-02', '2026-12-10')).toBe('pred 38 dnevi');
  });
  it('prebere vneseno ceno', () => {
    expect(preberiCeno('450')).toBe(450);
    expect(preberiCeno('450,50')).toBe(450.5);
    expect(preberiCeno('1.200')).toBe(1200);
    expect(preberiCeno('1 200 €')).toBe(1200);
    expect(preberiCeno('dogovor')).toBeNull();
    expect(preberiCeno('')).toBeNull();
  });
  it('slovenska dvojina in množina', () => {
    expect(steviloOglasov(1)).toBe('1 oglas');
    expect(steviloOglasov(2)).toBe('2 oglasa');
    expect(steviloOglasov(3)).toBe('3 oglasi');
    expect(steviloOglasov(5)).toBe('5 oglasov');
    expect(steviloOglasov(101)).toBe('101 oglas');
  });
});
