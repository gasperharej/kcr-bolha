// Testi iskalne logike. Zaženeš jih z ukazom: npm test

import { describe, expect, it } from 'vitest';
import { OGLASI } from '../data/oglasi.js';
import {
  PRIVZETO,
  izParametrov,
  normaliziraj,
  poisci,
  predlagajKategorije,
  razvrsti,
  ustrezaPoizvedbi,
  vParametre,
} from './iskanje.js';
import { formatCena, formatDatum, steviloOglasov } from './format.js';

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

  it('filtrira po lokaciji (Ljubljana zajame vse četrti)', () => {
    const rez = isci({ kraj: 'ljubljana' });
    expect(rez.length).toBeGreaterThan(1);
    expect(rez.every((o) => o.kraj.startsWith('Ljubljana'))).toBe(true);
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

describe('razvrsti', () => {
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
  it('datum kot v Figmi', () => {
    expect(formatDatum('2026-10-18')).toBe('18.10.2026');
    expect(formatDatum('2026-02-12')).toBe('12.2.2026');
  });
  it('slovenska dvojina in množina', () => {
    expect(steviloOglasov(1)).toBe('1 oglas');
    expect(steviloOglasov(2)).toBe('2 oglasa');
    expect(steviloOglasov(3)).toBe('3 oglasi');
    expect(steviloOglasov(5)).toBe('5 oglasov');
    expect(steviloOglasov(101)).toBe('101 oglas');
  });
});
