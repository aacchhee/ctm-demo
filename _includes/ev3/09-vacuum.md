### D1 · Hvilken regel må verkstedet endre? {#vacuum}

Støvsugeren er full, rommet er tomt og gulvet skittent. Ordresystemet krever rengjøring samtidig som verkstedet forbyr start. Dere får endre bare regler som pålegger start. Bevar sikkerhetskravene og sørg for at det alltid finnes nøyaktig én lovlig handling.

::: {.panel-tabset}

#### Oppdrag og målinger {#vacuum-lab}

##### Verksted i Brick Studio

Bygg en stasjonær kontrollpult. På inngang 1 betyr trykk full beholder $F$. Et trykk og slipp på venstre knapp skifter verdien for person $P$ mellom 0 og 1. Vis verdien før dere lagrer. Mørkt kort under sensor 3 betyr skittent $S$. Nok strøm $B$ og dyr $D$ velges som testverdier. Frys de fem verdiene ved ett trykk på midtknappen. Motorene forblir av. Vis med lys om stopp, start eller ingen av dem er lovlig. Bruk et eget signal hvis begge er tillatt.

La $K$ bety start. Bruk disse reglene fra kontroller A i den tidligere støvsugeroppgaven.

- Sikkerhet, regel 1, 2, 3 og 7 i denne rekkefølgen, gir $F\Rightarrow\neg K$, $P\Rightarrow\neg K$, $K\Rightarrow B$ og $K\Rightarrow\neg F$.
- Tjeneste, regel 4 og 5, gir $(S\land\neg P)\Rightarrow K$ og $(B\land\neg F)\Rightarrow K$.
- Utstyret forutsetter i regel 6 at $D\Rightarrow P$. Behandle brudd som ugyldige innganger, uansett valg av $K$.

##### Før dere åpner kodevinduet

En implikasjon $a\Rightarrow b$ er usann bare når $a$ er sann og $b$ er usann. Finn to regler som sier det samme. Sett $B=F=S=1$, $P=D=0$. Hvilke regler brytes ved start og ved stopp?

#### Fra modell til Python {#vacuum-code}

##### Ett regnestykke om gangen

Fullfør `impliserer(a, b)` for boolske verdier. Returner sannhetsverdien til hvis a så b. Husk også tilfellet med usant premiss. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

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

##### Gitte prøvedata

Disse radene har rekkefølgen B, F, P, D, S. Velg én rad som bør utelukkes før kontrolleren prøves. Endre ett bit og forutsi om raden blir gyldig.

```{.pyodide-python}
#| label: ev3-vacuum-investigate
#| task: "Prøv en robotkontroller med sannhetstabell, logisk ekvivalens, disjunktiv normalform og moteksempel."
from itertools import product
rader = list(product([False, True], repeat=5))
print(len(rader), rader[:4])
```

##### Nå eier dere beregningen

Skriv en funksjon som tar én rad og ett valg av K og returnerer numrene på alle regler som brytes. Prøv begge valg på alle 32 rader. Tell gyldige innganger med null, ett og to lovlige valg. Vis ett konkret konfliktpar på EV3.

Test om utfallet endres når regel 1 eller 7 fjernes hver for seg, og deretter når begge fjernes. Behold regel 6 som forutsetning. Erstatt de to tjenestereglene. Dere kan nå også bruke K som premiss. Et egnet, ledig apparat skal starte hvis og bare hvis gulvet er skittent. Bevis at den nye kontrolleren er entydig for alle gyldige innganger. Vis mengden av startrader på disjunktiv normalform ved å skrive ett OG-ledd med alle fem variabler per lovlig startrad. Forenkle under forutsetningen om dyr. En tom liste med regelbrudd betyr at valget er lovlig.

#### Blindtest og egen påstand {#vacuum-research}

##### Din påstand

La nabogruppen finne tre innganger som skiller gammel og ny kontroller. De får prøve å få grønt lys når et sikkerhetskrav er brutt. Spill av de samme avlesningene i Python og på EV3. Forsvar endringen med et argument som dekker også radene dere aldri prøvde fysisk.

##### Minstekrav til en etterprøvbar beslutning

Lever en tabell over mulige valg før og etter endring, en faktisk konflikt fra pulten og et bevis som også gjelder utestede innganger.

**Individuell muntlig prøve.** En kollega vil beholde alle regler og bare legge til én. Hvorfor kan det ikke reparere en rad uten lovlig svar? Vis også en ugyldig omvending av en sikkerhetsregel. Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Kan dere oppdage en fastlåst trykksensor med færre enn fem kontrollerte prøver? Hva må dere vite om beholderen?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
