### F4 · Kan vi godkjenne sylinderen? {#gauge}

En leverandør selger sylindriske emner. Hvert emne skal oppta minst 900 cm³ i en holder. En dyr kontroll krever manuell oppmåling. Lag en port som kan godkjenne, avvise eller sende videre til kontroll. Den må noen ganger tørre å velge.

::: {.panel-tabset}

#### Oppdrag og målinger {#gauge-lab}

##### Verksted i Brick Studio

Bygg en liten skyvelære der en bevegelig plate trekker et bånd over et målehjul på motor B. La motoren være uten pådrag. Bruk eventuelt en lett snor uten overlapp rundt en fast trommel. En alternativ rigg er en bred, flat skyveplate foran en fast ultralydsensor. Mål avstanden til platen, aldri ekko direkte fra en rund vegg. Kontroller med linjal ved minst tre lengder. Gjenta fra begge retninger. Finn omregning til cm og en praktisk grense for avvik i forsøket.

Hvis trommelen glipper, prøv den flate platen eller kontroller hver avlesning parallelt med linjal. Bruk samme rigg til ytre diameter og høyde på tre runde bokser eller papirsylindre. Mål hver dimensjon tre ganger. Modellér ytre volum. Et bord på 80 × 60 cm er nok.

##### Før dere åpner kodevinduet

Bruk $V(d,h)=\pi d^2h/4$. Hva gir størst endring ved $d=10$ cm og $h=12$ cm, én mm ekstra diameter eller én mm ekstra høyde? Finn begge partiellderiverte med enheter.

#### Fra modell til Python {#gauge-code}

##### Ett regnestykke om gangen

Fullfør `volum(d, h)` for en sylinder når diameter og høyde er oppgitt i cm. Bruk `math.pi` og returner cm³. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-gauge-first
#| caption: Kan vi godkjenne sylinderen?
#| task: "Fullfør volum(d, h) for en sylinder når diameter og høyde er oppgitt i cm. Bruk math.pi og returner cm³."
def volum(d, h):
    import math
    pass

## TESTS ##
check(volum(2, 1), 3.141592653589793, tol=1e-6)
check(volum(4, 3), 37.69911184307752, tol=1e-6)
check(volum(0, 4), 0)
```

##### Gitte prøvedata

Her er fire oppdiktede målepar. Regn først på et positivt og et negativt avvik. Hvilke endepunkter gir minste mulige volum?

```{.pyodide-python}
#| label: ev3-gauge-investigate
#| task: "Undersøk hvordan to målefeil forplanter seg i en volumkontroll. Test et Tayloranslag med en restgrense."
maal = [(10.0, 12.0), (9.8, 12.0), (9.4, 12.0), (10.0, 11.9)]
a, b = 0.1, 0.2
for d, h in maal:
    print("Mulig diameter", d-a, d+a, "mulig høyde", h-b, h+b)
```

##### Nå eier dere beregningen

Skriv en funksjon som gir det lineære Tayloranslaget ved endringer $u,v$ i diameter og høyde. Utvid deretter $V(d+u,h+v)$ og finn restleddet nøyaktig. Vis hvordan du kan binde det for $|u|\le a$ og $|v|\le b$. Lag en funksjon som klassifiserer hele intervallet med lineær del og restgrense. Sammenlign med eksakt minimum og maksimum i rektangelet. Krev positiv diameter og høyde i hele rektangelet. Grensen 900 cm³ er godkjent. Forklar hvilke målinger som kan avgjøres bare ved å se på endepunktene.

#### Blindtest og egen påstand {#gauge-research}

##### Din påstand

En manuell kontroll koster 1 poeng, en feil avvisning 5 og en feil godkjenning 20. Velg sikkerhetsmargin ut fra kalibreringen og lås regelen før en annen student leverer tre ukjente bokser, minst én nær grensen. Bruk lærerens mål som referanse i spillet. Kontrollmål med linjal. Oppgi hvor ofte dere kunne treffe en avgjørelse. Sammenlign poengsummen med alltid å kontrollmåle. Oppgi også hva dere måtte anta for å kunne stole på grensen. Hvis alle blir sendt til kontroll, velg hvilken måling dere vil forbedre og test effekten numerisk.

##### Minstekrav til en etterprøvbar beslutning

Vis minst ett eksempel på et usikkert emne. Bruk også det fjerde regneeksemplet til å sammenligne eksakt kontroll med restgrensen. Tell kontrollkostnader og feil på nye emner. Skill modellens restgrense fra usikkerheten i målingene.

**Individuell muntlig prøve.** Kan en korrekt restgrense redde en feilkalibrert skyvelære? Hvilken del av feilen er faktisk begrenset? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hva bør dere betale mest for å forbedre, diameteren eller høyden, hvis emnene kommer i ulike proporsjoner?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
