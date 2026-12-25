# Versiohistoria

Semanttinen versiointi (PÄÄ.SIVU.KORJAUS). Sama historia näkyy sovelluksen asetuksissa.

## 1.2.3 – 2026-12-25
- Englanninkielinen sivu aukeaa englanniksi: Cloudflare lyhentää osoitteen `en.html` muotoon `/en`, jota kielen tunnistus ei tuntenut
- Aloitusnäkymästä poistui ylimääräinen teksti "null"
- Asetuksissa linkki tietosuojasivulle ja palauteosoite
- Jaetuissa linkeissä kuva ja kuvaus; tuntematon osoite avaa oman 404-sivun (`404.html`, `wrangler.jsonc`)

## 1.2.2 – 2026-12-09
- Uusi osoite futistaulu.pilke.dev: vanha osoite oscarnissin.github.io/football-scoreboard ohjaa sinne (polku, parametrit ja #-osa säilyvät). Selaimeen tallennetut ottelut ja asetukset eivät siirry; vanhan osoitteen saa auki lisäämällä perään `?vanha`

## 1.2.1 – 2026-12-05
- Keskeneräisen Turnauskori-ottelun jatkaminen ottaa linkin uuden pöytäkirja-avaimen käyttöön (aiemmin vanha avain jäi käyttöön, ja yhteysmerkissä luki "avain ei kelpaa")

## 1.2.0 – 2026-12-05
- Ottelun palautus Turnauskorista (`game_restore`): kun Turnauskorin ottelu avataan uudelleen ja Turnauskorissa on jo tapahtumia, ottelu voidaan palauttaa (samat tunnisteet, ei uudelleenlähetystä; kello pysäytettynä) tai aloittaa alusta (kirjatut tapahtumat poistetaan Turnauskorista). Myös asetuksista: Palauta ottelu Turnauskorista
- Uusi ottelu varoittaa, jos Turnauskorin ottelu on kesken
- Vaatii Turnauskorin migraation `20261226000000_game_restore.sql`

## 1.1.0 – 2026-12-05
- Pelaajat tiedostosta: Tuo tiedostosta -painike lukee teksti- tai CSV-tiedoston (esim. Excelistä tallennettu); numero- ja nimisarakkeet tunnistetaan, otsikkorivit ohitetaan

## 1.0.0 – 2026-12-05
- Ensimmäinen versio: maalit (maalintekijä, syöttäjä, oma maali), kortit (keltainen, toinen keltainen, punainen), otteluaika (jaksot, tauko, lisäaika, jatkoaika) ja rangaistuspotkukilpailu
- Kumoa viimeisin, tapahtumaloki, yhteenveto ja jako tekstinä
- Turnauskori-linkki (`#tk=`): joukkueet, pelaajat, säännöt ja tuomarit; tapahtumat, ratkaisu ja tila reaaliaikaiseen pöytäkirjaan (`record_game_events`)
- Offline-käyttö, vaalea ja tumma teema, näyttö pysyy päällä (Wake Lock)
