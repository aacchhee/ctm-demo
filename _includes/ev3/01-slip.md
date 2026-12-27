::::: {.details .ev3-job #slip title="[F1]{.nr} [Skal vi bytte dekk?]{.case} [Kjør bort fra en vegg · partiellderiverte]{.gear}"}

Hjulene sier at pakken er framme. Ultralydmåleren sier at det mangler 2 cm. Spinner hjulene, eller kommer ekkoet for sent?

:::: {.panel-tabset}

### 1. Bygg og prøv {#slip-lab}

#### Start med EV3

Bygg en vogn med støttehjul og to drivhjul, ett rett på motor B og ett på C. Fest ultralydsensoren på 4 bak på vogna, vendt mot en bred vegg.

![](../assets/ev3/rigg/slip.svg){alt="Vegg bak vogna. Sensor 4 ser bakover mens hjul B og C kjører framover." fig-align="center"}

1. Sett vogna 30 cm fra veggen. La motorene være av.
2. Vis **avstand på 4 i mm** med skriveklossen i Brick Studio. Trill vogna 10 cm fram for hånd. Kjør programmet på nytt.
3. Prøv også **grader dreid** på B og C. Hvilke tall vokser? Snu fortegnet i regningen hvis et hjul teller nedover.

#### Første tur med motor

- Rydd en bane på 1 × 2 m. Sjekk hjulretningen i lufta. Start med lavt pådrag og automatisk stopp etter 0,7 s.
- Trill tre hele hjulrunder med last. Del strekningen på tre for å finne omkretsen $C$ i mm. Marker start på gulvet.
- Logg tid, pådrag, begge hjulvinklene og avstand fra før start til etter stopp. Marker motorstart. Hent én CSV-fil via Bluetooth.

::: {.details title="Sjekk målingene før dere kjører flere turer"}

Bruk målebånd ved start og slutt. Prøv flere avstander. Forkast ekko utenfor kalibrert område og undersøk hopp. La bare én ultralydsensor sende om gangen. Sikt mot 50 ms mellom målingene. Bruk tidsstemplene fra EV3.

:::

**Klar for Python?** Finn én rad ved start og én 0,4 s senere. Kan dere anslå hvor langt vogna kom på to måter?

[Gå videre til Python](#slip-code)

### 2. Python {#slip-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvor mange millimeter mangler?

$b,c$ er endringer i hjulvinkel i grader. $d$ er økningen i avstand til veggen i mm. Regn for hånd med $C=176$, $b=c=180$ og $d=81$.

$$E(p,t)=C(b+c)/720-d$$

La `avvik` gi forskjellen mellom hjulvei og målt vei i mm. Hva betyr positivt fortegn?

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

#### Prøv en rad og en kolonne

Hver rad er ett pådrag. Hver kolonne er ett tidspunkt. Bytt rad i eksemplet. Skriv så ut én kolonne.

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

#### Egne turer i VS Code

1. Kjør fem jevnt fordelte pådrag i tilfeldig rekkefølge. Prøv 40–100 % bare med trygg stopplengde. Gjenta tre ganger. Spar siste serie til testen.

::: {.details title="Slik leser dere én tur fra CSV"}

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

Kontroller kolonnenavn og at første rad med pådrag har startposisjonene. Bruk bare gyldig ekko. Interpoler mellom nabomålinger. `np.interp` gir endeverdier utenfor serien, så sjekk at turen dekker tidene før bremsing.

:::

2. Skriv én funksjon for en rad med avvik og én for stigning mellom to punkter. Bruk gjennomsnittet av to serier ved 0,2, 0,4 og 0,6 s.
3. Tegn to snitt og én nivåkurve. Anslå $E_p$ og $E_t$ med sentraldifferanser i midten. Bruk mm per prosentpoeng og mm/s.
4. Bruk tangentplanet til å forutsi avviket mellom fire målepunkter ved et nytt pådrag. Tegn hva dere venter etter stopp for hver forklaring.

[Gå videre til ny prøve](#slip-research)

### 3. Ny prøve {#slip-research}

#### Ville dere bestilt nye dekk?

1. Kjør ved det nye pådraget. Hvor mange mm bommet dere? Se også på spredningen og serien dere sparte.
2. Velg en kontroll som skiller forklaringene. Sammenlign f.eks. rett før bremsing med etter full stans. Mål sluttposisjonen med målebånd. Kan selve bremsingen gi glidning?
3. Anbefal nye dekk, endret måling eller én ny prøve. Pek på tallet som avgjorde saken.

**Vis** en prognose, et målt avvik og en uavhengig kontroll.

**Til muntlig.** Kan avviket være stort når tidsderiverten er null?

#### Åpent problem

Gir en mykere start mindre varig avvik ved samme kjørelengde? Hvordan isolerer dere effekten av starten?

::::

[Lenke til oppdraget](#slip) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
