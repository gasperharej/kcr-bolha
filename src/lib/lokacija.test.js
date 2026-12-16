// Testi filtra lokacije (kraj + razdalja). Zaženeš jih z ukazom: npm test

import { describe, expect, it } from 'vitest';
import {
  PRIVZETA_LOKACIJA,
  krajIzVnosa,
  krajPoImenu,
  najblizjiKraj,
  naslednjaRazdalja,
  opisLokacije,
  predlagajKraje,
  razdaljaKm,
  vRadiju,
} from './lokacija.js';

describe('predlagajKraje', () => {
  it('ne loči velikih črk in šumnikov (»skofja« najde »Škofja Loka«)', () => {
    expect(predlagajKraje('skofja')[0].ime).toBe('Škofja Loka');
    expect(predlagajKraje('SKOFJA')[0].ime).toBe('Škofja Loka');
  });
  it('išče po poštni številki', () => {
    expect(predlagajKraje('4220')[0].ime).toBe('Škofja Loka');
    expect(predlagajKraje('1000')[0].ime).toBe('Ljubljana');
  });
  it('najde tudi začetek druge besede (»siska« → »Ljubljana Šiška«)', () => {
    expect(predlagajKraje('siska').map((k) => k.ime)).toContain('Ljubljana Šiška');
  });
  it('prazen vnos ne predlaga ničesar', () => {
    expect(predlagajKraje('  ')).toEqual([]);
  });
});

describe('krajIzVnosa', () => {
  it('sprejme točno ime ali poštno številko', () => {
    expect(krajIzVnosa('maribor').ime).toBe('Maribor');
    expect(krajIzVnosa('1000').ime).toBe('Ljubljana');
    expect(krajIzVnosa('Mari')).toBeNull();
  });
});

describe('razdalje', () => {
  it('zračna razdalja Ljubljana–Maribor je okoli 100 km', () => {
    const d = razdaljaKm(krajPoImenu('Ljubljana'), krajPoImenu('Maribor'));
    expect(d).toBeGreaterThan(95);
    expect(d).toBeLessThan(110);
  });
  it('najbližji kraj za koordinate', () => {
    expect(najblizjiKraj(46.5547, 15.6459).kraj.ime).toBe('Maribor');
    expect(najblizjiKraj(46.0569, 14.5058).kraj.ime).toBe('Ljubljana');
  });
  it('vRadiju: <= razdalja, »Vsa Slovenija« vedno da', () => {
    const lj = { kraj: krajPoImenu('Ljubljana'), radijKm: 25 };
    expect(vRadiju({ kraj: 'Domžale' }, lj)).toBe(true);
    expect(vRadiju({ kraj: 'Maribor' }, lj)).toBe(false);
    expect(vRadiju({ kraj: 'Maribor' }, { ...lj, radijKm: null })).toBe(true);
  });
  it('naslednja večja razdalja z zadetki', () => {
    const stevila = { 10: 0, 25: 0, 50: 7, null: 40 };
    expect(naslednjaRazdalja({ kraj: krajPoImenu('Kočevje'), radijKm: 5 }, (l) => stevila[l.radijKm])).toEqual({ radijKm: 50, stevilo: 7 });
    expect(naslednjaRazdalja({ kraj: krajPoImenu('Kočevje'), radijKm: null }, () => 1)).toBeNull();
  });
});

describe('opisLokacije', () => {
  it('napis na čipu', () => {
    expect(opisLokacije(PRIVZETA_LOKACIJA)).toBe('Ljubljana · 25 km');
    expect(opisLokacije({ ...PRIVZETA_LOKACIJA, radijKm: null })).toBe('Vsa Slovenija');
  });
});
