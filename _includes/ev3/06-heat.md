::::: {.details .ev3-job #heat title="[P2]{.nr} [Når kan porten åpne?]{.case} [Bygg et trafikklys · varmeligningen]{.gear}"}

Porten skal lyse grønt straks hele delen er under 30 °C. Hva kan gå galt hvis vi bare sjekker midten?

:::: {.panel-tabset}

### 1. Bygg og prøv {#heat-lab}

#### Start med EV3

Bygg en port med statuslyset på EV3, trykksensor på 1 og fargesensor på 3. Bygg en føring til en papirstripe.

![](../assets/ev3/rigg/heat.svg){alt="Ni felt på en stripe. Ett mørkt felt viser hvor delen ble varmet. En trykksensor bekrefter lesingen." fig-align="center"}

1. Lag rødt lys ved start i Brick Studio. Trykk og slipp bryteren. Får dere grønt lys?
2. Skyv lyst og mørkt papir under 3. Finn et tall som skiller dem. Ingen deler skal varmes opp.

#### Les hvor den varme flekken ligger

- Merk ni felt med 3 cm mellom sentrene. Ett av de sju indre feltene er mørkt. Endene er lyse.
- Les alle ni i ro. Bekreft hvert felt med trykk og slipp. Lagre nummeret til det mørke feltet, talt fra 0.
- Prøv en mørk ende, ingen og to mørke felt. Alle tre feil skal holde porten rød.

**Klar for Python?** Les en gyldig stripe. I modellen betyr mørkt 100 °C og lyst 20 °C. Hvilket felt er varmest?

[Gå videre til Python](#heat-code)

### 2. Python {#heat-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Ett sekund for hånd

La $u=T-20$. Endene holdes på null. Papirets 3 cm svarer til $h=1$ cm på en 8 cm lang list.

$$u_t=\kappa u_{xx}, \qquad r=\kappa\Delta t/h^2$$

Bruk $\kappa=0{,}25$ cm²/s og $\Delta t=1$ s. Regn ett steg på `[0,0,80,0,0]`. Alle punkter skal lese fra den gamle raden. Returner `m + r*(v-2*m+h)` der `h` i koden er høyre nabo.

```{.py-exercise}
#| label: ev3-heat-first
#| caption: Når kan roboten frigjøre delen?
#| task: "Fullfør steg(v, m, h, r) for én temperatur. v, m og h er venstre, midtre og høyre temperatur, r er diffusjonstallet. Bruk m+r*(v-2*m+h)."
def steg(v, m, h, r):
    pass

## TESTS ##
check(steg(0, 80, 0, 0.25), 40)
check(steg(20, 20, 20, 0.4), 20)
check(steg(0, 0, 80, 0.25), 20)
```

#### Flytt flekken

Ville en måler i midten gitt grønt allerede ved start?

```{.pyodide-python}
#| label: ev3-heat-investigate
#| task: "Utled et eksplisitt varmesteg. Bygg en tidsstyrt port og avgjør hvor tidlig hele delen kan frigis."
u = [0, 0, 80, 0, 0, 0, 0, 0, 0]
print("Midten", 20+u[4], "varmest", 20+max(u))
```

#### Sju ventetider i VS Code

1. Skriv `neste_rad(u,r)` med en kopi og en løkke over indre punkter.
2. Sjekk ved 0, 5, 10, …, 120 s. Returner første tidspunkt da **alle** verdiene er under 10, eller meld at tiden ikke holder. Gjenta for hver startposisjon.
3. Sammenlign med å sjekke bare midten. Hva skjer med vektene ved $r=0{,}6$?

**Matematisk kontroll.** Verifiser løsningen nedenfor ved derivasjon. Bruk dens startprofil. Sammenlign største feil ved 20 s for $(h,\Delta t)=(1,1)$ og $(0{,}5,0{,}25)$.

$$u=e^{-\kappa(\pi/8)^2t}\sin(\pi x/8)$$

**Starthjelp.** Bruk [ukesoppgaven i PDE 4.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-04-rod.html#weekly-problem) som utgangspunkt.

[Gå videre til ny prøve](#heat-research)

### 3. Ny prøve {#heat-research}

#### Nå styrer målingen lyset

1. Velg én felles ventetid eller en tabell med sju tider. Hvor mye kan dere spare? Hva koster en feillesing til nabofeltet?
2. Legg regelen i Brick Studio. Når stripen er godkjent etter ni avlesninger, starter et eget trykk klokka. Logg start og skifte til grønt.
3. La en venn velge en ukjent stripe. Sammenlign loggen med valgt tid og en stoppeklokke. Prøv også en ugyldig stripe.

**Vis** en flekk som lurer midtmåleren, og en feil som holder lyset rødt. Skill feil i klokka fra feil i modellen.

**Til muntlig.** Hvorfor kan ikke maksimum øke når vektene er ikke-negative og endene holdes kalde?

#### Åpent problem

Hvor vil dere plassere en ekstra måler hvis dere bare får sjekke to punkter?

::::

[Lenke til oppdraget](#heat) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
