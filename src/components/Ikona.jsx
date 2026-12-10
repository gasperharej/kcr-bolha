// Preproste SVG ikone (obris, 24 × 24). Ikone so okrasne (aria-hidden),
// zato mora imeti vsak gumb z ikono tudi besedilo ali aria-label.

const POTI = {
  lupa: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></>,
  dol: <path d="m6 9 6 6 6-6" />,
  gor: <path d="m6 15 6-6 6 6" />,
  levo: <path d="m15 6-6 6 6 6" />,
  desno: <path d="m9 6 6 6-6 6" />,
  kljukica: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  prepoved: <><circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" /></>,
  lokacija: <><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" /><circle cx="12" cy="10" r="2.3" /></>,
  koledar: <><rect x="4" y="5.5" width="16" height="14" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  osvezi: <><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /></>,
  slika: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.7" /><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" /></>,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  zascita: <><path d="M12 3.5 5 6.5v5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9v-5l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  opozorilo: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v5.5M12 16.3v.2" /></>,
  sporocilo: <path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z" />,
  oznaka: <><path d="M3.5 12.5V4.5h8l9 9-8 8-9-9Z" /><circle cx="8" cy="8.5" r="1.4" /></>,
};

export default function Ikona({ ime, velikost = 24, debelina = 2, className = '' }) {
  return (
    <svg
      className={`ikona ${className}`}
      width={velikost}
      height={velikost}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={debelina}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {POTI[ime]}
    </svg>
  );
}
