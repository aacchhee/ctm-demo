### F3 · Hvor skal vi sette laderen? {#depot}

På et minilager går en vogn alltid tilbake til samme ladeplass. Fargede ordre viser hvor den må hente neste vare. Montøren kan bore ett hull innenfor en avgrenset plate. Drift vil ha lave gjennomsnittskostnader, mens nattskiftet frykter den lengste turen. Hvilket hull vil dere merke?

::: {.panel-tabset}

#### Oppdrag og målinger {#depot-lab}

##### Verksted i Brick Studio

Teip et kart på 1,2 × 1,2 m. Røde, blå og gule stasjoner ligger ved (0,0), (100,0), (0,100) i cm. Merk monteringsplaten med $20\le x\le60$ og $20\le y\le70$. Bygg en kortleser med fargesensor på 3. Bruk én registrering per kort og vent på tomt felt før neste ordre. Prøv også et kort som holdes i ro. La en annen gruppe forberede to bunker på 20 kort med minst én rød ordre i den første bunken. Bruk én til å velge plass og én til blindtest. Sammenlign med opptelling for hånd. Legg en LEGO-brikke ved hver aktuell ladeplass og mål avstandene med snor. Vogna kan være håndført.

##### Før dere åpner kodevinduet

Bedriften priser lange turer ekstra. Avtalt poengsum er $F(x,y)=\sum_i n_i[(x-x_i)^2+(y-y_i)^2]$, der $n_i$ er antall ordre ved stasjon $i$. Dette er en kostnadsregel, ikke en fysisk energilov. Prøv først én rød og én blå ordre på en rett linje. Hvorfor er midten best?

#### Fra modell til Python {#depot-code}

##### Ett regnestykke om gangen

Fullfør `kost(x, y, a, b)`. Returner kvadrert avstand fra (x,y) til (a,b) i cm². Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-depot-first
#| caption: Hvor skal vi sette laderen?
#| task: "Fullfør kost(x, y, a, b). Returner kvadrert avstand fra (x,y) til (a,b) i cm²."
def kost(x, y, a, b):
    pass

## TESTS ##
check(kost(0, 0, 3, 4), 25)
check(kost(1, 2, 1, 2), 0)
check(kost(2, 1, 5, 1), 9)
```

##### Gitte prøvedata

Hva skjer med favorittstedet hvis to blå ordre blir gule? Undersøk først dette konstruerte skiftet.

```{.pyodide-python}
#| label: ev3-depot-investigate
#| task: "Velg ladeplass med en vektet kostnadsflate. Klassifiser et kritisk punkt og kontroller hele randen."
stasjoner = [(0, 0), (100, 0), (0, 100)]
antall = [3, 15, 2]
for i in range(3):
    print(stasjoner[i], antall[i])
```

##### Nå eier dere beregningen

Skriv en funksjon som summerer kostnaden og en løkke som finner billigste hele cm på platen. Regn ut gradienten, finn det frie kritiske punktet og bruk andrederiverttesten. Finn så minimum på hver av fire kanter med endepunkter. Sjekk mot programmet. Vis nivåkurver eller et snitt gjennom valgt sted. Finn også plasseringen som minimerer største enkeltavstand på det samme cm-nettet. Ta med alle tre stasjoner i dette siste målet, selv om et skift har null besøk ved én av dem. Start med to løkker, for x in range(20,61) og for y in range(20,71). Lagre både beste verdi hittil og punktet som ga den.

#### Blindtest og egen påstand {#depot-research}

##### Din påstand

Velg én av plassene og oppgi hvor mye dere er villige til å betale for kortere verstefall. Åpne neste ordrebunke og beregn poengtapet sammenlignet med om dere hadde kjent denne bunken. Beregn også poengtapet for alternativet dere forkastet. Prøv å endre én feillest ordre. Endrer det anbefalingen?

##### Minstekrav til en etterprøvbar beslutning

Vis kostnad og lengste tur for to plasseringer på samme nye ordrebunke. Oppgi hvilket alternativ dere forkastet og hva valget kostet.

**Individuell muntlig prøve.** Når kan du flytte det frie minimumet rett til nærmeste punkt på platen? Hva i formelen gir denne egenskapen? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvor mange feilklassifiserte kort tåler avgjørelsen før dere ville flyttet ladeplassen?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
