### P2 · Når kan roboten frigjøre delen? {#heat}

Et verksted skal sende en varm list til pakking. Porten skal åpne så tidlig som mulig etter at alle punkter er under 30 °C. Et billig tidsur sjekker bare hvert femte sekund. Et forslag er å se kun på midtpunktet. Vis når det forslaget svikter.

::: {.panel-tabset}

#### Oppdrag og målinger {#heat-lab}

##### Verksted i Brick Studio

Lag en modell av en port med rød og grønn EV3-lampe, trykksensor på 1 og ni posisjoner på en papirlinjal. En brikke markerer hvor delen ble varmet. Bruk fargesensor på 3 til å lese en mørk markør på lys bakgrunn ved ett av de sju indre punktene. La 3 cm på papir tilsvare 1 cm i modellen. Les feltene i et spor med stopp ved hvert merke. Bekreft en stillestående avlesning ved å trykke og slippe knappen. Bruk første og siste felt som lyse kontroller. Læreren velger en ny plassering til blindtesten.

Den mørke posisjonen angir 100 °C i en beregning. De andre starter ved 20 °C. Bruk en simulert list, helt uten varme. Tenk rette linjer mellom de ni startverdiene. Kravet til porten gjelder de ni beregnede gitterverdiene. Regn ut sju ventetider, én per plassering. Les alle ni feltene. Hvis dere får feil antall mørke merker eller mørk ende, skal lampen forbli rød. Velg ellers enten største beregnede ventetid hver gang, eller gjør et automatisk oppslag på posisjon i en liste med sju tider. Et eget trykk etter ferdig innlesing starter klokken og grønn lampe viser tidligste tillatte åpning. Logg tid ved start og skifte. En annen gruppe kan kontrollere med stoppeklokke.

##### Før dere åpner kodevinduet

Mål overskuddstemperatur $u=T-20$. Løs $u_t=\kappa u_{xx}$ på $0\le x\le 8$ cm med null i begge ender og $\kappa=0.25$ cm²/s. Med $h=1$ cm og $\Delta t=1$ s er $r=\kappa\Delta t/h^2$. Regn ett steg på raden $[0,0,80,0,0]$. Hvilke punkter endres? Hvorfor må alle lese fra samme gamle rad?

#### Fra modell til Python {#heat-code}

##### Ett regnestykke om gangen

Fullfør `steg(v, m, h, r)` for én temperatur. v, m og h er venstre, midtre og høyre temperatur, r er diffusjonstallet. Bruk `m+r*(v-2*m+h)`. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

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

##### Gitte prøvedata

Her er en del med varm flekk utenfor midten. Vil en enkelt måler gi rett svar straks ved start? Flytt flekken og prøv på nytt.

```{.pyodide-python}
#| label: ev3-heat-investigate
#| task: "Utled et eksplisitt varmesteg. Bygg en tidsstyrt port og avgjør hvor tidlig hele delen kan frigis."
u = [0, 0, 80, 0, 0, 0, 0, 0, 0]
print("Midten", 20+u[4], "varmest", 20+max(u))
```

##### Nå eier dere beregningen

**Starthjelp.** Gjenbruk tidsløkken fra ukesoppgaven. Pass på at testen bare skjer ved hvert femte sekund. Se [ukesoppgaven i PDE 4.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-04-rod.html#weekly-problem).

Skriv neste_rad(u,r) med en kopi og en løkke over indre punkter. Skriv tid_til_gronn som tester tidspunktene 0, 5, 10, …, 120 s. Returner første tidspunkt der alle verdier er under 10 i overskudd. Gi et eget svar hvis ingen passer. Fem sekunder betyr fem beregningssteg med dette gitteret. Sammenlign med en egen regel for bare midten.

Sjekk ved derivasjon at $e^{-\kappa(\pi/8)^2t}\sin(\pi x/8)$ løser ligningen med disse randverdiene. Kjør denne startprofilen med $h=1$ og $0.5$ cm og tidssteg på 1 og 0,25 s. Sammenlign største feil ved 20 s. Hva skjer med vektene for $r=0.6$?

#### Blindtest og egen påstand {#heat-research}

##### Din påstand

Avtal om en fast tid for alle sju plasseringer er god nok. Velg mellom den og en tid som avhenger av markøren. Vis hvor mange sekunder dere kan spare, og test hva en feillest naboposisjon betyr. Kontroller på ukjent kort at lampen faktisk følger valgt regel. Skill usikkerhet i modellen fra feil i klokken.

##### Minstekrav til en etterprøvbar beslutning

Vis en plassering der en ren midtmåling svikter. Oppgi valgte ventetider og logget åpningstid for ukjent markør. Demonstrer at ugyldig kort aldri gir grønt.

**Individuell muntlig prøve.** Hvorfor kan vi bruke maksimum som stoppkriterium når alle vektene er ikke-negative og endene holdes kalde? Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvor bør én ekstra måler stå hvis dere bare kan kontrollere to temperaturer og aldri vil gi grønt for tidlig?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
