# Hi-fi zasloni (teden 9)

Statični zasloni za namizni brskalnik (okvir 1440 px), izdelani po papirnatem prototipu iz 8. tedna in težavah iz začetnega testiranja uporabnosti (`../../../baseline-usability`, `../../../problems`).

| Datoteka | Zaslon | Vloga | Osnovna naloga |
| --- | --- | --- | --- |
| `01-domov.html` | Domov z iskanjem in odprtimi filtri | kupec | poišči izdelek s filtri in razvrščanjem |
| `02-rezultati.html` | Rezultati iskanja | kupec | pregled in primerjava ponudb |
| `03-oglas.html` | Podrobnosti oglasa | kupec | preveri podatke in kontaktiraj prodajalca |
| `04-objava.html` | Objava oglasa, 1. korak | prodajalec | objavi oglas |

PNG izvozi so v `export/`. Ponovni izvoz: `./export.sh` (potrebuje Google Chrome ali Chromium).

## Uvoz v Figmo (deluje tudi na Linuxu, v brskalniku)

Zasloni so HTML, zato jih z vtičnikom **html.to.design** pretvorimo v urejljive Figma sloje (okvirji, besedilo, vektorske ikone).

1. V Chrome namesti razširitev **html.to.design** (Chrome Web Store). V `chrome://extensions` → html.to.design → *Details* vklopi **Allow access to file URLs**.
2. V Figmi (brskalnik, ekipa »UL FRI – HCI course«) odpri datoteko projekta → *Actions* → *Plugins* → poišči **html.to.design** in ga zaženi.
3. V Chromu odpri zaslon, npr. `file:///…/kcr-bolha/design/hifi/01-domov.html`, okno naj bo široko vsaj 1440 px.
4. Klikni ikono razširitve → uvozi stran. Razširitev pripravi datoteko, ki jo povlečeš v okno vtičnika v Figmi (sledi navodilom vtičnika).
5. Ponovi za vse štiri zaslone in okvirje poimenuj `01 Domov`, `02 Rezultati`, `03 Oglas`, `04 Objava`.

Brezplačni paket vtičnika ima mesečno omejitev uvozov, štirje zasloni pa bi morali biti v mejah. Če uvoz ne uspe, PNG-je iz `export/` povleci v Figmo kot referenco.

Po uvozu v Figmi:
- iz barv in pisav ustvari *Styles* (spodaj), da so zasloni povezani z enotnim sistemom;
- ilustracije telefonov zamenjaj z lastnimi fotografijami predmetov (smernice za vaje zahtevajo »UI elements and photos«).

## Vizualni sistem

**Mreža:** vsebina 1200 px, 12 stolpcev, razmik 24 px; razmiki na mreži 8 px.

**Pisava:** Inter (podpira č, š, ž).

| Slog | Velikost / višina vrstice | Debelina |
| --- | --- | --- |
| Display | 40 / 48 | 700 |
| H1 | 28 / 36 | 700 |
| H2 | 20 / 28 | 600 |
| H3 | 16 / 24 | 600 |
| Body | 16 / 24 | 400 |
| Small | 14 / 20 | 400 |
| Caption | 12 / 16 | 400 |
| Cena | 24 / 32 (detajl 32 / 40) | 700 |

**Barve** (vsi pari besedilo/ozadje dosegajo WCAG AA ≥ 4,5 : 1):

| Vloga | Barva |
| --- | --- |
| Primarna (gumbi, povezave) | `#0F766E`, hover `#115E59`, svetla `#F0FDFA` / `#CCFBF1` |
| Besedilo | `#0F172A`, sekundarno `#475569`, tretjestopenjsko `#64748B` |
| Ozadje / površina / robovi | `#F8FAFC` / `#FFFFFF` / `#E2E8F0` |
| Značka »Prodam« | `#0F766E` na `#CCFBF1` |
| Značka »Kupim« | `#92400E` na `#FEF3C7` |
| Značka »Podarim« | `#6D28D9` na `#EDE9FE` |
| Napaka / informacija | `#B91C1C` / `#1D4ED8` |

**Komponente:** gumbi visoki 44 px (glavni 56 px), polja 44/56 px, kartice z zaobljenostjo 12 px, značke vrste oglasa vedno z besedilom (ne samo barvo), ikone Lucide.

## Oblikovalske odločitve, povezane z ugotovitvami

| Ugotovitev (začetno testiranje / predlog) | Rešitev v zaslonih |
| --- | --- |
| Iskanje nima gumba, potrditev deluje samo z Enter (P01: ocena 7/7) | Viden gumb **Išči** ob vsakem iskalnem polju (01, 02, 03) |
| Filtri se ob novem iskanju ponastavijo | Filtri ostanejo nastavljeni, aktivni filtri so vedno vidni kot odstranljive oznake (02) in obvestilo v panelu (01) |
| Mešanje oglasov »prodam« in »kupim« | Izbira vrste oglasa pred iskanjem (01) in v stranskem filtru (02), barvna in besedna značka na vsakem oglasu |
| Nejasno, kje se ustvari oglas | Gumb **Objavi oglas** stalno v glavi (01–03) |
| Naslov ni prepoznaven kot naslov oglasa | Oznaka »Naslov oglasa« z razlago in števcem znakov, predogled v rezultatih ob strani (04) |
| Nesmiselne kategorije | Predlagane kategorije glede na naslov s celotno potjo (04) |
| Nejasno, kaj je obvezno | Oznaka `*` in »(neobvezno)«, kontrolni seznam »Za objavo še potrebuješ«, 3 koraki (04) |
| Prednost z brisanjem in ponovno objavo | Značka »Ponovno objavljen« in prikaz datuma prve objave; razvrščanje po prvi objavi (01, 02, 03) |
| Primerjava ponudb (B2) | Ključni podatki (stanje, pomnilnik, baterija, kraj, razdalja) neposredno v rezultatih (02) in v tabeli podrobnosti (03) |
| Papirnati prototip | Iskalna vrstica + Filtri, panel s kategorijo/ceno/lokacijo/razvrščanjem, stolpec filtrov ob rezultatih, detajl z galerijo in prodajalcem ob strani |

## Dostopnost (gradivo 09)

- Kontrast besedila vsaj 4,5 : 1, informacija nikjer ni podana samo z barvo.
- Vsa polja imajo vidno oznako nad poljem (ne samo placeholder), pomožno besedilo pod oznako.
- Velikost ciljev za klik vsaj 44 px, viden fokus (teal obroba + senca).
- Semantični HTML (`header`, `main`, `aside`, `h1`–`h3`, `dl`), ki ga uporabimo tudi v kodi.

Podatki v zaslonih so izmišljeni testni podatki po scenariju iz začetnega testiranja (iPhone 13 128 GB do 200 € v Ljubljani; oglas za mestno kolo).
