# Futistaulu – jalkapallon tulostaulu puhelimelle

Selaimessa toimiva jalkapallon tulostaulu ja pöytäkirja tuomarille tai toimitsijalle kentän laidalle. Isot painikkeet,
yhden käden käyttö, vaalea ja tumma teema, toimii ilman verkkoyhteyttä (asennettava PWA) ja pitää näytön päällä ottelun aikana
(Wake Lock, jos selain tukee).

- Suomeksi: `index.html` – https://futistaulu.pilke.dev/
- Englanniksi: `en.html` – https://futistaulu.pilke.dev/en.html
- Vanha osoite https://oscarnissin.github.io/football-scoreboard/ ohjaa uuteen (`?vanha` jättää ohjauksen väliin)
- Nykyinen versio: **1.2.2** (näkyy asetuksissa; historia [CHANGELOG.md](CHANGELOG.md))

## Käyttö

1. **Aloitus**: joukkueiden nimet ja pelaajat (rivi per pelaaja: `10 Etunimi Sukunimi`, numero 0–99 tai 00) sekä säännöt:
   jaksojen määrä ja pituus (oletus 2 × 25 min), tauko, jatkoajan jakson pituus ja tasatulos (tasapeli jää voimaan /
   rangaistuspotkut / jatkoaika ja rangaistuspotkut). Pelaajat ovat valinnaisia.
   **Tuo tiedostosta** täyttää pelaajat teksti- tai CSV-tiedostosta (esim. Excelin *CSV*-tallennus): pelinumero on ensimmäinen
   0–99-sarake, nimi muut sarakkeet (pelkät luvut ja päivämäärät ohitetaan), rivit ilman numeroa ohitetaan.
2. **Ottelu**: *Aloita: 1. puoliaika* käynnistää kellon. Kello kulkee ylöspäin ottelun ajassa (2. puoliaika alkaa 25:00:sta);
   jakson pituuden jälkeen kello jatkaa ja lisäaika näkyy punaisena (`+01:49`). Kellon voi pysäyttää ja käynnistää.
   *Päätä jakso* aloittaa tauon (taukokello näkyy), jonka jälkeen aloitetaan seuraava jakso.
3. **Maali**: joukkueen maalipainike → maalintekijä (pelinumero listasta, muu numero tai *Ei tiedossa*) → syöttäjä (valinnainen).
   *Oma maali*: valitaan vastustajan pelaaja, maali kirjataan painetulle joukkueelle. Minuutti otetaan painallushetkestä.
4. **Kortti**: keltainen, toinen keltainen (ulos) tai punainen → pelaaja. Jos pelaajalla on jo keltainen, uusi keltainen kirjataan
   toiseksi keltaiseksi. Ulos ajetut näkyvät listoissa yliviivattuina.
5. **Varsinaisen peliajan jälkeen** tasatilanteessa säännön mukaan *Aloita jatkoaika* (2 jaksoa) tai *Rangaistuspotkukilpailu*.
   Potkukilpailussa valitaan aloittava joukkue, ja kukin potku kirjataan *Maali*/*Ohi* ja potkaisija. Sovellus näyttää vuoron ja
   tilanteen ja tunnistaa ratkeamisen (5 potkua, sitten äkkikuolema).
6. **Päätä ottelu** → yhteenveto (maalit, syöttäjät, kortit, potkut) ja **Jaa** (puhelimen jako tai kopio leikepöydälle).
7. **Kumoa** peruu viimeisimmän kirjauksen (maali, kortti, potku, jakson alku tai loppu, ottelun päätös) vahvistuksen jälkeen.

Tila tallentuu selaimeen jokaisen kirjauksen jälkeen ja säilyy uudelleenlatauksessa. Asetuksissa: teema, kieli, uusi ottelu,
versiohistoria ja päivitysten tarkistus.

## Turnauskori-yhteys

[Turnauskori](https://github.com/OscarNissin/basketball-tournament-app) avaa jalkapallo-ottelun linkillä
`https://oscarnissin.github.io/football-scoreboard/#tk=<base64url(JSON)>` (sama koodaus kuin koripallon Tulostaulussa):

```
{v: 1, sport: 'football',
 game: {id, label, court, start}, home: {name, color, players: [{no, name, cap?}]}, away: {...},
 rules: {periods, periodMin, breakMin, otMin, tie: 'draw' | 'pk' | 'et_pk', onField},
 officials: {referees: [{id, name}]}, back, live: {url, key, game, token}}
```

- Linkki poistetaan osoitteesta heti. Jos ottelu on käynnissä, sovellus kysyy ennen korvaamista (saman ottelun linkki tarjoaa
  tallennetun jatkamista).
- Kentät tarkistetaan: pelinumero `00` tai 0–99, väri `#rrggbb`, tekstit rajataan pituudeltaan ja näytetään vain tekstinä,
  `live` hyväksytään vain oikean muotoisena (https-osoite, avain, ottelun uuid, 64 merkin pöytäkirja-avain).
- `onField` ja `cap` luetaan mutta eivät vaikuta versiossa 1.0.0.

**Reaaliaikainen pöytäkirja** (`live`): tapahtumat lähetetään Supabasen funktiolle `record_game_events`
(`POST <url>/rest/v1/rpc/record_game_events`, otsakkeet `apikey` ja `Content-Type`, runko `{p_game, p_token, p_ops}`).
Jokaisella tapahtumalla on tunniste; sovellus vertaa omaa listaansa kuitattuun ja lähettää lisäykset, poistot (kumoaminen) ja
muutokset. Lähettämättömät jäävät laitteelle ja lähtevät 5 s välein (aikakatkaisu 10 s). `err_permission` pysäyttää lähetyksen.
Otsikkopalkin merkki: *Turnauskori ✓* (tallennettu), *n …* (jonossa), *n !* (ei yhteyttä), *avain ei kelpaa*.

| Kirjaus | op |
|---|---|
| maali | `{op:'add', id, type:'points', points:1, side, period, clock, jersey?, detail?: {assist?, own_goal?}}` (`side` = maalin saanut joukkue; omassa maalissa `jersey` on vastustajan pelaaja) |
| kortti | `{op:'add', type:'foul', side, jersey?, detail:{kind:'Y'\|'Y2'\|'R'}}` |
| rangaistuspotku | `{op:'add', type:'penalty', side, jersey?, period:null, clock:null, detail:{scored, n}}` |
| jaksot | `game_start`, `period_start`, `period_end`, `game_end` (jaksot 1–2 varsinainen aika, 3–4 jatkoaika) |
| ratkaisu | `{op:'decided', how:'et'\|'pk', pk_home?, pk_away?}` ottelun päättyessä; `how:null`, jos päätös kumotaan |
| tila | `{op:'state', status:'live'\|'finished', live:{period, elapsed_ms, running, at}}` kellon tai jakson muuttuessa |
| tuomarit | `{op:'refs', refs:{<id>: true\|false}}` yhteenvedon *Tallenna tuomaroinnit* -painikkeesta |

`clock` = sekunnit ottelun alusta (jakson nimellinen alku + jakson kulunut aika), `jersey` puuttuu, jos pelaaja ei ole tiedossa.
**Ottelun palautus** (`game_restore`, runko `{p_game, p_token}`): kun Turnauskorin ottelu avataan, sovellus hakee ottelun
tapahtumat. Jos niitä on, se tarjoaa *Palauta ottelu Turnauskorista* (tapahtumat samoilla tunnisteilla, kuitattuina; kello
pysäytettynä live-tilan ajasta) tai *Aloita alusta* (tapahtumat poistetaan Turnauskorista tavallisella lähetyksellä). Palautus myös
asetuksista. Uusi ottelu varoittaa, jos Turnauskorin ottelu on kesken.

Ilman `live`-osaa yhteenvedossa on linkki `back`-osoitteeseen (`&home=&away=`).

## Tiedostot

| Tiedosto | Tarkoitus |
|---|---|
| `index.html` | Sovellus (kaikki koodi; kieli valitaan tiedostonimestä) |
| `en.html` | Sama tiedosto englanniksi: aina `cp index.html en.html` |
| `sw.js` | Offline-tuki (service worker) |
| `manifest.webmanifest`, `manifest-en.webmanifest`, `icon-*.png` | Asennettavuus |
| `tests/` | Läpiajo ja kuvakaappaukset headless-Chromella (ei välimuistissa) |

## Testit

- `tests/run.sh` – läpiajo headless-Chromella omalla palvelimella (127.0.0.1, vapaa portti): itsenäinen ottelu,
  Turnauskori-ottelu valetietokantaa vasten (lähetetyt opit), uudelleenlataus, kumoaminen, virhetilat ja konsolivirheet.
- `tests/shots.sh <hakemisto>` – kuvakaappaukset 390 px leveydellä (vaalea ja tumma).

## Versiointi ja julkaisu

Semanttinen versiointi `PÄÄ.SIVU.KORJAUS`. Julkaisussa:

1. `APP_VERSION` ja uusi rivi `CHANGELOG`-listaan `index.html`:ssä (suomi ja englanti), sitten `cp index.html en.html`.
2. `CHANGELOG.md` ja `sw.js`:n `CACHE='futistaulu-<versio>'`.
3. `tests/run.sh` läpi, push `main`-haaraan (GitHub Pages julkaisee).

Tallennus: `futistaulu-v1` (suomi) ja `futistaulu-en-v1` (englanti), lähetysjono `…-live`, teema `futistaulu-theme`.
Jos tallennusmuoto muuttuu yhteensopimattomasti, nosta pääversiota ja vaihda avaimen loppu.
