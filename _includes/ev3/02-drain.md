::::: {.details .ev3-job #drain title="[F2]{.nr} [Holder én tank på sykkelveien?]{.case} [Skyv en sensor over et kart · volum fra en flate]{.gear}"}

Vannsugeren kan ta med 8 liter. Dere får fire ekstra målinger før dere må bestille én eller flere turer.

:::: {.panel-tabset}

### 1. Bygg og prøv {#drain-lab}

#### Start med EV3

Bygg en liten slede som holder fargesensor 3 i fast høyde over bordet. Skyv den for hånd.

![](../assets/ev3/rigg/drain.svg){alt="Sleden leser kort i et nett med tre rader og fem kolonner. Et spørsmålstegn markerer et skjult midtpunkt." fig-align="center"}

1. Vis **reflektert lys** fra 3 i Brick Studio. Skyv sleden fra hvitt til svart papir.
2. Gjett hvor grått havner. Les samme kort på nytt. Hvor like ble tallene?

#### Lag en tørr modell av dammen

- La fem gråtoner bety 1000, 1004, 1008, 1012 og 1016 mm. Mål hvert kort fem ganger. Bytt papir hvis to høyder er vanskelige å skille.
- Merk 3 × 5 punkter med 20 cm mellomrom på et bord. Det blir åtte ruter. Hver rute svarer til 1 m² på veien.
- Bytt kart med et annet lag. Mål de 15 hjørnene med sleden. La kortene midt i rutene ligge skjult.

::: {.details title="Til den som legger kartet"}

Bruk gjerne disse høydene i hjørnene, i mm.

~~~text
1016  1004  1000  1008  1016
1016  1012  1004  1008  1016
1016  1016  1012  1016  1016
~~~

Tegn to mulige kart med åtte midtpunkter hver. Bruk bare de fem høydene. La nabomidtpunkter avvike med høyst 4 mm. Med vannstand 1008 mm skal ett kart gi høyst 8 liter, det andre mer. Regn 1 liter per mm dybde per rute.

Vis begge forslagene. Velg ett i hemmelighet og dekk til midtkortene. Læreren kan legge kartet hvis dere er alene.

:::

**Klar for Python?** Skriv de 15 høydene i tre rader. Merk av punktene under 1008 mm.

[Gå videre til Python](#drain-code)

### 2. Python {#drain-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Én rute for hånd

Hjørnene ligger på 1000, 1012, 1012 og 1012 mm. Vannet står på 1008 mm.

- **A** Finn de fire dybdene. Ta gjennomsnittet.
- **B** Ta gjennomsnittet av høydene. Finn dybden deretter.

Blir det like mange liter? Fullfør `dybde` med `return`. Et tørt punkt har dybde null.

```{.py-exercise}
#| label: ev3-drain-first
#| caption: Holder én tank på sykkelveien?
#| task: "Fullfør dybde(h, v). Returner vanndybden i mm ved høyde h og vannstand v. Tørre merker har dybde null."
def dybde(h, v):
    pass

## TESTS ##
check(dybde(1000, 1008), 8)
check(dybde(1012, 1008), 0)
check(dybde(4, 4), 0)
```

#### Prøv på tallene fra fellesmodulen

Dette er et eget regneeksempel. Finn de våte punktene. Hev vannstanden 1 mm.

```{.pyodide-python}
#| label: ev3-drain-investigate
#| task: "Anslå vannvolum fra en målt flate og velg fire nye punkter der en feil kan endre bestillingen."
h = [[1016, 1004, 1000, 1007, 1024],
     [1020, 1012, 1005, 1009, 1025],
     [1026, 1018, 1011, 1016, 1030]]
for rad in h:
    print(min(rad), max(rad))
```

#### Eget kart i VS Code

1. Skriv `rute(a,b,c,d,v)` som gir både A og B i liter. Sjekk mot håndregningen.
2. Bruk to løkker over to rader og fire kolonner. Legg én rute om gangen til hver sum. Prøv eksempeltallene før egne høyder.
3. Skisser dammen. Anslå begge partiellderiverte ved et indre punkt med 1 m mellom merkene. Stemmer retningen for bratteste fall med skissen?

[Gå videre til ny prøve](#drain-research)

### 3. Ny prøve {#drain-research}

#### Kjøp fire målinger

1. Velg fire ruter. Hvor vil et nytt tall endre bestillingen? Avtal hvordan midtmålingen erstatter det gamle anslaget.
2. Les bare de fire valgte midtkortene med EV3. Bestill turene før dere ser resten.
3. Avdekk alle åtte. Beregn volum fra midtpunktene. Sammenlign valget deres med å ta de fire første rutene i leserekkefølge. Hva om ett kort ble lest som nabofargen?

**Vis** begge volumanslagene, de fire valgene og om dere ville endret bestillingen.

**Til muntlig.** Hvordan kan en grop mellom merkene endre svaret når alle avlesningene er riktige?

#### Åpent problem

Hvor mye vann kan det være hvis høyden endres høyst 24 mm per meter? Passer kravet med målingene deres?

::::

[Lenke til oppdraget](#drain) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
