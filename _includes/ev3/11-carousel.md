### D3 · Hvilke pakker blir aldri hentet? {#carousel}

En karusell har tolv skuffer. Den gamle styringen hopper fire plasser hver gang. Verkstedet tilbyr ett ekstra hopp på enten fem eller seks plasser. Velg den billigste oppgraderingen som lar dere nå alle skuffer og lever en test som avslører ett mistet trinn.

::: {.panel-tabset}

#### Oppdrag og målinger {#carousel-lab}

##### Verksted i Brick Studio

Legg en tolvdelt papirskive rundt en stor motor på B og fest en lett peker direkte på akselen. Dere trenger ikke flytte lasten. Nullstill én gang ved skuff 0. Bruk korte bevegelser med lav fart og les av grader. Velg nærmeste merke etter hver stans, og logg både planlagt nummer og faktisk vinkel. Marker plassene fysisk slik at en løs peker kan oppdages. Kontroller én runde med 30° per plass uten å finjustere enkelthopp. Er en avlesning halvveis, merk den som usikker. Hold fingre unna pekeren. Bordplass 50 × 50 cm.

##### Før dere åpner kodevinduet

Et hopp $k$ fra $i$ på en skive med $n$ plasser ender i $(i+k)\bmod n$. List opp alle plasser dere treffer fra null med hopp på fire. Hva er forskjellen mellom å veksle fast mellom to hopp og å velge hopp fritt?

#### Fra modell til Python {#carousel-code}

##### Ett regnestykke om gangen

Fullfør `neste(i, k, n)` for et positivt antall plasser n. Returner neste plass med `%` slik at svaret er mellom 0 og n-1, også for negative k. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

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

##### Gitte prøvedata

Hopp på fem koster to driftsenheter. Fire og seks koster én. Du kan velge fritt blant de to installerte hoppene. Finn en vei fra 0 til 1 før du kjører.

```{.pyodide-python}
#| label: ev3-carousel-investigate
#| task: "Bruk modulær aritmetikk, Euklids algoritme og et bevis til å velge trinn i en karusell."
plass = 0
for hopp in [4, 5, 4]:
    plass = (plass + hopp) % 12
    print(plass)
```

##### Nå eier dere beregningen

Skriv Euklids algoritme med en løkke som erstatter $(a,b)$ med $(b,a\bmod b)$ til $b=0$. Lag deretter en funksjon som lister alle plasser ett fast hopp når før det gjentar seg. Sammenlign med $n/\gcd(n,k)$ for $n=8,\ldots,24$. Bevis formelen ved å dele $mk$ og $n$ på største felles divisor i kravet om retur til null.

For to hopp, start med en mengde som bare inneholder 0. Legg begge mulige etterfølgere til fra alle kjente plasser. Fortsett til mengden slutter å vokse. Vis hvorfor bare ett tilbud virker. Sammenlign fri styring med en billig timer som veksler fast mellom fire og fem, med fire først. Hva utgjør en gjentatt tilstand når neste hopplengde avhenger av turens nummer? Skriv en konkret kjøreplan som besøker alle de tolv skuffene. Lag deretter en annen gyldig plan for samme styring. Sammenlign samlet driftskostnad og største pekerfeil for planene. Må dere velge ulikt hvis presisjon betyr mer enn kostnad? Optimalitet er valgfritt.

#### Blindtest og egen påstand {#carousel-research}

##### Din påstand

La en annen student utelate nøyaktig én plass i ett av hoppene i styringen. Behold den opprinnelige bestillingslisten. La Python finne første avvik mellom bestillingen og loggen. Bruk korteste avstand rundt skiven, slik at 11 og 0 ligger én plass fra hverandre. Finn avviket fra motorloggen og sammenlign med skivemerkene. Kan dere påvise en peker som glir mens selve motoren går riktig?

##### Minstekrav til en etterprøvbar beslutning

Vis hvilke skuffer hver styring faktisk når. Lever et argument for alle n og finn første feil i en ukjent logg, også ved passering av null.

**Individuell muntlig prøve.** Hvorfor gir en test for 17 skivestørrelser ingen garanti for alle størrelser? Hvor bruker du at to tall er innbyrdes primiske? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hva er billigste lukkede runde som besøker alle skuffene med valgfri rekkefølge og kostnadene over? Gi en nedre grense.

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
