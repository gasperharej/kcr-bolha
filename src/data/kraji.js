// Kraji s približnimi koordinatami (za razvrščanje »Najbližje« in predloge pri vnosu lokacije).

export const KRAJI = [
  { ime: 'Ljubljana', lat: 46.0569, lon: 14.5058 },
  { ime: 'Ljubljana Center', lat: 46.0511, lon: 14.5051 },
  { ime: 'Ljubljana Bežigrad', lat: 46.0705, lon: 14.5113 },
  { ime: 'Ljubljana Šiška', lat: 46.0703, lon: 14.4859 },
  { ime: 'Ljubljana Vič', lat: 46.0436, lon: 14.4795 },
  { ime: 'Ljubljana Moste', lat: 46.0552, lon: 14.5378 },
  { ime: 'Maribor', lat: 46.5547, lon: 15.6459 },
  { ime: 'Celje', lat: 46.2309, lon: 15.2604 },
  { ime: 'Kranj', lat: 46.2389, lon: 14.3556 },
  { ime: 'Koper', lat: 45.5481, lon: 13.7302 },
  { ime: 'Izola', lat: 45.5389, lon: 13.6603 },
  { ime: 'Novo Mesto', lat: 45.8033, lon: 15.1689 },
  { ime: 'Turnišče', lat: 46.6275, lon: 16.3164 },
  { ime: 'Murska Sobota', lat: 46.6625, lon: 16.1664 },
  { ime: 'Ptuj', lat: 46.42, lon: 15.87 },
  { ime: 'Velenje', lat: 46.3592, lon: 15.1103 },
  { ime: 'Nova Gorica', lat: 45.956, lon: 13.648 },
  { ime: 'Bled', lat: 46.3683, lon: 14.1146 },
  { ime: 'Dobrova', lat: 46.0469, lon: 14.4142 },
  { ime: 'Domžale', lat: 46.1382, lon: 14.594 },
  { ime: 'Kamnik', lat: 46.2259, lon: 14.6121 },
  { ime: 'Jesenice', lat: 46.4364, lon: 14.0526 },
  { ime: 'Škofja Loka', lat: 46.1655, lon: 14.3064 },
  { ime: 'Postojna', lat: 45.7744, lon: 14.2153 },
  { ime: 'Trbovlje', lat: 46.155, lon: 15.0533 },
];

/** Koordinate kraja po točnem imenu (ali null). */
export function koordinateKraja(ime) {
  return KRAJI.find((k) => k.ime === ime) ?? null;
}
