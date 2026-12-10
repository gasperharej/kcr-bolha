// Drevo kategorij: 6 glavnih kategorij (kot v Figmi) in njihove podkategorije.
// `kljucne` so dodatne besede, po katerih iskalnik kategorij najde podkategorijo
// (npr. "kolo" -> Šport in prosti čas › Kolesa). To rešuje težavo iz raziskave:
// »zelo globoke kategorije, brez iskalnika«.

export const KATEGORIJE = [
  {
    id: 'elektronika',
    ime: 'Elektronika',
    podkategorije: [
      { id: 'mobilni-telefoni', ime: 'Mobilni telefoni', kljucne: ['telefon', 'mobitel', 'gsm', 'iphone', 'samsung', 'pametni telefon', 'nokia', 'xiaomi'] },
      { id: 'dodatki-za-telefone', ime: 'Dodatki za telefone', kljucne: ['ovitek', 'polnilec', 'kabel', 'zaščitno steklo', 'slušalke'] },
      { id: 'racunalniki', ime: 'Računalniki', kljucne: ['prenosnik', 'laptop', 'pc', 'macbook', 'monitor', 'tablica'] },
      { id: 'konzole-in-igre', ime: 'Konzole in igre', kljucne: ['playstation', 'ps4', 'ps5', 'xbox', 'nintendo', 'igrica'] },
      { id: 'tv-in-avdio', ime: 'TV in avdio', kljucne: ['televizor', 'zvočnik', 'radio', 'gramofon'] },
      { id: 'foto-in-video', ime: 'Foto in video', kljucne: ['fotoaparat', 'objektiv', 'kamera', 'canon', 'nikon', 'polaroid'] },
    ],
  },
  {
    id: 'sport',
    ime: 'Šport in prosti čas',
    podkategorije: [
      { id: 'kolesa', ime: 'Kolesa', kljucne: ['kolo', 'bicikel', 'mtb', 'gorsko kolo', 'mestno kolo', 'cestno kolo', 'e-kolo'] },
      { id: 'kolesarska-oprema', ime: 'Kolesarska oprema', kljucne: ['čelada', 'košara', 'luč', 'ključavnica', 'kolesarski'] },
      { id: 'fitnes', ime: 'Fitnes', kljucne: ['uteži', 'tekalna steza', 'sobno kolo', 'trening'] },
      { id: 'zimski-sporti', ime: 'Zimski športi', kljucne: ['smuči', 'deska', 'pancerji', 'drsalke'] },
      { id: 'kampiranje', ime: 'Kampiranje in pohodništvo', kljucne: ['šotor', 'nahrbtnik', 'spalna vreča', 'pohodni čevlji'] },
    ],
  },
  {
    id: 'vozila',
    ime: 'Vozila',
    podkategorije: [
      { id: 'avtomobili', ime: 'Avtomobili', kljucne: ['avto', 'osebni avtomobil', 'renault', 'volkswagen', 'golf', 'clio'] },
      { id: 'motorji', ime: 'Motorji in skiroji', kljucne: ['motor', 'skuter', 'skiro', 'moped'] },
      { id: 'avtodeli', ime: 'Avtodeli in pnevmatike', kljucne: ['gume', 'pnevmatike', 'platišča', 'deli'] },
    ],
  },
  {
    id: 'oblacila',
    ime: 'Oblačila in obutev',
    podkategorije: [
      { id: 'zenska-oblacila', ime: 'Ženska oblačila', kljucne: ['obleka', 'krilo', 'bluza', 'jakna'] },
      { id: 'moska-oblacila', ime: 'Moška oblačila', kljucne: ['bunda', 'jakna', 'srajca', 'hlače', 'pulover'] },
      { id: 'otroska-oblacila', ime: 'Otroška oblačila', kljucne: ['otroški', 'bodi', 'pajac'] },
      { id: 'obutev', ime: 'Obutev', kljucne: ['čevlji', 'superge', 'škornji', 'copati'] },
    ],
  },
  {
    id: 'dom',
    ime: 'Dom in vrt',
    podkategorije: [
      { id: 'pohistvo', ime: 'Pohištvo', kljucne: ['miza', 'stol', 'omara', 'postelja', 'kavč', 'polica'] },
      { id: 'rastline-in-vrt', ime: 'Rastline in vrt', kljucne: ['rastlina', 'roža', 'lonček', 'vrtno orodje', 'kosilnica'] },
      { id: 'gospodinjski-aparati', ime: 'Gospodinjski aparati', kljucne: ['pralni stroj', 'hladilnik', 'sesalnik', 'mikrovalovna'] },
      { id: 'orodje', ime: 'Orodje', kljucne: ['vrtalnik', 'žaga', 'izvijač', 'orodje'] },
    ],
  },
  {
    id: 'drugo',
    ime: 'Drugo',
    podkategorije: [
      { id: 'knjige', ime: 'Knjige in revije', kljucne: ['knjiga', 'učbenik', 'strip', 'revija'] },
      { id: 'zbirateljstvo', ime: 'Zbirateljstvo', kljucne: ['znamke', 'kovanci', 'starine', 'figure'] },
      { id: 'ostalo', ime: 'Ostalo', kljucne: [] },
    ],
  },
];

/** Vrne glavno kategorijo po id-ju. */
export function najdiKategorijo(id) {
  return KATEGORIJE.find((k) => k.id === id) ?? null;
}

/** Vrne { kategorija, podkategorija } po id-ju podkategorije. */
export function najdiPodkategorijo(podId) {
  for (const kategorija of KATEGORIJE) {
    const podkategorija = kategorija.podkategorije.find((p) => p.id === podId);
    if (podkategorija) return { kategorija, podkategorija };
  }
  return null;
}
