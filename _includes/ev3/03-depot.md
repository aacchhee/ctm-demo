::::: {.details .ev3-job #depot title="[F3]{.nr} [Hvor skal laderen stå?]{.case} [Bygg en ordreteller · optimering med rand]{.gear}"}

Montøren får bore ett hull. Drift vil spare på de mange korte turene. Nattvakta vil slippe den lengste turen. Velg en ladeplass.

:::: {.panel-tabset}

### 1. Bygg og prøv {#depot-lab}

#### Start med EV3

Bygg en holder til fargesensor 3. Lag en åpning der dere kan skyve inn ett rødt, blått eller gult kort.

![](../assets/ev3/rigg/depot.svg){alt="Tre kort passerer en leser. Tre stasjoner omgir en skravert monteringsplate på et kart." fig-align="center"}

1. Vis fargen på EV3 i Brick Studio. Skyv inn rødt. Hva vises når dere tar det bort?
2. Tell ett kort om gangen. Hold et kort stille i fem sekunder. Ble det én ordre? Vent på tom åpning før neste.

#### Lag et minilager

- Teip opp et kart på 1,2 × 1,2 m. Merk rødt ved $(0,0)$, blått ved $(100,0)$ og gult ved $(0,100)$ i cm.
- Marker området der dere får bore, $20\le x\le60$ og $20\le y\le70$.
- Be en venn lage to bunker med 20 kort. Minst ett rødt må være med i første bunke. Spar den andre.

**Klar for Python?** Les første bunke. Tell for hånd også. Har dere tre tall som summerer til 20?

[Gå videre til Python](#depot-code)

### 2. Python {#depot-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hva koster én tur?

En rød og en blå ordre ligger på samme linje. Hvorfor er midten best når hver tur koster avstanden i andre potens?

Returner kvadrert avstand fra `(x,y)` til `(a,b)` i cm².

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

#### Prøv et skift

Bytt to blå ordre til gule. Hvor tror dere laderen bør flyttes?

```{.pyodide-python}
#| label: ev3-depot-investigate
#| task: "Velg ladeplass med en vektet kostnadsflate. Klassifiser et kritisk punkt og kontroller hele randen."
stasjoner = [(0, 0), (100, 0), (0, 100)]
antall = [3, 15, 2]
for i in range(3):
    print(stasjoner[i], antall[i])
```

#### Egne ordre i VS Code

La $n_i$ være antall ordre ved stasjon $i$. Bedriften gir lange turer ekstra vekt.

$$F(x,y)=\sum_i n_i[(x-x_i)^2+(y-y_i)^2]$$

1. Skriv en funksjon for $F$. Søk over alle hele cm på platen med to løkker. Lagre laveste verdi og punktet som ga den.
2. Finn det frie kritiske punktet fra gradienten. Klassifiser det med andrederiverttesten. Undersøk også alle fire kanter og endepunktene. Stemmer minimum med søket? Tegn et snitt.
3. Finn så punktet som gir kortest mulig **lengste tur** på samme rutenett. Ta med alle tre stasjoner, også de uten ordre.

[Gå videre til ny prøve](#depot-research)

### 3. Ny prøve {#depot-research}

#### Bor ett hull

1. Legg en brikke ved hver kandidat. Kontroller lengste tur med snor. Hvor mange poeng vil dere ofre for å korte den ned?
2. Velg plass. Les bunke to med EV3. Regn ut kostnad og lengste tur for begge kandidater.
3. Finn det beste punktet for den nye bunken. Hva kostet det å velge på forhånd? Endre én feillest ordre og test igjen.

**Vis** to plasseringer på kartet, prisforskjellen og valget dere vil forsvare.

**Til muntlig.** Når kan dere flytte det frie minimumet til nærmeste punkt på platen? Hvorfor?

#### Åpent problem

Hvor mange feilleste kort tåler beslutningen før dere vil flytte laderen?

::::

[Lenke til oppdraget](#depot) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
