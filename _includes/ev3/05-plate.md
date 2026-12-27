::::: {.details .ev3-job #plate title="[P1]{.nr} [Hvilken luke skal vi åpne?]{.case} [Bygg en kortleser · Laplace og Poisson]{.gear}"}

En varmekilde ligger til venstre eller høyre under en plate. Dere får én avlesning. Velg luken som best kan avsløre kilden.

:::: {.panel-tabset}

### 1. Bygg og prøv {#plate-lab}

#### Start med EV3

Bygg et lesestativ med fargesensor på 3. Lag en kant som stopper kortet på samme sted hver gang.

![](../assets/ev3/rigg/plate.svg){alt="En kortleser og en plate med fem ganger fem punkter. To mulige kilder er markert i midtraden." fig-align="center"}

1. Vis **reflektert lys** i Brick Studio. Skyv inn et svart kort. Prøv så hvitt.
2. Trekk kortet ut og sett det inn på nytt. Hvor likt blir tallet?

#### Lag en plate av papir

- Tegn 5 × 5 punkter på A3. Nummerer rader og kolonner fra 0. Kanten har verdi 20.
- Bruk fem gråkort for verdiene 20, 30, 40, 50 og 60. EV3 leser lys. Python beregner temperatur.
- Les hvert kort fem ganger. Finn middelverdi og største avvik for hvert kort. Bytt kort ved overlapp. Avstanden mellom gråtonene kan variere.

**Klar for Python?** Legg kortene i tilfeldig rekkefølge. Kan en venn finne verdien fra måletabellen?

[Gå videre til Python](#plate-code)

### 2. Python {#plate-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Ett punkt for hånd

Med $-\Delta u=f$ og $h=1$ gir hvert indre punkt én ligning. $V,H,O,N$ er venstre, høyre, øvre og nedre nabo.

$$4u-V-H-O-N=h^2 f$$

Regn med fire naboer på 20 og en kilde på 40. Returner punktverdien når `last` er $h^2f$.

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

#### To punkter i Python

To punkter deler én kant og har tre kjente naboer hver. Hvilket blir varmest? Bytt plass på kilden.

```{.pyodide-python}
#| label: ev3-plate-investigate
#| task: "Bygg en modell av en plate med Laplaces og Poissons ligning. Velg ett målepunkt som kan skille to mulige kilder."
import numpy as np
A = np.array([[4., -1.], [-1., 4.]])
b = np.array([60.+80, 60.])
u = np.linalg.solve(A, b)
print(u, A @ u - b)
```

#### Ni punkter i VS Code

1. Nummerer de ni indre punktene radvis fra 0. Bygg en 9 × 9 matrise og en høyreside med én løkke. Legg hver kjent nabo til høyresiden. Sjekk et konstant felt uten kilde.
2. Sett $f=80$ i punkt $(2,1)$ og null ellers. Løs systemet. Flytt kilden til $(2,3)$ og gjenta. Kontroller ett punkt med `sentrum`.
3. Ranger lukene etter forskjellen mellom feltene. Gjenta etter omregning til nærmeste kort. Rund først til seks desimaler. Ved lik avstand velger dere det høyeste kortet.

**Matematisk kontroll.** Verifiser ved derivasjon at $x+y$ løser Laplace og $2-x^2-y^2$ løser Poisson med $f=4$ og tilhørende randverdier.

**Starthjelp.** Bruk [ukesoppgaven i PDE 3.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-03-plate.html#weekly-problem) som utgangspunkt.

[Gå videre til ny prøve](#plate-research)

### 3. Ny prøve {#plate-research}

#### Én sjanse

1. Be en annen gruppe eller læreren velge kilde i skjul og beregne feltet.
2. Skriv forventet måleområde for hver kilde i midten og ved favorittluken. Bruk avvikene fra kortleseren. Velg én luke.
3. Be om kortet for luken og les det med EV3. Svar **venstre**, **høyre** eller **uavklart**. Begrunn før kilden avsløres.
4. Prøv en ny hemmelig kilde med en luke valgt av et annet lag.

**Vis** de fire prognosene og den faktiske avlesningen. Hva mistet dere ved avrunding, og hva skyldes sensoren?

**Til muntlig.** Hvorfor kan samme rand gi ulike felt i dette forsøket?

#### Åpent problem

Kan to luker gi et sikkert svar når styrken også er ukjent mellom 10 og 80?

::::

[Lenke til oppdraget](#plate) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
