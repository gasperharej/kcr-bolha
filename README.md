# Boljša – high-fidelity prototip spletnega oglasnika

Interaktivni prototip prenovljenega spletnega oglasnika za predmet **Komunikacija človek–računalnik** (UL FRI, 2026/27, skupina 05).
Videz sledi Figma datoteki Boljša (stran »01 Desktop 1440«, zasloni D01–D08; paket za predajo je v glavnem repozitoriju, mapa `project/high-fidelity/koncno/`).
Ta različica vključuje **prenovo po testiranju uporabnosti** high-fidelity prototipa (`project/high-fidelity/hifi-testiranje/POROCILO.md`).

Prototip je samo spletna aplikacija (React + Vite), brez strežnika. Vsebuje 170 izmišljenih testnih oglasov v vseh kategorijah, večinoma s fotografijami z Unsplasha (glej »Testni podatki«). Novi oglasi, poslana sporočila in izbrana lokacija se shranijo v `localStorage` brskalnika, osnutek oglasa pa v `sessionStorage`.

## Zagon

Potrebuješ Node.js 20 ali novejši.

```bash
npm install
```

```bash
npm run dev
```

Odpri naslov, ki ga izpiše Vite (običajno http://localhost:5173).

Ostali ukazi:

| Ukaz | Kaj naredi |
| --- | --- |
| `npm test` | testi iskanja, lokacije, pravila za opis, sklanjanja in preverjanje testnih podatkov (Vitest) |
| `npm run build` | produkcijska različica v mapo `dist/` |
| `npm run preview` | lokalni ogled zgrajene različice |

### Ponastavitev med testiranjem

V nogi vsake strani je gumb **»Ponastavi prototip«**. Izbriše objavljene oglase, poslana sporočila, osnutek oglasa in izbrano lokacijo (nazaj na Ljubljana · 25 km), nato se vrne na začetno stran. Uporabi ga med udeleženci testiranja.

### Preverjanje stanj začetne strani

Razdelek »Nazadnje dodano« ima stanji nalaganja in napake, ki ju v prototipu sicer ne vidiš (podatki so lokalni). Preveriš ju z naslovom:

- `#/?simuliraj=nalaganje` – ogrodje štirih kartic (stran ne poskakuje),
- `#/?simuliraj=napaka` – sporočilo in »Poskusi znova«; iskanje deluje naprej.

### Objava na GitHub Pages

Workflow `.github/workflows/deploy.yml` ob vsakem pushu na `main` požene teste, zgradi aplikacijo in jo objavi.
Enkrat je treba v repozitoriju nastaviti **Settings → Pages → Source: GitHub Actions**. Pri zasebnem repozitoriju GitHub Pages deluje samo s plačljivim ali GitHub Education računom. Sicer repozitorij nastavi na javen ali pa testiraj lokalno.

Aplikacija uporablja `HashRouter` (naslovi oblike `…/#/iskanje?q=…`), zato povezave delujejo na Pages tudi brez nastavitev strežnika.

## Zasloni

| Zaslon | Pot | Figma |
| --- | --- | --- |
| Začetna stran: iskanje, lokacija, »Nazadnje dodano« | `#/` | D01, D02 |
| Rezultati s filtri in praznim stanjem | `#/iskanje?…` | D03, D04 |
| Podrobnosti oglasa | `#/oglas/:id` | D05 |
| Objava oglasa (ena stran, 4 razdelki) | `#/objavi` | D06–D08 |
| Moji oglasi | `#/moji-oglasi` | – (povezava v glavi, ko imaš svoje oglase) |

## Prenova po testiranju uporabnosti

| Ugotovitev na testu | Sprememba |
| --- | --- |
| Lokacija se je filtrirala samo po imenu kraja | Filter **kraj + razdalja** (5, 10, 25, 50 km ali vsa Slovenija), zračna razdalja do središča kraja oglasa |
| Prazen seznam ni povedal, zakaj | Prazno stanje pove, kateri pogoj je izločil zadetke, in ponudi naslednji korak s številom oglasov |
| »rabljen telefon« ni našel ničesar | Iskanje razume lastnosti (rabljeno, novo, podarim, unikat, za dele); ob 0 zadetkih poišče še po ključnih besedah kategorij (»skuter« → Motorji in skiroji) z jasnim obvestilom |
| Skrita zahteva 20 znakov pri opisu | Zahteva je vidna vnaprej, nevtralen števec, napaka šele ob zapustitvi polja, gumbi za pomoč pri pisanju |
| Oglas brez fotografije | Fotografije so prvi razdelek obrazca, opozorilo pred objavo brez fotografije (enkrat), filter »Samo s fotografijami« |
| Podkategorij ni bilo v filtrih | Podkategorije v stranskem panelu in v »Filtriraj« na začetni strani |
| Prazna začetna stran | En razdelek »Nazadnje dodano« (največ 4 oglasi, po datumu prve objave, v izbrani okolici) |

### Lokacija

- Čip **»Ljubljana · 25 km«** je vedno viden nad seznamom in na začetni strani. Odpre okno (na telefonu od spodaj).
- V oknu: kraj ali poštna številka s predlogi (velike črke in šumniki niso pomembni: »skofja« in »4220« najdeta Škofjo Loko), »Uporabi mojo trenutno lokacijo« (dovoljenje šele ob dotiku), pet gumbov za razdaljo (ne drsnik), predogled na zemljevidu in gumb s sprotnim številom, npr. »Prikaži 77 oglasov«. Pri 0 zadetkih ponudi naslednjo večjo razdaljo, ki ima oglase.
- Okno dela na **osnutku**: kraj, razdalja in »Ponastavi« spremenijo samo osnutek. Potrditev ga uporabi in shrani za naslednji obisk, zaprtje ga zavrže.
- Shranjujemo samo ime kraja in razdaljo. Točnega naslova prodajalca ne hranimo in ne prikazujemo.
- **Zemljevid** je statičen SVG brez knjižnice in brez spletnih ploščic (deluje brez povezave, brez piškotkov tretjih oseb). Obris Slovenije in sosed je iz [Natural Earth](https://www.naturalearthdata.com/) (javna domena, paket `world-atlas`), poenostavljen s skripto `scripts/izvleci-obris.mjs`:

  ```bash
  npm i --no-save world-atlas@2 topojson-client@3 && node scripts/izvleci-obris.mjs
  ```

### Opis oglasa

- Minimum 20 znakov ostane (13/19 kupcev najbolj šteje podroben opis). Pod poljem je ves čas napis »Vsaj 20 znakov. Opišite stanje, starost in morebitne napake.«
- Števec »Še 8 znakov« je nevtralen, ob minimumu pokaže kljukico in »Dovolj dolgo«. Rdeča napaka »Dodajte še 8 znakov.« se pokaže šele ob zapustitvi polja ali ob objavi in izgine takoj, ko je minimum dosežen.
- Ne štejemo robnih presledkov in vstavljenih oznak (»Stanje: « = 0 znakov). Števec, napaka in preverjanje ob objavi uporabljajo isto funkcijo (`src/lib/opis.js`).
- Gumbi nad poljem (Stanje, Starost, Mere, Napake, Razlog prodaje) so prilagojeni kategoriji; prazne oznake se ob objavi odstranijo.
- »Objavi oglas« je vedno aktiven. Ob napaki pomakne zaslon na prvo napačno polje, vanj postavi fokus in pokaže napako; podatki ostanejo.

### Fotografije

- Prvi razdelek obrazca: »Fotografiraj« (na telefonu sistemski fotoaparat, na računalniku okno s sliko fotoaparata) in »Izberi iz galerije« (več hkrati, največ 10).
- Namigi za posnetke po kategoriji, prva fotografija je »Naslovna«. Razvrščanje z gumboma Gor/Dol ali s potegom, odstranjevanje, napredek nalaganja in »Poskusi znova« ob napaki.
- Pred objavo je predogled kartice, kot jo vidi kupec.
- Objava brez fotografije: opozorilo »Objavite brez fotografije?« največ enkrat na oglas, ne pri oglasih »kupim«. »Objavi brez« oglas takoj objavi. Po objavi in v »Moji oglasi« je gumb »Dodaj fotografijo«.
- Kartica brez fotografije pokaže nevtralno ikono kategorije in »Brez fotografije«.

## Odločitve in predpostavke

- **Objava na eni strani** z oštevilčenimi razdelki namesto treh korakov iz Figme (6/8 prodajalcev v anketi raje izpolni vse na eni strani; namigi za fotografije in gumbi za opis se prilagodijo kategoriji na isti strani). Videz razdelkov sledi D06–D08.
- »Fotografiraj« je temen gumb, ker je oranžna rezervirana za glavno dejanje zaslona (»Objavi oglas«).
- Besedila vikajo uporabnika; napisi na gumbih ostanejo v velelniku ednine (»Išči«, »Objavi«), kot v Figmi.
- Lokacija ni v URL-ju, ker je trajna nastavitev uporabnika (velja za vse strani in naslednji obisk). Drugi pogoji iskanja so v URL-ju, zato *Nazaj* ohrani iskanje.
- Stranski panel ima ceno kot dve polji »od/do« namesto drsnika (natančen vnos, enako pravilo kot pri razdalji).
- Kartica je ena povezava (naslov, raztegnjen čez kartico). Povezava na prodajalca je na strani oglasa.
- Razvrščanje »Najnovejši« in »Nazadnje dodano« upoštevata datum **prve** objave, zato osvežen ali urejen oglas ne skoči na vrh.
- Nov oglas objavi uporabnik »Moj_profil«. Prijava in registracija nista del prototipa.

## Dostopnost

- Celotno aplikacijo lahko upravljaš s tipkovnico. Na vrhu strani je povezava »Preskoči na vsebino«, galerijo lahko listaš s puščicama ← in →.
- Fokus je viden (obroč 3 px #1D4ED8). Vrstice izbire in gumbi pri fotografijah so visoki vsaj 44 px.
- Barve besedila imajo kontrast vsaj 4,5 : 1 (WCAG AA). Stanje nikjer ni označeno samo z barvo: izbrani čipi in razdalje imajo kljukico, napake ikono in besedilo.
- Napis in napaka sta s poljem povezana prek `aria-describedby`. Bralnik zaslona prebere število zadetkov in obvestila (`aria-live`), števca opisa pa ne bere ob vsakem znaku.
- Fotografije imajo nadomestno besedilo, npr. »Fotografija 1 od 4: iPhone 14«.

## Testni podatki

- **170 oglasov** v vseh 6 kategorijah in 25 podkategorijah: Prodam in Kupim, podarim (0 €), cena po dogovoru, za dele, unikatni izdelki, osveženi oglasi in oglasi brez fotografije.
- **Seznam krajev** (`src/data/kraji.js`) z imenom, poštno številko in koordinatami središča kraja.
- Vsi prodajalci in oglasi so izmišljeni. Isti prodajalec ima vse oglase v istem kraju.
- **Fotografije** (138) so z [Unsplash](https://unsplash.com) pod [licenco Unsplash](https://unsplash.com/license). Pomanjšane so na največ 800 px (WebP). Seznam izvirnikov je v `src/assets/img/foto/VIRI.md`.
- **Dodajanje oglasa:** fotografijo shrani v `src/assets/img/foto/`, oglas dodaj v `src/data/oglasi-dodatni.js` po vzoru obstoječih in fotografijo navedi z `foto('ime-datoteke')`. Nato poženi `npm test`.

## Predlagane naloge za ponovno testiranje

1. Poišči rabljen telefon v okolici Škofje Loke (do 10 km).
2. Poišči kavč s fotografijo. Koliko jih je, če pogledaš vso Slovenijo?
3. Objavi oglas za staro kolo, ki ga prodajaš v Mariboru, s fotografijo.
4. Na začetni strani poglej, kaj je bilo nazadnje dodano v okolici Celja.

Po vsakem udeležencu klikni »Ponastavi prototip«.

## Struktura

```
src/
  App.jsx                   poti (HashRouter), glava, noga, obvestila, lokacija
  pages/                    ZacetnaStran, RezultatiStran, OglasStran, ObjaviStran, MojiOglasiStran
  components/               iskalna vrstica, kartica, filtri, galerija, prodajalec …
  components/IzbiraLokacije, KrajVnos, ZemljevidLokacije, LokacijaKontekst
                            filter lokacije (čip, okno, vnos kraja, zemljevid, trajna izbira)
  components/objava/        fotografije, fotoaparat, izbira kategorije, polje opisa
  data/                     oglasi, kategorije (s ključnimi besedami), kraji, obris Slovenije
  lib/iskanje.js            iskanje, filtri, razvrščanje, prazno stanje, URL parametri
  lib/lokacija.js           razdalje, predlogi krajev, shranjena lokacija
  lib/opis.js               pravilo za opis (štetje znakov, oznake)
  lib/fotografije.js        obdelava fotografij, namigi za posnetke
  lib/besedilo.js           normalizacija, slovensko sklanjanje (1 znak, 2 znaka …)
  lib/shramba.js            localStorage/sessionStorage: moji oglasi, sporočila, osnutek
  styles/zetoni.css         barve, slogi besedila, razmiki iz Figme (Boljša)
  styles/aplikacija.css     komponente in strani, prilagoditev za telefon
scripts/izvleci-obris.mjs   ustvari src/data/slovenija-obris.js iz Natural Earth
```
