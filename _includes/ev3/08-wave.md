::::: {.details .ev3-job #wave title="[P4]{.nr} [Hvor skal vibrasjonsvakten stå?]{.case} [Mål formen på en snor · bølgeligningen]{.gear}"}

En måler i midten viser null. Kan kabelen likevel svinge? Finn én god plass og vurder om det lønner seg å ha en reserve.

:::: {.panel-tabset}

### 1. Bygg og prøv {#wave-lab}

#### Start med EV3

Fest en lett viser på motor B uten pådrag. Sett en linjal ved spissen. Fest en lett snor med endene like høyt, 80 cm fra hverandre.

![](../assets/ev3/rigg/wave.svg){alt="En snor med ni målemerker og en liten papirklips. Ved siden av står en viser med gradteller på B." fig-align="center"}

1. Vis **grader dreid** i Brick Studio. Flytt viseren for hånd 1 cm opp og ned. Kan dere finne tilbake til null?
2. Lag en liten bøy med en løs papirklips. Hold viseren ved snora uten å dytte på den. Bruk liten spenning.

#### Mål en form i ro

- Kalibrer viseren mot kjente høyder på begge sider av null. Flytt stativet langs ni merker med 10 cm mellom. Logg vinkel og høyde. Sjekk med linjal.
- Går akselen tungt? Mål med linjal. Bruk venstre og høyre knapp på EV3 til å velge måleplass og midtknappen til å lagre valget.

**Klar for Python?** Tegn de ni høydene med rette streker mellom. Dette er startformen. Bevegelsen etter slipp skal dere simulere.

[Gå videre til Python](#wave-code)

### 2. Python {#wave-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvor er strengen stille?

Bruk faste ender, $L=0{,}8$ m og $c=0{,}4$ m/s. Verifiser ved derivasjon at formen under løser $u_{tt}=c^2u_{xx}$ og har startfart null.

$$u=\sin(k\pi x/L)\cos(k\pi ct/L)$$

Sett `r = c*dt/dx`. Første steg er `m + dt*fart + r*r*(v-2*m+h)/2`. Regn for hånd med midten 1 cm, naboer og startfart null og `r=1`.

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

#### Tegn formene for k = 1, 2 og 3

Gjett hva merke 4 ser. Hvorfor kan et nesten-null få feil fortegn?

```{.pyodide-python}
#| label: ev3-wave-investigate
#| task: "Test bølgeligningen med startform og starthastighet. Finn en plassering som oppdager flere svingemønstre."
from math import sin, pi
for k in [1, 2, 3]:
    rad = [sin(k*pi*i/8) for i in range(9)]
    print(k, round(rad[4], 5))
```

#### Sammenlign måleplasser i VS Code

1. Bruk tre separate tidsrader. Neste verdi er $2m-f+r^2(v-2m+h)$ der $f$ er forrige utslag i punktet. Hold endene på null.
2. Kjør 4 s med $r=1$ og $0{,}5$. Sammenlign første form med eksakt løsning ved 1,5 s.
3. Del største absolutte utslag ved hvert merke på det største på hele snora i samme tidsrom. Når er brøken udefinert?
4. Velg merket med høyest minsteandel over de tre formene. Velg deretter et par der beste merke teller for hver form.

**Starthjelp.** Bruk [ukesoppgaven i PDE 6.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-06-string.html#weekly-problem) som utgangspunkt.

[Gå videre til ny prøve](#wave-research)

### 3. Ny prøve {#wave-research}

#### Kan en venn lure vakten?

1. Merk av valget på riggen. Kjør den målte startformen med null startfart. Varsel krever minst 40 % av største utslag i forsøket.
2. La en venn velge én skjult form blant $k=4,5,6,7$ med amplitude 1 cm og null startfart. Prøv så alle fire. Finn en blind plass og velg på nytt.
3. Start med rett snor og 1 cm/s i ett indre punkt. Rapporter første varslingstid for gammelt og nytt valg, eller at varsel uteblir.

**Vis** en tidsserie der reserven hjelper eller svikter. Én flyttbar måler krever to identiske slipp for å teste et par. Hva lover dere ved ett slipp?

**Til muntlig.** Kan alle punkter vise null samtidig under bevegelse? Hva i koden skiller det fra ro?

#### Åpent problem

Kan to målere overse samme form? Skill et knutepunkt fra for grov prøvetaking.

::::

[Lenke til oppdraget](#wave) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
