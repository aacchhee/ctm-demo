### D2 · Kan vi selge én innstilling til alle? {#threshold}

En leverandør vil låse én terskel i alle kortlesere. Montøren sier at én innstilling per høyde er nødvendig. Kunden godtar ingen feilsortering i en avtalt prøve. Dere må skrive nøyaktig hva dere kan love før kunden leverer nye kort.

::: {.panel-tabset}

#### Oppdrag og målinger {#threshold-lab}

##### Verksted i Brick Studio

Bygg et stativ der sensoren på 3 kan klikkes i tre høyder. Merk høydene med LEGO-hull og mål dem med linjal. Skjerm for sidelys. Velg to klasser av grå kort som kan være vanskelige å skille. Ha tre kort i hver klasse til kalibrering og ett nytt i hver klasse til blindtest. Les alle kalibreringskort i alle høyder, to ganger i blandet rekkefølge. Lagre høyde, fasit og refleksjon. Ikke gjett fasiten fra avlesningen. Test sluttregelen på EV3 med to lysfarger og et eget signal for usikker verdi.

##### Før dere åpner kodevinduet

Kall et kort mørkt når $R<T$ og lyst ellers. For høyde $h$ er $T(h)$ mengden av heltall fra 0 til 100 som gir riktig klasse på alle kjente kort. Prøv mørke avlesninger 12 og 18 og lyse 21 og 29. Hvor havner tallet 21? Tegn et Venn-diagram når neste høyde tillater 21, 22 og 23.

#### Fra modell til Python {#threshold-code}

##### Ett regnestykke om gangen

Fullfør `godkjent(mork, lys, t)`. mork er største mørke verdi og lys er minste lyse. Returner `True` når alle mørke er strengt under t og alle lyse minst t. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-threshold-first
#| caption: Kan vi selge én innstilling til alle?
#| task: "Fullfør godkjent(mork, lys, t). mork er største mørke verdi og lys er minste lyse. Returner True når alle mørke er strengt under t og alle lyse minst t."
def godkjent(mork, lys, t):
    pass

## TESTS ##
check(godkjent(18, 21, 21), True)
check(godkjent(18, 21, 18), False)
check(godkjent(21, 21, 21), False)
```

##### Gitte prøvedata

Forutsi hva som er mulig ved hver høyde. Prøv så å endre den siste mørke avlesningen fra 21 til 20. Mengden set() er tom. Legg til en verdi med .add(t).

```{.pyodide-python}
#| label: ev3-threshold-investigate
#| task: "Finn mengder av terskler. Bruk snitt, union og kvantorer til å prøve en garanti for en kortleser."
kort = [([12, 18], [21, 29]), ([16, 20], [23, 28]), ([19, 21], [25, 31])]
for mork, lys in kort:
    print(max(mork), min(lys))
```

##### Nå eier dere beregningen

Skriv en funksjon som returnerer hele $T(h)$ ved hjelp av en løkke. Finn snitt og union med `&` og `|`. Lag tre forskjellige konstruerte tilfeller. I det første er én høyde umulig. I det neste virker hver høyde for seg, men intet felles tall virker. I det siste virker én felles verdi.

La $G(h,t)$ bety at terskelen virker på hele prøven ved høyde $h$. Sammenlign $\forall h\,\exists t\,G(h,t)$ med $\exists t\,\forall h\,G(h,t)$. Bevis én implikasjon og avkreft den omvendte med konkrete tall. Utvid funksjonen slik at den tåler feil på opptil to prosentpoeng i hver avlesning ved å prøve verste tilfelle. Hold avlesningene innenfor 0 til 100.

#### Blindtest og egen påstand {#threshold-research}

##### Din påstand

Velg en felles terskel, en tabell eller et krav om ny måling. I siste tilfelle skal dere velge to grenser L og U med L ≤ U. Mørk betyr R < L og lys betyr R ≥ U. Resten får signalet «mål på nytt». I denne regelen kan L og U velges fra og med 0 til og med 101. Verdien 101 overgår alle mulige avlesninger. Skriv to løkker som prøver alle grensepar mot kalibreringskortene, forkaster par med feil og velger et par som avgjør flest mulig riktig. Bruk metoden som konkurrent til én terskel eller en tabell med én per høyde. Tell også avviste kort. En regel som sender alt til ny måling gir ingen nytte. Skriv ned hva som ville få dere til å trekke garantien. Test på de to nye kortene ved alle tre høyder uten etterjustering. Skill mellom en garanti for de registrerte radene og en påstand om framtidige kort.

##### Minstekrav til en etterprøvbar beslutning

Vis ett tilfelle som skiller kvantorene. Rapporter riktige, gale og avviste avlesninger for to regler på de samme nye kortene.

**Individuell muntlig prøve.** Hvis unionen inneholder 30 tall, hva kan du si om snittet? Hvilket moteksempel kan du bygge med to høyder? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvor smalt kan et område for «mål på nytt» være hvis ingen kort i noen av klassene kan bli feilmerket ved ±2 prosentpoeng usikkerhet? Hvor mange må dere avvise?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
