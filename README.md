# oglasnik – high-fidelity prototip

Interaktivni prototip prenovljenega spletnega oglasnika za predmet **Komunikacija človek–računalnik** (UL FRI, 2026/27, skupina 05).
Izhaja iz Figma zaslonov `search-osnovno`, `search-razširjeno`, `query` in `result` (izvozi so v glavnem repozitoriju, mapa `project/high-fidelity/`) ter iz ugotovitev naše raziskave uporabnikov.

Prototip je samo spletna aplikacija (React + Vite), brez strežnika. Vsebuje 170 izmišljenih testnih oglasov v vseh kategorijah, večinoma s fotografijami z Unsplasha (glej »Testni podatki«). Novi oglasi in poslana sporočila se shranijo v `localStorage` brskalnika.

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
| `npm test` | testi iskanja, filtrov in razvrščanja ter preverjanje testnih podatkov (Vitest) |
| `npm run build` | produkcijska različica v mapo `dist/` |
| `npm run preview` | lokalni ogled zgrajene različice |

### Ponastavitev med testiranjem

V nogi vsake strani je gumb **»Ponastavi prototip«**. Izbriše objavljene oglase, poslana sporočila in osnutek oglasa, nato se vrne na začetno stran. Uporabi ga med udeleženci testiranja.

### Objava na GitHub Pages

Workflow `.github/workflows/deploy.yml` ob vsakem pushu na `main` požene teste, zgradi aplikacijo in jo objavi.
Enkrat je treba v repozitoriju nastaviti **Settings → Pages → Source: GitHub Actions**. Pri zasebnem repozitoriju GitHub Pages deluje samo s plačljivim ali GitHub Education računom. Sicer repozitorij nastavi na javen ali pa testiraj lokalno.

Aplikacija uporablja `HashRouter` (naslovi oblike `…/#/iskanje?q=…`), zato povezave delujejo na Pages tudi brez nastavitev strežnika.

## Kaj prototip pokriva

| Zaslon | Pot | Izhodišče |
| --- | --- | --- |
| Začetna stran z iskanjem | `#/` | Figma `search-osnovno`, `search-razširjeno` |
| Rezultati s filtri | `#/iskanje?…` | Figma `query` |
| Podrobnosti oglasa | `#/oglas/:id` | Figma `result` |
| Objava oglasa (3 koraki) | `#/objavi` | raziskava (potreba 4), v Figmi še ni narisana |

### Kako so v prototipu upoštevane potrebe iz raziskave

1. **Filtri in Prodam/Kupim.** 15/18 anketirancev motijo oglasi »kupim« med rezultati. Rezultati privzeto prikazujejo le oglase *Prodam*. Preklop *Prodam / Kupim / Vse* ima pri vsaki možnosti število zadetkov, oglasi »kupim« pa imajo vidno oznako KUPIM.
   - Filtri »Prikaži samo« (nedoločena cena, rabljeno, podarim, unikatno, drugo) se seštevajo z logiko IN.
   - Vsi pogoji so v URL-ju, zato gumb *Nazaj* v brskalniku in povezava »Nazaj na rezultate« ohranita iskanje.
   - Aktivni pogoji so nad rezultati prikazani kot čipi z ×.
2. **Datum prve objave in osvežitve.** Kartica in stran oglasa prikažeta oba datuma. Razvrščanje »Najnovejše« upošteva datum *prve* objave, tako da osvežen star oglas ne skoči na vrh. Test za to je v `src/lib/iskanje.test.js`.
3. **Hitra primerjava.** Na seznamu so prikazane informacije, ki so jih anketiranci najpogosteje želeli videti: cena (18/18), fotografija (14/18) in lokacija (12/18). Poleg njih kartica pokaže še stanje, prodajalca in oznako »Preverjen«. Vse kartice imajo enako postavitev.
   - Razvrščanje po ceni ali po razdalji. Razdalja se računa od vpisane lokacije, privzeto od Ljubljane.
   - Seznam se prikazuje po 20 oglasov z gumbom »Prikaži več oglasov«. Ko se z oglasa vrneš nazaj, ostanejo prikazani vsi oglasi, ki si jih že odprl.
4. **Lažja objava oglasa.** 4/7 oglaševalcev je imelo težave z izbiro kategorije, zato objava poteka v treh korakih.
   - V koraku *Kategorija* vpišeš, kaj prodajaš (npr. »kolo«), in dobiš predlog kategorij. Kategorijo lahko izbereš tudi ročno.
   - Napake se pokažejo ob polju in v povzetku na vrhu. Fokus skoči na prvo napačno polje.
   - Osnutek se ohrani ob osvežitvi strani. Pred objavo je na voljo pregled z gumbi »Uredi«.

### Dostopnost

- Celotno aplikacijo lahko upravljaš s tipkovnico. Na vrhu strani je povezava »Preskoči na vsebino«, galerijo lahko listaš s puščicama ← in →.
- Gumbi in polja so visoki vsaj 44 px, cela kartica oglasa pa je klikljiva (Fittsov zakon). Fokus je jasno viden.
- Število rezultatov in obvestila sporoča tudi bralnik zaslona (`aria-live`). Čipi in sličice v galeriji imajo `aria-pressed` oziroma `aria-current`.
- Barve iz Figme so ohranjene, z dvema izjemama zaradi kontrasta (WCAG AA): besedilo v praznem polju je temnejše (#6B6B6B namesto #858585), rdeča pa je #E00000 namesto #FF0000.

## Odločitve in predpostavke (preveri v ekipi)

- **Cena tretjega oglasa »IPHONE 8« (Novo Mesto) je ugibana (85 €)**, ker v izvozu iz Figme ni bila vidna.
- Drobtine v Figmi začnejo s »Tehnologija«, kategorija v filtrih pa se imenuje »Elektronika«. V prototipu je povsod uporabljeno ime »Elektronika«, da je poimenovanje dosledno.
- Privzeta lokacija za razdaljo je Ljubljana, ker prototip nima prijave ali GPS-a.
- Nov oglas objavi uporabnik »Moj_profil«. Prijava in registracija nista del prototipa.
- Fotografije treh oglasov »iPhone 8« iz Figme so izvožene kot sličice 140 × 140 px. Galerija jih zato ne raztegne čez ves okvir. **Za lepši prikaz izvozite fotografije v večji ločljivosti** in jih zamenjajte v `src/assets/img/`.
- Iskanje: vsaka beseda poizvedbe se mora ujemati z začetkom besede v naslovu, opisu ali kategoriji. Šumniki se ne upoštevajo (»cevlji« najde »čevlji«). Številke se morajo ujemati v celoti (»8« ne najde »86 %«).

## Testni podatki

- **170 oglasov** v vseh 6 kategorijah in 25 podkategorijah: Prodam in Kupim, podarim (0 €), cena po dogovoru, za dele, unikatni izdelki, osveženi oglasi in oglasi brez fotografije.
- Vsi prodajalci in oglasi so izmišljeni. Isti prodajalec ima vse oglase v istem kraju, zato povezava »Vsi oglasi tega prodajalca« vrne smiselne rezultate (npr. `Selitev_Bezigrad`, `Mizarstvo_Kos`, `Orodjarna_Jure`).
- **Fotografije** (138) so z [Unsplash](https://unsplash.com) pod [licenco Unsplash](https://unsplash.com/license), ki dovoljuje brezplačno uporabo. Pomanjšane so na največ 800 px (WebP, skupaj približno 3,5 MB). Seznam izvirnikov je v `src/assets/img/foto/VIRI.md`.
- **Dodajanje oglasa:** fotografijo shrani v `src/assets/img/foto/`, oglas dodaj v `src/data/oglasi-dodatni.js` po vzoru obstoječih in fotografijo navedi z `foto('ime-datoteke')`. Nato poženi `npm test`: test preveri šifro, kategorijo, kraj, datume in ceno.

## Predlagane naloge za testiranje uporabnosti

1. Poišči rabljen iPhone 8 do 100 € in prodajalcu pošlji sporočilo.
2. Med rezultati prikaži tudi oglase, kjer ljudje *kupujejo* iPhone 8. Koliko jih je?
3. Kateri izmed oglasov za iPhone 8 je bil objavljen prvi? Ali je bil kasneje osvežen?
4. Objavi oglas za staro kolo, ki ga prodajaš v Mariboru.

Po vsakem udeležencu klikni »Ponastavi prototip«.

## Struktura

```
src/
  App.jsx                 poti (HashRouter), glava, noga, obvestila
  pages/                  ZacetnaStran, RezultatiStran, OglasStran, ObjaviStran
  components/             iskalna vrstica, kartica, filtri, galerija, prodajalec …
  data/oglasi.js          oglasi iz Figme (iPhone 8), na katerih temeljijo naloge in testi
  data/oglasi-dodatni.js  149 dodatnih oglasov po vseh kategorijah
  data/fotografije.js     foto('ime') → pot do slike v assets/img/foto/
  data/                   kategorije (s ključnimi besedami), kraji, test podatkov
  lib/iskanje.js          iskanje, filtri, razvrščanje, URL parametri (+ testi)
  lib/shramba.js          localStorage: moji oglasi, sporočila, ponastavitev
  lib/format.js           cene, datumi, sklanjanje »oglas/oglasa/oglasi«
  styles/zetoni.css       barve, pisave, razmiki iz Figme (Inter, radij 12 px …)
  styles/aplikacija.css   postavitev in komponente, prilagoditev za mobilne naprave
```
