::::: {.details .ev3-job #carousel title="[D3]{.nr} [Hvilke skuffer blir glemt?]{.case} [Bygg en karusell · modulær aritmetikk]{.gear}"}

Karusellen hopper fire plasser av gangen. Dere får kjøpe ett hopp til, på fem eller seks plasser. Kan dere nå alle tolv skuffer?

:::: {.panel-tabset}

### 1. Bygg og prøv {#carousel-lab}

#### Start med EV3

Tegn en papirskive med tolv like felt på et bord. Nummerer fra 0 til 11. Fest en lett peker rett på motor B.

![](../assets/ev3/rigg/carousel.svg){alt="Tolv merker rundt en skive med en lett peker på akselen til B. En plass er 30 grader." fig-align="center"}

1. La motoren være av. Nullstill ved 0 i Brick Studio. Vis **grader dreid** på B.
2. Flytt pekeren for hånd én plass. Ser dere omtrent 30°? Hvilken vei teller den opp?

#### Første tur

- Sett pekeren på 0 og nullstill én gang. Hold fingrene unna. Kjør én rolig runde i korte trinn. Sjekk merkene uten å finjustere hvert hopp.
- Prøv så hopp på fire plasser. Logg bestilling, motorvinkel og merket pekeren faktisk treffer. Marker halve treff som usikre.

**Klar for Python?** Les opp skuffene dere besøkte fram til første gjentakelse. Stemmer loggen med pekeren?

[Gå videre til Python](#carousel-code)

### 2. Python {#carousel-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvor havner pekeren?

Et hopp på $k$ fra plass $i$ ender i $(i+k)\bmod n$. Prøv fra 11 med et hopp fram og fra 0 med et hopp bakover. Bruk `%` i funksjonen.

```{.py-exercise}
#| label: ev3-carousel-first
#| caption: Hvilke pakker blir aldri hentet?
#| task: "Fullfør neste(i, k, n) for et positivt antall plasser n. Returner neste plass med `%` slik at svaret er mellom 0 og n-1, også for negative k."
def neste(i, k, n):
    pass

## TESTS ##
check(neste(10, 5, 12), 3)
check(neste(1, -4, 12), 9)
check(neste(0, 12, 12), 0)
```

#### Finn en vei fra 0 til 1

Hopp på fire og seks koster ett poeng. Fem koster to. Gjett hvor eksemplet ender før dere kjører.

```{.pyodide-python}
#| label: ev3-carousel-investigate
#| task: "Bruk modulær aritmetikk, Euklids algoritme og et bevis til å velge trinn i en karusell."
plass = 0
for hopp in [4, 5, 4]:
    plass = (plass + hopp) % 12
    print(plass)
```

#### Sammenlign styringer i VS Code

1. Skriv Euklids algoritme. Erstatt $(a,b)$ med $(b,a\bmod b)$ til $b=0$.
2. Tell hvor mange plasser ett fast hopp besøker før gjentakelse for $n=8,\ldots,24$. Sammenlign med $n/\gcd(n,k)$. Bevis formelen fra kravet $n\mid mk$ for retur etter $m$ hopp.
3. Start med mengden `{0}`. Legg til alle etterfølgere med de to tillatte hoppene til mengden slutter å vokse. Sammenlign tilbudene.
4. Prøv en billig styring som veksler fast, først fire, så fem. Når har både plass og neste hopp gjentatt seg?

[Gå videre til ny prøve](#carousel-research)

### 3. Ny prøve {#carousel-research}

#### Klarer dere å finne feilen?

1. Velg oppgradering og lag to kjøreplaner som besøker alle skuffer. Kjør begge. Sammenlign poeng og største pekerfeil.
2. En venn forkorter ett hopp med én plass. Behold opprinnelig bestilling. Finn første avvik i motorloggen med Python. Husk at 11 og 0 er naboer.
3. Kontroller mot skivemerkene. Hva ville dere sett hvis bare pekeren gled?

**Vis** hvilke skuffer hvert tilbud når, beviset for vilkårlig $n$ og første feil ved passering av null.

**Til muntlig.** Hvorfor er 17 skivestørrelser utilstrekkelig som bevis? Hvor bruker du at to tall er innbyrdes primiske?

#### Åpent problem

Hva er billigste runde som besøker alle skuffer og ender ved start? Finn en nedre grense.

::::

[Lenke til oppdraget](#carousel) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
