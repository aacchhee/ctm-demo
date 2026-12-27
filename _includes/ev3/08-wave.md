### P4 · Hvor skal vibrasjonsvakten stå? {#wave}

En kabel svinger. En vakt i midten melder null. Er kabelen i ro? Teamet har råd til én sensor og én reserveplass. Lag en test der en fornuftig plassering svikter, og velg hvilke to posisjoner montøren bør merke.

::: {.panel-tabset}

#### Oppdrag og målinger {#wave-lab}

##### Verksted i Brick Studio

Strekk en lett snor uten stor spenning foran et rutenett på 80 × 40 cm. Fest endene på samme høyde og lag en statisk utbøyning med en løs papirklips. Bruk en lett viser på motor B uten pådrag som manuell avleser mot en linjal. Kalibrer tuppen ved kjente høyder på hver side av null. Flytt stativet langs ni merker med 10 cm mellomrom, still tuppen ved snora uten å berøre den og registrer motorvinkelen ved hvert merke. Kontroller med linjal. Hvis akselen går tungt, bruk linjal for høydene og EV3 som valgpanel. Venstre og høyre knapp flytter en måleposisjon, midtknappen lagrer valget før testen.

Bruk de ni høydene til å lage en stykkevis lineær startform i Python. Snora gir startgeometrien. Utslag etter slipp beregnes med modellen. Dere trenger ingen rask sensor eller faktisk svingende streng.

##### Før dere åpner kodevinduet

Bruk $u_{tt}=c^2u_{xx}$, $L=0.8$ m, $c=0.4$ m/s, faste ender. Vis at $\sin(k\pi x/L)\cos(k\pi ct/L)$ oppfyller ligningen med null starthastighet for heltall $k$. Tegn de tre første formene. Hvor står måleren hvis den aldri ser den andre? Regn ut første verdi når naboene er null, midten er 1 cm, starthastigheten er null og r=1.

#### Fra modell til Python {#wave-code}

##### Ett regnestykke om gangen

Fullfør `start(v, m, h, r, dt, fart)` for det første tidssteget. Bruk `m + dt*fart + r*r*(v-2*m+h)/2`. r er `c*dt/dx`, og fart er starthastigheten i dette punktet. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-wave-first
#| caption: Hvor skal vibrasjonsvakten stå?
#| task: "Fullfør start(v, m, h, r, dt, fart) for det første tidssteget. Bruk m + dt*fart + r*r*(v-2*m+h)/2. r er c*dt/dx, og fart er starthastigheten i dette punktet."
def start(v, m, h, r, dt, fart):
    pass

## TESTS ##
check(start(0, 1, 0, 1, 0.1, 0), 0)
check(start(0, 0, 0, 1, 0.1, 2), 0.2)
check(start(1, 1, 1, 0.5, 0.2, 0), 1)
```

##### Gitte prøvedata

Forutsi hva måleren ved merke 4 viser når k er 1 og 2. Hvorfor får dere noen ganger et svært lite tall med feil fortegn?

```{.pyodide-python}
#| label: ev3-wave-investigate
#| task: "Test bølgeligningen med startform og starthastighet. Finn en plassering som oppdager flere svingemønstre."
from math import sin, pi
for k in [1, 2, 3]:
    rad = [sin(k*pi*i/8) for i in range(9)]
    print(k, round(rad[4], 5))
```

##### Nå eier dere beregningen

**Starthjelp.** Bruk de tre tidsradene fra ukesoppgaven som utgangspunkt. Sjekk at det første steget bruker starthastigheten. Se [ukesoppgaven i PDE 6.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-06-string.html#weekly-problem).

Skriv første rad fra startformen og starthastigheten. Deretter er ny verdi $2m-f+r^2(v-2m+h)$ der $f$ er punktets forrige utslag. Bruk tre separate rader, null i endene og $r=c\Delta t/\Delta x\le1$. Test $r=1$ og 0,5. Sammenlign første form med eksakt løsning ved 1,5 s. Følg bevegelsen i 4 s.

For hvert merke finner dere største absolutte utslag i løpet av forsøket. Del på største absolutte utslag på hele strengen gjennom samme tidsrom. Velg stedet med størst minsteandel over de tre formene. Velg også to steder der det holder at minst ett ser bevegelsen. Med én måler krever det to identiske simulerte slipp, med ny måleplass i andre forsøk. Hva kan dere love for ett enkelt slipp? Begrunn når brøken er udefinert.

#### Blindtest og egen påstand {#wave-research}

##### Din påstand

Lås plasseringen før dere kjører den målte startformen med null starthastighet. Prøv så en rett streng med bare starthastighet på 1 cm/s i ett indre punkt. La også en annen gruppe velge én ukjent svingeform blant k = 4, 5, 6 og 7, med topphøyde 1 cm og null starthastighet. Undersøk deretter alle fire. Bruk eksakt null i endene. Varsle hvis en måler ser minst 40 prosent av største utslag. For tilfellet med rett streng og starthastighet skal dere rapportere første varslingstid for både opprinnelige og reviderte måleplasser, eventuelt at varselet uteblir. Vis til tidsserien. Finn en blind kombinasjon for minst én plassering. Får dere en bedre garanti hvis dere endrer det første paret med målere? Begrunn om reserveplassen er verdt prisen.

##### Minstekrav til en etterprøvbar beslutning

Vis valgt plassering før og etter en ny svingeform. Gi et konkret tilfelle der en måler viser null under bevegelse og vis hva en reserve ville sett.

**Individuell muntlig prøve.** Hva kan ha skjedd når alle punkter er null ved ett tidspunkt? Hvilken informasjon i programmet skiller bevegelse fra ro? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Kan to målere på et fast rutenett være blinde for samme svingeform? Skill mellom et fysisk knutepunkt og for grov prøvetaking.

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
