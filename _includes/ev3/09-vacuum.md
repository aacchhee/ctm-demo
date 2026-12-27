::::: {.details .ev3-job #vacuum title="[D1]{.nr} [Må støvsugeren både starte og stoppe?]{.case} [Bygg en kontrollpult · utsagnslogikk]{.gear}"}

Beholderen er full, gulvet er skittent og rommet er tomt. To regler gir motsatt beskjed. Reparer styringen uten å svekke sikkerheten.

:::: {.panel-tabset}

### 1. Bygg og prøv {#vacuum-lab}

#### Start med EV3

Bygg en kontrollpult med trykksensor 1 og en holder til fargesensor 3. La motorene være av. Lampen spiller rollen som motor.

![](../assets/ev3/rigg/vacuum.svg){alt="En knapp viser full beholder. Et mørkt kort viser skittent gulv. Begge er koblet til en EV3 med statuslys." fig-align="center"}

1. Få lyset til å skifte i Brick Studio når dere trykker på 1. Slipp. Hva skjer?
2. Vis målt lys fra 3. Finn et skille mellom lyst og mørkt kort.

#### Spill en situasjon

| Tegn | Hva betyr sann? | Hvordan velger dere? |
|:--|:--|:--|
| $B$ | Nok strøm | Testverdi |
| $F$ | Full beholder | Hold 1 inne |
| $P$ | Person i rommet | Venstre knapp bytter verdi |
| $D$ | Dyr i rommet | Testverdi |
| $S$ | Skittent gulv | Mørkt kort på 3 |

**Klar for Python?** Lag $B=F=S=1$, $P=D=0$. Lagre alle fem ved ett trykk på midtknappen. Hvilken beskjed bør pulten gi?

[Gå videre til Python](#vacuum-code)

### 2. Python {#vacuum-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Prøv begge valg for hånd

$K$ betyr start. En pil er usann bare når venstresiden er sann og høyresiden usann. Hvilke regler bryter dere ved start og ved stopp i situasjonen fra pulten?

| Regler | Krav |
|:--|:--|
| Sikkerhet | 1. $F\Rightarrow\neg K$ og 2. $P\Rightarrow\neg K$ |
| Sikkerhet | 3. $K\Rightarrow B$ og 7. $K\Rightarrow\neg F$ |
| Oppdrag | 4. $(S\land\neg P)\Rightarrow K$ |
| Oppdrag | 5. $(B\land\neg F)\Rightarrow K$ |
| Gyldig inngang | 6. $D\Rightarrow P$ |

Fullfør `impliserer`. Husk usant premiss.

```{.py-exercise}
#| label: ev3-vacuum-first
#| caption: Hvilken regel må verkstedet endre?
#| task: "Fullfør impliserer(a, b) for boolske verdier. Returner sannhetsverdien til hvis a så b. Husk også tilfellet med usant premiss."
def impliserer(a, b):
    pass

## TESTS ##
check(impliserer(True, False), False)
check(impliserer(False, False), True)
check(impliserer(False, True), True)
check(impliserer(True, True), True)
```

#### Finn en ugyldig rad

Rekkefølgen er `B,F,P,D,S`. Hva endres hvis dere snur ett bit?

```{.pyodide-python}
#| label: ev3-vacuum-investigate
#| task: "Prøv en robotkontroller med sannhetstabell, logisk ekvivalens, disjunktiv normalform og moteksempel."
from itertools import product
rader = list(product([False, True], repeat=5))
print(len(rader), rader[:4])
```

#### Reparer reglene i VS Code

1. Returner numrene på brutte regler for én rad og ett valg av $K$. Skill ut brudd på 6. Tell gyldige rader med null, ett og to lovlige valg.
2. Hvilke to regler sier det samme? Prøv uten 1, uten 7 og uten begge.
3. Gjeninnfør all sikkerhet. Endre bare 4 og 5. Dere kan bruke $K$ som premiss. Maskinen skal starte akkurat når den har strøm, beholderen har plass, rommet er tomt og gulvet er skittent.
4. Skriv ett OG-ledd med alle fem variabler per gyldig startrad. Kombiner med ELLER til disjunktiv normalform og forenkle ved hjelp av 6.

[Gå videre til ny prøve](#vacuum-research)

### 3. Ny prøve {#vacuum-research}

#### Utfordre en annen gruppe

1. Vis begge versjoner på EV3. Velg egne signaler for start, stopp, begge, ingen og ugyldig inngang.
2. La en venn velge tre rader som skiller versjonene. Klarer vennen å få startsignal med full beholder?
3. Kjør de samme radene i Python og sammenlign med pulten.

**Vis** én fysisk konflikt og en før-og-etter-tabell. Bevis at alle gyldige innganger nå gir nøyaktig ett valg.

**Til muntlig.** Kan én ekstra regel alene reparere en konflikt? Gi et eksempel på en ugyldig omvending av en sikkerhetsregel.

#### Åpent problem

Kan dere avsløre en fastlåst trykksensor med under fem prøver? Hva må dere vite om beholderen?

::::

[Lenke til oppdraget](#vacuum) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
