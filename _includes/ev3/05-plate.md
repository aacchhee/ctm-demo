### P1 · Hvor bør vi åpne inspeksjonsluken? {#plate}

En varmekilde kan ligge under venstre eller høyre side av en lukket plate. Dere kan måle langs kanten, men får bare åpne én luke i det indre. Lever en anbefaling om hvor luken skal ligge og hvilken kilde målingen støtter. Kan «midt på platen» være det dårligste valget?

::: {.panel-tabset}

#### Oppdrag og målinger {#plate-lab}

##### Verksted i Brick Studio

Bygg et lite lesestativ for refleksjon på port 3. Bruk hvitt og svart som kontroll av sensorhøyde og lysforhold. Bruk en stopplist slik at kortet hver gang går like langt inn. Mål alle fem kodekortene fem ganger og finn største avvik fra eget gjennomsnitt. Sensoren leser en kodet verdi. Varmefeltet er beregnet.

Tegn et 5 × 5 nett på et A3-ark. Rad og kolonne går fra 0 til 4. Kantverdien er 20 overalt. Bruk en liste med fem gråkort som representerer 20, 30, 40, 50 og 60. En annen gruppe velger i hemmelighet kilden (2,1) eller (2,3). De beregner feltet og gir dere det kortet som ligger nærmest verdien i ruten dere ber om. Ved nøyaktig lik avstand mellom to kort velges den høyere verdien. Bruk en liten avrunding til seks desimaler før dere velger kort. Sammenlign med målte refleksjonsområder for de fem kortene. Dere kan ikke anta lineær sammenheng mellom trykksverte og refleksjon. Gruppene kan bytte roller. Ved ett lag velger lærer. Kontroller før spillet om kortene faktisk kan skilles.

##### Før dere åpner kodevinduet

Bruk $-\Delta u=f$ med avstand $h=1$ og fast rand. Hvert indre punkt gir $4u-V-H-O-N=h^2 f$, med venstre, høyre, øvre og nedre nabo. Kilden gir 80 i ett punkt og 0 ellers. I et mindre nett med bare ett indre punkt og randverdi 20, hva skjer ved en kilde på 40? Verifiser også $u=x+y$ for Laplace og $u=2-x^2-y^2$ for $f=4$ ved derivasjon med tilhørende randverdier.

#### Fra modell til Python {#plate-code}

##### Ett regnestykke om gangen

Fullfør `sentrum(v, h, o, n, last)`. De fire første tallene er naboene. last er h² ganger kildestyrken. Returner den ukjente punktverdien. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-plate-first
#| caption: Hvor bør vi åpne inspeksjonsluken?
#| task: "Fullfør sentrum(v, h, o, n, last). De fire første tallene er naboene. last er h² ganger kildestyrken. Returner den ukjente punktverdien."
def sentrum(v, h, o, n, last):
    pass

## TESTS ##
check(sentrum(20, 20, 20, 20, 40), 30)
check(sentrum(1, 2, 3, 4, 0), 2.5)
check(sentrum(0, 0, 0, 4, -4), 0)
```

##### Gitte prøvedata

To indre punkter deler én kant og har tre kjente naboer hver. Forutsi hvilken verdi som blir høyest. Bytt plass på kilden og kontroller symmetrien.

```{.pyodide-python}
#| label: ev3-plate-investigate
#| task: "Bygg en modell av en plate med Laplaces og Poissons ligning. Velg ett målepunkt som kan skille to mulige kilder."
import numpy as np
A = np.array([[4., -1.], [-1., 4.]])
b = np.array([60.+80, 60.])
u = np.linalg.solve(A, b)
print(u, A @ u - b)
```

##### Nå eier dere beregningen

**Starthjelp.** Bruk nabolisten fra ukesoppgaven som hjelp til å fylle ut matrisen. Se [ukesoppgaven i PDE 3.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-03-plate.html#weekly-problem).

Nummerer de ni indre punktene radvis med k = 3*(rad-1)+kolonne-1. Start med np.zeros((9,9)) og np.zeros(9). Skriv en løkke som bygger én ligning per punkt. Legg hver kjent nabo til høyresiden, også der to kanter møtes. Sjekk en konstant løsning uten kilde. Bruk sentrum på de fire naboene til ett beregnet punkt som en uavhengig kontroll. Løs deretter begge kildetilfellene. Skriv en funksjon som rangerer lukene etter forskjellen mellom prognosene. Gjenta rangeringen etter avrunding til kort.

#### Blindtest og egen påstand {#plate-research}

##### Din påstand

Velg luken før dere får kortet. For hver kilde, angi hvilke avlesninger som er forenlige med feilen fra kalibreringen. Dere må kunne svare «uavklart». Gjenta med den andre gruppens valg av luke på et nytt skjult tilfelle. Sammenlign med å lese i sentrum. Hva skyldes matematikken, og hva skyldes kortene?

##### Minstekrav til en etterprøvbar beslutning

Lever to avlesningsprognoser for valgt luke og to for midten. Vis om gruppen kunne skille kildene etter avrunding og sensorstøy.

**Individuell muntlig prøve.** Hvorfor kan samme rand gi to ulike løsninger her? Hvilken rolle spiller kildens plassering? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvis kildestyrken også er ukjent mellom 10 og 80, kan to luker sikre et entydig svar?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
