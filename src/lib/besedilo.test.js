import { describe, expect, it } from 'vitest';
import { besede, FOTOGRAFIJA, normaliziraj, OGLAS_TOZILNIK, sklanjaj, stevilo, ZNAK } from './besedilo.js';

describe('sklanjaj', () => {
  it('ednina, dvojina, množina, rodilnik množine', () => {
    expect([1, 2, 3, 4, 5, 0].map((n) => sklanjaj(n, ZNAK))).toEqual(['znak', 'znaka', 'znaki', 'znaki', 'znakov', 'znakov']);
  });
  it('gleda zadnji dve števki (101 oglas, 102 oglasa, 111 oglasov)', () => {
    expect(stevilo(101, OGLAS_TOZILNIK)).toBe('101 oglas');
    expect(stevilo(102, OGLAS_TOZILNIK)).toBe('102 oglasa');
    expect(stevilo(103, OGLAS_TOZILNIK)).toBe('103 oglase');
    expect(stevilo(111, OGLAS_TOZILNIK)).toBe('111 oglasov');
    expect(stevilo(2, FOTOGRAFIJA)).toBe('2 fotografiji');
  });
});

describe('normaliziraj in besede', () => {
  it('odstrani šumnike in razdeli na besede', () => {
    expect(normaliziraj('Škofja Loka')).toBe('skofja loka');
    expect(besede('Kavč, 3-sed.')).toEqual(['kavc', '3', 'sed']);
  });
});
