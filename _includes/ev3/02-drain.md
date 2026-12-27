### F2 · Holder én tank på sykkelveien? {#drain}

Etter regn skal kommunen sende en vannsuger med 10 liters volum. To liter må være ledige som sikkerhetsmargin, så dere kan ta med 8 liter per tur. To målelag har de samme 15 høydene og kommer til ulik konklusjon. Dere har råd til fire nye avlesninger. Hvor vil dere bruke dem?

::: {.panel-tabset}

#### Oppdrag og målinger {#drain-lab}

##### Verksted i Brick Studio

Bruk sykkelveien fra fellesmodulen i målestokk 1 til 5 på et bord. Merk et felt på 80 × 40 cm med 20 cm avstand mellom merkene. Lag en håndført slede med fast sensorhøyde og refleksjon på 3. Lag fem referansekort fra lyst til mørkt. La et annet lag tilordne fem høyder, for eksempel 1000, 1004, 1008, 1012 og 1016 mm, og lage et skjult kart med disse gråtonene. Behold en lys og en mørk prøve for kontroll. Logg fem avlesninger per kort, velg en regel for å kjenne igjen kortene og mål 3 × 5 merker. Dersom to gråtoner overlapper, bytt papir eller bruk færre høyder.

Den andre gruppen legger også ett kort midt i hver av åtte ruter. De får bare vise dere fire av dem før beslutningen. Ved ett lag legger lærer kortene. For å holde beslutningen åpen kan læreren bruke disse femten kodede høydene, i mm og radvis, med flere plausible utfyllinger i midten.

~~~text
1016  1004  1000  1008  1016
1016  1012  1004  1008  1016
1016  1016  1012  1016  1016
~~~

La laget som lager terrenget tegne to mulige kart over midtpunktene før dere velger målinger. De skal ha samme femten hjørneverdier. Ett kart krever én tur, det andre minst to. Legg ved en regel, for eksempel at to nabomidtpunkter har høyst 4 mm høydeforskjell. Vis de to forslagene og regelen, men skjul hvilket kart som ble lagt. Mål bare fire midtpunkter. En ny avlesning kan være en kontroll av en usikker måling. De opprinnelige sykkelveitallene i kodevinduet er en egen kontroll. Gråtoner koder modellhøyder. Det er opptil dere å teste om avlesningene er gode nok.

##### Før dere åpner kodevinduet

Hver rute i full størrelse er 1 m². Én mm dybde på 1 m² gir én liter. Vannstanden er 1008 mm. Et hjørne har høyde 1000 mm, de tre andre 1012 mm. Regn først ut fire dybder og ta gjennomsnittet. Prøv deretter gjennomsnittshøyden før dere regner ut dybden. Hvorfor kan dere få ulike svar?

#### Fra modell til Python {#drain-code}

##### Ett regnestykke om gangen

Fullfør `dybde(h, v)`. Returner vanndybden i mm ved høyde h og vannstand v. Tørre merker har dybde null. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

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

##### Gitte prøvedata

Dette er tallene fra sykkelveien i fellesmodulen. De er simulerte. Finn våte punkter før du kjører koden. Hvordan vil en endring på 1 mm i vannstand påvirke svaret?

```{.pyodide-python}
#| label: ev3-drain-investigate
#| task: "Anslå vannvolum fra en målt flate og velg fire nye punkter der en feil kan endre bestillingen."
h = [[1016, 1004, 1000, 1007, 1024],
     [1020, 1012, 1005, 1009, 1025],
     [1026, 1018, 1011, 1016, 1030]]
for rad in h:
    print(min(rad), max(rad))
```

##### Nå eier dere beregningen

Skriv funksjonen `rute(a,b,c,d,v)` som returnerer to volumanslag i liter fra fire hjørner. Skriv så to løkker som besøker alle åtte rutene én gang og summerer hvert anslag separat. Bruk først tallene over og deretter deres eget kart. Start med summene null og legg til bidraget fra én rute om gangen. Indeksene for en rute er (i,j), (i,j+1), (i+1,j) og (i+1,j+1). Tegn kanten av dammen for hånd. Estimer de to partiellderiverte av høyden ved et indre merke. Bruk virkelige meter i modellen. Stemmer retningen for bratteste fall med skissen?

#### Blindtest og egen påstand {#drain-research}

##### Din påstand

Ranger rutene etter hvor mye de to anslagene spriker, eller lag en bedre regel. Velg fire målinger før dere ser de skjulte kortene. Hvor skiller terrengforslagene lag? Sammenlign deres regel med å velge rutene i fast rekkefølge fra venstre. Bestem på forhånd hvordan en ny måling vil erstatte et gammelt anslag. Avgjør om én tur holder. Hvis ikke, beregn hvor mange turer dere trenger. La en annen gruppe avsløre resten og bruk alle åtte midtpunktene som en ny tilnærming. Ingen av metodene kjenner hele flaten. Vis hva som skjer når ett kort leses som nabofargen.

##### Minstekrav til en etterprøvbar beslutning

Pek ut de fire valgte rutene og begrunn hvorfor dere lot de andre vente. Oppgi to volumanslag, antall turer før avsløringen og hva dere ville ha endret etterpå.

**Individuell muntlig prøve.** Hva antar dere om høyden mellom merkene? Kan en oversett grop snu bestillingen selv om alle kortene ble lest riktig? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvor stort kan volumet bli hvis dere også vet at høyden ikke endrer seg mer enn 24 mm per meter? Kontroller først om denne antakelsen passer med kortene i deres eget forsøk.

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
