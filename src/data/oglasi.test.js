// Preverjanje testnih podatkov: ob dodajanju novih oglasov ujame tipkarske napake
// (neobstoječa podkategorija ali kraj, podvojena šifra, napačen datum ...).

import { describe, expect, it } from 'vitest';
import { OGLASI } from './oglasi.js';
import { najdiPodkategorijo } from './kategorije.js';
import { koordinateKraja, KRAJI } from './kraji.js';
import { STANJA } from '../lib/format.js';

const DANES = '2026-12-10';

describe('testni oglasi', () => {
  it('imajo edinstvene 8-mestne šifre', () => {
    const sifre = OGLASI.map((o) => o.id);
    expect(new Set(sifre).size).toBe(sifre.length);
    expect(sifre.every((s) => /^\d{8}$/.test(s))).toBe(true);
  });

  it.each(OGLASI.map((o) => [o.naslov, o]))('»%s« ima veljavne podatke', (_, o) => {
    const kat = najdiPodkategorijo(o.podkategorija);
    expect(kat, 'podkategorija').not.toBeNull();
    expect(o.kategorija).toBe(kat.kategorija.id);
    expect(koordinateKraja(o.kraj), `kraj ${o.kraj}`).not.toBeNull();
    expect(['prodam', 'kupim']).toContain(o.vrsta);
    expect(Object.keys(STANJA)).toContain(o.stanje);
    expect(o.cena === null || (Number.isFinite(o.cena) && o.cena >= 0)).toBe(true);
    expect(o.prvaObjava <= DANES).toBe(true);
    if (o.osvezeno) expect(o.osvezeno >= o.prvaObjava).toBe(true);
    expect(o.naslov.length).toBeLessThanOrEqual(70);
    expect(o.opis.length).toBeGreaterThanOrEqual(20);
    expect(o.slike.every((s) => typeof s === 'string' && s.length > 0)).toBe(true);
  });

  it('seznam krajev ima edinstvena imena, štirimestne poštne številke in koordinate v Sloveniji', () => {
    const imena = KRAJI.map((k) => k.ime);
    expect(new Set(imena).size).toBe(imena.length);
    for (const k of KRAJI) {
      expect(k.posta, k.ime).toMatch(/^\d{4}$/);
      expect(k.lat > 45.4 && k.lat < 46.9 && k.lon > 13.3 && k.lon < 16.7, k.ime).toBe(true);
    }
    expect(imena).toContain('Novo mesto');
    expect(imena).not.toContain('Novo Mesto');
  });

  it('isti prodajalec ima vse oglase v istem kraju in z enakim statusom', () => {
    const prodajalci = new Map();
    for (const o of OGLASI) {
      const prej = prodajalci.get(o.prodajalec.ime);
      if (prej) expect([o.prodajalec.ime, o.kraj, o.prodajalec.preverjen]).toEqual([o.prodajalec.ime, prej.kraj, prej.preverjen]);
      else prodajalci.set(o.prodajalec.ime, { kraj: o.kraj, preverjen: o.prodajalec.preverjen });
    }
  });
});
