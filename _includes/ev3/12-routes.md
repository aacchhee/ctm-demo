### D4 · Når er korteste vei raskest? {#routes}

Et lager får bare én ekstra forbindelse. Skal den ligge i øvre eller nedre rad? En kunde bryr seg om levering fra 0 til 11, mens driftsleder vil bevare størst mulig sammenhengende område. Gir de to hensynene samme råd, eller gir ett av dem uavgjort? Hvilken rolle spiller antall svinger?

::: {.panel-tabset}

#### Oppdrag og målinger {#routes-lab}

##### Verksted i Brick Studio

Teip tolv kryss med 45 cm mellom sentrene i tre rader og fire kolonner. Med 30 cm fri kant blir feltet 1,95 × 1,50 m. Med mindre gulv kan dere bruke 30 cm og 25 cm kant, altså 1,40 × 1,10 m, dersom roboten har plass. Ellers kan dere bruke ett fysisk strekk om igjen og vise posisjonen med en brikke på papirkartet. Start vendt fra 0 mot 1. Alle tegnede kanter går begge veier. Alternativene er å legge til 1–2 eller 9–10.

~~~text
 0 ── 1    2 ── 3
 │    │    │    │
 4 ── 5 ── 6 ── 7
 │    │    │    │
 8 ── 9   10 ── 11
~~~

Bruk én robot med fargesensor på 3. Kjør langs en rett strekning til en bred mørk stoppstripe. Plasser sensoren på lys flate like etter forrige stripe ved hver ny start. Bruk lav fart og fast tidsgrense. Mål tre etapper og tre retningsbytter i Brick Studio. Ved kryss kan dere løfte og sette roboten på plass med en mal. Regn tiden for å sette sensoren på lyst felt inn i hver etappe. Mål bare merkostnaden ved vending i tillegg. Unngå å telle flyttetiden to ganger. Bruk samme metode hele veien. Ingen automatisk svingkalibrering er nødvendig.

##### Før dere åpner kodevinduet

Lag en liste over naboene til 5 og til 6. Steng så 5 uten noen ny kant. Hvor mange stasjoner kan nås fra 0? Tegn for hånd de første to nivåene av et bredde-først-tre på det åpne kartet.

#### Fra modell til Python {#routes-code}

##### Ett regnestykke om gangen

Fullfør `naboer(v, kanter, stengt)`. Hver kant er et par heltall og går begge veier. Returner en sortert liste over naboene som fortsatt kan nås direkte. Et stengt punkt har ingen naboer. -1 betyr ingen sperring. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-routes-first
#| caption: Når er korteste vei raskest?
#| task: "Fullfør naboer(v, kanter, stengt). Hver kant er et par heltall og går begge veier. Returner en sortert liste over naboene som fortsatt kan nås direkte. Et stengt punkt har ingen naboer. -1 betyr ingen sperring."
def naboer(v, kanter, stengt):
    svar = []
    for a, b in kanter:
        # Vurder begge retningene og hopp over stengt punkt.
        pass
    return sorted(svar)

## TESTS ##
check(naboer(1, [(1, 3), (0, 1)], -1), [0, 3])
check(naboer(1, [(1, 3), (0, 1)], 3), [0])
check(naboer(1, [(1, 3)], 1), [])
```

##### Gitte prøvedata

Finn broen mellom venstre og høyre halvdel. Første liste har horisontale kanter, så kommer de vertikale. Forutsi hva som skjer hvis 6 blir borte.

```{.pyodide-python}
#| label: ev3-routes-investigate
#| task: "Bygg en graf og to søketrær. Velg et tiltak mot blokkering og kontroller reisekostnaden med roboten."
kanter = [(0,1),(2,3),(4,5),(5,6),(6,7),(8,9),(10,11)]
for i in range(8):
    kanter.append((i, i+4))
print(len(kanter), "kanter")
```

##### Nå eier dere beregningen

Skriv BFS med en liste som kø og en indeks til første uleste element. Merk et punkt straks det legges i køen. Lagre første forelder slik at dere kan finne stien baklengs. Her er en start på køen. Skift ut pass med en test som sjekker om w allerede er besøkt. Ved første besøk skal dere både sette forelder[w] og legge w bakerst i køen.

~~~python
ko = [0]
forelder = [-1]*12
forelder[0] = 0
les = 0
while les < len(ko):
    v = ko[les]
    les += 1
    for w in naboer(v, kanter, -1):
        pass
~~~

Etter første besøk på 0 står 1 og 4 i kø, med 0 som forelder. Ved neste besøk legger dere til 5. På grunnkartet med 5 stengt har største komponent seks punkter. Tegn DFS for hånd. Som utvidelse kan dere programmere DFS med stakk eller rekursjon. Besøk laveste ledige nabo først. Skill søkerekkefølge fra stien i treet.

Her er en gitt funksjon for å hente ruten. Den forutsetter at forelder[0] er 0 og at uoppdagede punkter har verdien -1. Prøv først med et tre dere tegner selv. Ikke kall den før dere har sjekket at hver forelder ble besøkt tidligere i søket.

```python
def rute(forelder, maal):
    if forelder[maal] == -1:
        return []
    sti = [maal]
    while sti[-1] != 0:
        sti.append(forelder[sti[-1]])
    return sti[::-1]
```

Finn størrelsen på største komponent ved å begynne et nytt søk i hvert ennå ubesøkt område. Test alle sperringer fra 1 til 10 for tre kart. Sammenlign gjennomsnitt med verstefall. Bruk så etappetid og antall retningsbytter til å sammenligne to stier. Finn også to like korte stier med ulik svingkostnad.

Ved likt resultat skal dere teste en varslet dobbeltstenging. Prøv først ett par om gangen. Gi funksjonen med enkeltsperring en kantliste der dere har fjernet alle kanter inn til det andre sperrede krysset. Fjern også begge kryssene fra listen over punkter som kan telles. Det er 3 av 4 sjanse for at 4 og 5 er stengt samtidig og 1 av 4 for at 6 og 7 er stengt samtidig. Fjern begge stasjoner med tilhørende kanter før søket. Regn forventet levering som sannsynligheten for at 0 og 11 henger sammen. Regn også forventet antall åpne punkter i største komponent. Gir disse to målene samme råd? Som utvidelse kan dere finne en tredje dobbeltstenging som utfordrer kartvalget.

#### Blindtest og egen påstand {#routes-research}

##### Din påstand

Lever et kartvalg og en regel for å avgjøre likt resultat før en annen gruppe stenger et punkt. Kjør to korte ruter på et kart som fortsatt har forbindelse. Registrer tid og sjekk modellen. Dersom kartene er like etter ett mål, vis hvorfor eller finn et annet fysisk mål som skiller dem.

##### Minstekrav til en etterprøvbar beslutning

Vis ett BFS-tre og ett DFS-tre. Forklar en likhet i sperretesten, sammenlign leveringssjanser ved varslet arbeid og bruk én målt tidsforskjell til å begrunne en rute.

**Individuell muntlig prøve.** Hvordan kan et søketre bli brutt mens selve grafen fortsatt har en vei? Hvorfor garanterer BFS færrest kanter, og når forteller det for lite om tid? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvordan må dere endre tilstanden i søket hvis to ankomster til samme kryss kan kreve ulik tid på neste kant?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
