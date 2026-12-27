### F1 · Spinner hjulene, eller kommer ekkoet for sent? {#slip}

Robotens hjulteller sier at pakken er framme. Veggsensoren sier at det mangler to centimeter. Verkstedet vil bytte dekk. Før dere bestiller noe, må dere velge en prøve som kan skille hjulspinn fra treg avstandsmåling. Et forsvarlig svar kan være at dataene ennå ikke skiller årsakene.

::: {.panel-tabset}

#### Oppdrag og målinger {#slip-lab}

##### Verksted i Brick Studio

Bruk en rett bane på 1 × 2 m. Drivhjul på B og C, direkte drift, ultralyd på 4 vendt bakover mot en bred vegg. Start minst 30 cm fra veggen. Kjør bort fra den. Mål rulleomkretsen $C$ i mm over flere rolige omdreininger under last. Kontroller ekko mot målebånd og tegn opp et fast startmerke.

Test med hjulene løftet, så med lavt motorpådrag og fri utløpsplass. Sett en egen tidsstopp etter 0,7 s. Registrer tid, pådrag, vinkel på B og C og avstand i mm før, under og etter start. Marker start i loggen. Hold dere til direkte pådrag. Prøv 40, 55, 70, 85 og 100 prosent bare hvis det er plass til full stopp. Velg ellers fem lavere, like fordelte nivåer. Bland rekkefølgen og gjør tre serier. Bruk to serier til å danne et gjennomsnitt. Hold den tredje tilbake for å sjekke om mønsteret gjentar seg. Bruk tidspunkter med gyldig ekko. En måling hver 50 ms er et mål. Bruk alltid tidene fra filen. La bare én ultralydsensor sende i nærheten om gangen. Avvis manglende ekko og usannsynlige sprang etter kontroll med målebånd. Bruk minste og største gyldige avstand fra kalibreringen, ikke bare kontroll av filformatet.

##### Før dere åpner kodevinduet

Gjør fortegnet positivt framover. Med motorenes vinkelendringer $b,c$ i grader blir hjulveien $C(b+c)/720$. Veggavstanden øker med $d$ mm. Definer avviket $E(p,t)=C(b+c)/720-d$. Hva kan gi positivt avvik? Regn med $C=176$, $b=c=180$ og $d=81$. Tegn forventet graf helt til etter stopp for begge forklaringer.

#### Fra modell til Python {#slip-code}

##### Ett regnestykke om gangen

Fullfør `avvik(C, b, c, d)`. Returner hjulvei minus endring i veggavstand i mm. C er mm per omdreining, b og c er grader. Bruk gjennomsnittet av hjulene. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-slip-first
#| caption: Spinner hjulene, eller kommer ekkoet for sent?
#| task: "Fullfør avvik(C, b, c, d). Returner hjulvei minus endring i veggavstand i mm. C er mm per omdreining, b og c er grader. Bruk gjennomsnittet av hjulene."
def avvik(C, b, c, d):
    pass

## TESTS ##
check(avvik(176, 180, 180, 81), 7)
check(avvik(180, 360, 180, 140), -5)
check(avvik(160, 0, 0, 0), 0)
```

##### Gitte prøvedata

Her er tre konstruerte turer. Hver rad svarer til ett pådrag. Hver kolonne svarer til ett tidspunkt. Hvor ser du raskest vekst? Prøv å bytte rad. Deretter skal du lese én kolonne.

```{.pyodide-python}
#| label: ev3-slip-investigate
#| task: "Beregn avvik som funksjon av tid og pådrag. Bruk snitt og partiellderiverte til å velge en kontrollmåling."
tid = [0.2, 0.4, 0.6]
paadrag = [55, 70, 85]
E = [[2, 3, 3], [4, 7, 8], [8, 13, 16]]
rad = 1
for j in range(3):
    print(tid[j], E[rad][j])
```

##### Nå eier dere beregningen

I VS Code kan dere bruke dette ferdige utdraget til å lese én tur med gyldige målinger. Det forutsetter direkte drift, positive vinkler framover og en startrad med opprinnelige posisjoner når pådraget slås på. Utenfor måleintervallet gir np.interp endeverdier. Forkast turer som ikke dekker tidspunktene før bremsing.

```python
import numpy as np
a = np.genfromtxt("p70_01.csv", delimiter=",", names=True)
i = np.flatnonzero(a["power_pct"] > 0)[0]
t = (a["elapsed_ms"] - a["elapsed_ms"][i]) / 1000
b = a["left_deg"] - a["left_deg"][i]
c = a["right_deg"] - a["right_deg"][i]
d = a["range_mm"] - a["range_mm"][i]
print(np.interp(0.4, t, b))
```

Skriv en funksjon som regner ut en hel rad med avvik og en som anslår en stigning fra to punkter. Bruk nærmeste gyldige målinger rundt hvert tidspunkt og interpoler med en rett linje. Gjenta med egne data. Tegn avvik mot tid ved ett pådrag og mot pådrag ved ett tidspunkt. Tegn deretter nivåkurven for en selvvalgt grense på rutepapir eller med `plt.contour(paadrag, tid, np.array(E).T)`.

Anslå $E_p$ og $E_t$ i midten med sentraldifferanser. Oppgi mm per prosentpoeng og mm/s. Forutsi avviket i et punkt mellom fire målinger med tangentplanet. Sammenlign med en ny tur ved et hittil ubrukt pådrag. Ved fem lavere nivåer bruker dere midtnivået og dets to naboer i stedet for 70, 55 og 85. Hvorfor endres gradientens tall når vi bytter fra sekunder til ms?

#### Blindtest og egen påstand {#slip-research}

##### Din påstand

En tidsforsinkelse kan gi et avvik omtrent lik fart ganger forsinkelse. En mulig kontroll er å føre en bred plate over en linjal ved to hastigheter. La et trykk på en bryter markere en kjent posisjon i loggen. Sammenlign tidspunktet for trykket med tidspunktet da ekkoet passerer den kalibrerte avstanden. Oppgi usikkerhet fra tidssteg og bryter. Velg en observasjon som bør endre seg forskjellig ved treg sensor og ved spinn. Et forslag er å sammenligne rett før bremsing og etter at alt har vært i ro en stund. Bruk målebånd som uavhengig kontroll av sluttposisjonen. Bremsing kan også gi glidning. Avgjør om dere vil bytte dekk, endre målemetoden eller måle mer. Vis spredning mellom turer.

##### Minstekrav til en etterprøvbar beslutning

Forutsi avviket ved ett nytt pådrag og tidspunkt. Sammenlign i mm med målingen og støtt eller avvis én forklaring med et uavhengig forsøk.

**Individuell muntlig prøve.** Kan avviket være stort selv om tidsderiverten er null? Hvilken observasjon ville svekket forklaringen din? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Kan en mykere start gi mindre varig avvik ved samme kjørte lengde? Hvordan vil dere skille effekten av start fra effekten av bremsing?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
