// Testi pravila za opis oglasa (minimum 20 znakov). Števec, napaka in preverjanje
// ob objavi uporabljajo isto funkcijo, zato zadošča, da testiramo njo.

import { describe, expect, it } from 'vitest';
import {
  besediloNapake,
  besediloStevca,
  oznakeZaKategorijo,
  opisJeVeljaven,
  pocistiOpis,
  steviloZnakov,
  vstaviOznako,
} from './opis.js';

describe('steviloZnakov', () => {
  it('ne šteje presledkov na začetku in koncu', () => {
    expect(steviloZnakov('   abc   ')).toBe(3);
  });
  it('ne šteje vstavljenih oznak', () => {
    expect(steviloZnakov('Stanje: ')).toBe(0);
    expect(steviloZnakov('Stanje: rabljeno')).toBe(8);
    expect(steviloZnakov('Stanje: \nStarost: \nMere: ')).toBe(0);
  });
});

describe('opisJeVeljaven', () => {
  it('19 znakov ne gre skozi, 20 gre', () => {
    expect(opisJeVeljaven('a'.repeat(19))).toBe(false);
    expect(opisJeVeljaven('a'.repeat(20))).toBe(true);
  });
  it('samo presledki ali samo oznake ne gredo skozi', () => {
    expect(opisJeVeljaven(' '.repeat(40))).toBe(false);
    expect(opisJeVeljaven('Stanje: \nStarost: \nNapake: \nRazlog prodaje: ')).toBe(false);
  });
  it('oznake z vsebino štejejo samo vsebino', () => {
    expect(opisJeVeljaven('Stanje: rabljeno\nStarost: 2 leti')).toBe(false); // 8 + 1 + 7 = 16
    expect(opisJeVeljaven('Stanje: rabljeno, brez prask')).toBe(true);
  });
});

describe('besedila števca in napake', () => {
  it('pravilno sklanja: 1 znak, 2 znaka, 3 znaki, 5 znakov', () => {
    expect(besediloStevca('a'.repeat(19))).toBe('Še 1 znak');
    expect(besediloStevca('a'.repeat(18))).toBe('Še 2 znaka');
    expect(besediloStevca('a'.repeat(17))).toBe('Še 3 znaki');
    expect(besediloStevca('a'.repeat(16))).toBe('Še 4 znaki');
    expect(besediloStevca('a'.repeat(15))).toBe('Še 5 znakov');
    expect(besediloStevca('a'.repeat(20))).toBeNull();
  });
  it('napaka v tožilniku: »Dodajte še 8 znakov.«', () => {
    expect(besediloNapake('a'.repeat(12))).toBe('Dodajte še 8 znakov.');
    expect(besediloNapake('a'.repeat(17))).toBe('Dodajte še 3 znake.');
    expect(besediloNapake('')).toBe('Dodajte še 20 znakov.');
    expect(besediloNapake('a'.repeat(20))).toBeNull();
  });
});

describe('gumbi za pomoč pri pisanju', () => {
  it('vstavi oznako v novo vrstico in postavi kazalec za njo', () => {
    expect(vstaviOznako('', 'Stanje')).toEqual({ besedilo: 'Stanje: ', kazalec: 8 });
    expect(vstaviOznako('Lep stol', 'Mere')).toEqual({ besedilo: 'Lep stol\nMere: ', kazalec: 15 });
  });
  it('če oznaka že obstaja, samo premakne kazalec na konec njene vrstice', () => {
    const opis = 'Stanje: rabljeno\nStarost: 2 leti';
    expect(vstaviOznako(opis, 'Stanje')).toEqual({ besedilo: opis, kazalec: 16 });
  });
  it('so prilagojeni kategoriji (Mere pri pohištvu, ne pri telefonih)', () => {
    expect(oznakeZaKategorijo('pohistvo')).toContain('Mere');
    expect(oznakeZaKategorijo('mobilni-telefoni')).not.toContain('Mere');
    expect(oznakeZaKategorijo('')).toEqual(['Stanje', 'Starost', 'Mere', 'Napake', 'Razlog prodaje']);
  });
  it('ob objavi odstrani oznake brez vsebine', () => {
    expect(pocistiOpis('Stanje: rabljeno\nStarost: \nNapake:   \nKolo je odlično.  ')).toBe('Stanje: rabljeno\nKolo je odlično.');
  });
});
