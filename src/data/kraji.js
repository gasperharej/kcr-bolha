// Lokalni seznam slovenskih krajev: ime, poštna številka in koordinate središča kraja.
// Uporablja ga filter lokacije (kraj + razdalja), vnos kraja pri objavi oglasa in
// razvrščanje »Najbližji«. Geokodirnega API-ja ne uporabljamo.
//
// Oglas hrani samo ime kraja, razdalja pa se računa od SREDIŠČA tega kraja.
// Točnega naslova prodajalca nikoli ne shranjujemo in ne prikazujemo.
// `vecji: true` = večje mesto (na zemljevidu ima prednost pri napisih).

export const KRAJI = [
  // Ljubljana in četrti (vse imajo poštno številko 1000)
  { ime: 'Ljubljana', posta: '1000', lat: 46.0569, lon: 14.5058, vecji: true },
  { ime: 'Ljubljana Center', posta: '1000', lat: 46.0511, lon: 14.5051 },
  { ime: 'Ljubljana Bežigrad', posta: '1000', lat: 46.0705, lon: 14.5113 },
  { ime: 'Ljubljana Šiška', posta: '1000', lat: 46.0703, lon: 14.4859 },
  { ime: 'Ljubljana Vič', posta: '1000', lat: 46.0436, lon: 14.4795 },
  { ime: 'Ljubljana Moste', posta: '1000', lat: 46.0552, lon: 14.5378 },

  // Osrednja Slovenija
  { ime: 'Medvode', posta: '1215', lat: 46.1422, lon: 14.4114 },
  { ime: 'Domžale', posta: '1230', lat: 46.1382, lon: 14.594 },
  { ime: 'Mengeš', posta: '1234', lat: 46.1669, lon: 14.575 },
  { ime: 'Kamnik', posta: '1241', lat: 46.2259, lon: 14.6121 },
  { ime: 'Litija', posta: '1270', lat: 46.0586, lon: 14.8228 },
  { ime: 'Grosuplje', posta: '1290', lat: 45.9556, lon: 14.6589 },
  { ime: 'Ivančna Gorica', posta: '1295', lat: 45.9383, lon: 14.8044 },
  { ime: 'Ribnica', posta: '1310', lat: 45.7386, lon: 14.7275 },
  { ime: 'Kočevje', posta: '1330', lat: 45.6431, lon: 14.8633 },
  { ime: 'Dobrova', posta: '1356', lat: 46.0469, lon: 14.4142 },
  { ime: 'Vrhnika', posta: '1360', lat: 45.9661, lon: 14.2936 },
  { ime: 'Logatec', posta: '1370', lat: 45.9144, lon: 14.2258 },
  { ime: 'Cerknica', posta: '1380', lat: 45.7964, lon: 14.3628 },

  // Zasavje
  { ime: 'Zagorje ob Savi', posta: '1410', lat: 46.1342, lon: 14.9964 },
  { ime: 'Trbovlje', posta: '1420', lat: 46.155, lon: 15.0533 },
  { ime: 'Hrastnik', posta: '1430', lat: 46.1461, lon: 15.0814 },

  // Štajerska, Koroška, Savinjska
  { ime: 'Maribor', posta: '2000', lat: 46.5547, lon: 15.6459, vecji: true },
  { ime: 'Lenart v Slovenskih goricah', posta: '2230', lat: 46.5761, lon: 15.8317 },
  { ime: 'Ptuj', posta: '2250', lat: 46.42, lon: 15.87, vecji: true },
  { ime: 'Ormož', posta: '2270', lat: 46.4114, lon: 16.1544 },
  { ime: 'Slovenska Bistrica', posta: '2310', lat: 46.3922, lon: 15.5728 },
  { ime: 'Ruše', posta: '2342', lat: 46.5394, lon: 15.5153 },
  { ime: 'Radlje ob Dravi', posta: '2360', lat: 46.6147, lon: 15.2236 },
  { ime: 'Dravograd', posta: '2370', lat: 46.5886, lon: 15.0192 },
  { ime: 'Slovenj Gradec', posta: '2380', lat: 46.5103, lon: 15.0806 },
  { ime: 'Ravne na Koroškem', posta: '2390', lat: 46.5436, lon: 14.9692 },
  { ime: 'Celje', posta: '3000', lat: 46.2309, lon: 15.2604, vecji: true },
  { ime: 'Slovenske Konjice', posta: '3210', lat: 46.3367, lon: 15.4214 },
  { ime: 'Šentjur', posta: '3230', lat: 46.2172, lon: 15.3972 },
  { ime: 'Šmarje pri Jelšah', posta: '3240', lat: 46.2272, lon: 15.5192 },
  { ime: 'Rogaška Slatina', posta: '3250', lat: 46.2372, lon: 15.6397 },
  { ime: 'Laško', posta: '3270', lat: 46.1547, lon: 15.2358 },
  { ime: 'Žalec', posta: '3310', lat: 46.2514, lon: 15.165 },
  { ime: 'Velenje', posta: '3320', lat: 46.3592, lon: 15.1103, vecji: true },
  { ime: 'Mozirje', posta: '3330', lat: 46.3394, lon: 14.9633 },

  // Gorenjska
  { ime: 'Kranj', posta: '4000', lat: 46.2389, lon: 14.3556, vecji: true },
  { ime: 'Škofja Loka', posta: '4220', lat: 46.1655, lon: 14.3064 },
  { ime: 'Žiri', posta: '4226', lat: 46.0469, lon: 14.1081 },
  { ime: 'Radovljica', posta: '4240', lat: 46.3442, lon: 14.1744 },
  { ime: 'Bled', posta: '4260', lat: 46.3683, lon: 14.1146 },
  { ime: 'Jesenice', posta: '4270', lat: 46.4364, lon: 14.0526 },
  { ime: 'Kranjska Gora', posta: '4280', lat: 46.4847, lon: 13.7856 },
  { ime: 'Tržič', posta: '4290', lat: 46.3636, lon: 14.3094 },

  // Primorska in Notranjska
  { ime: 'Nova Gorica', posta: '5000', lat: 45.956, lon: 13.648, vecji: true },
  { ime: 'Tolmin', posta: '5220', lat: 46.1833, lon: 13.7333 },
  { ime: 'Kobarid', posta: '5222', lat: 46.2472, lon: 13.5786 },
  { ime: 'Bovec', posta: '5230', lat: 46.3378, lon: 13.5522 },
  { ime: 'Ajdovščina', posta: '5270', lat: 45.8869, lon: 13.905 },
  { ime: 'Idrija', posta: '5280', lat: 46.0028, lon: 14.0306 },
  { ime: 'Šempeter pri Gorici', posta: '5290', lat: 45.9275, lon: 13.6406 },
  { ime: 'Koper', posta: '6000', lat: 45.5481, lon: 13.7302, vecji: true },
  { ime: 'Sežana', posta: '6210', lat: 45.7092, lon: 13.8733 },
  { ime: 'Postojna', posta: '6230', lat: 45.7744, lon: 14.2153 },
  { ime: 'Ilirska Bistrica', posta: '6250', lat: 45.5678, lon: 14.2406 },
  { ime: 'Ankaran', posta: '6280', lat: 45.5786, lon: 13.7364 },
  { ime: 'Izola', posta: '6310', lat: 45.5389, lon: 13.6603 },
  { ime: 'Portorož', posta: '6320', lat: 45.5142, lon: 13.5911 },
  { ime: 'Piran', posta: '6330', lat: 45.5283, lon: 13.5683 },

  // Dolenjska, Posavje, Bela krajina
  { ime: 'Novo mesto', posta: '8000', lat: 45.8033, lon: 15.1689, vecji: true },
  { ime: 'Trebnje', posta: '8210', lat: 45.9042, lon: 15.0211 },
  { ime: 'Brežice', posta: '8250', lat: 45.9033, lon: 15.5911 },
  { ime: 'Krško', posta: '8270', lat: 45.959, lon: 15.4917 },
  { ime: 'Sevnica', posta: '8290', lat: 46.0086, lon: 15.3156 },
  { ime: 'Metlika', posta: '8330', lat: 45.6472, lon: 15.3142 },
  { ime: 'Črnomelj', posta: '8340', lat: 45.5711, lon: 15.1889 },

  // Pomurje
  { ime: 'Murska Sobota', posta: '9000', lat: 46.6625, lon: 16.1664, vecji: true },
  { ime: 'Lendava', posta: '9220', lat: 46.5631, lon: 16.4519 },
  { ime: 'Turnišče', posta: '9224', lat: 46.6275, lon: 16.3164 },
  { ime: 'Ljutomer', posta: '9240', lat: 46.5208, lon: 16.1975 },
  { ime: 'Gornja Radgona', posta: '9250', lat: 46.6733, lon: 15.9922 },
];

/** Kraj po točnem imenu (ali null). */
export function koordinateKraja(ime) {
  return KRAJI.find((k) => k.ime === ime) ?? null;
}
