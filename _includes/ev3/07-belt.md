### P3 · Skal vi stanse transportbåndet? {#belt}

En alarm skal utløses når mørkhetsgraden passerer 0,7. En operatør mener at skriveren har bleknet. En annen skylder på farten. Den tredje tror feilen ligger i programmet. Velg én kontroll som kan frikjenne minst én av dem.

::: {.panel-tabset}

#### Oppdrag og målinger {#belt-lab}

##### Verksted i Brick Studio

Monter fargesensor 3 over et bord. Tegn to svarte felt, 14 mm brede med 24 cm mellom sentrene. Mellom dem lager dere en grå puls med en mørk, smal topp og lyse mellomrom. Marker retningen. Kalibrer lyst og svart med faste kort. Prøv ca. 2 og 4 cm/s ved 20 målinger per sekund. Bruk bare svart til referansefeltene. Sikt mot målt mørkhetsgrad 0,75–0,90 i pulstoppen og over 0,95 i merkene. Gjør farten lav nok til minst tre sammenhengende avlesninger i hvert svart felt. Kontroller på tidsserien. Trekk en lang papirstripe gjennom en føring. Logg tid og refleksjon.

Gjør to tilnærmet jevne passeringer i ulik fart og én skjult prøve. I den siste velger en medstudent enten et kort rykk eller en lysere kopi av pulsen. Bruk den hvite randen og referansemerkene. Legg hvit papirhale foran og bak. Krev nøyaktig to adskilte grupper av målinger over 0,95, med lys stripe før, mellom og etter merkene. Gjenta ved tvil eller for få målinger. Bruk gjennomsnittlig tid i hver gruppe som referansetid. Merkene skal ikke utløse alarmen. Ligger største puls under terskelen allerede i den langsomme serien, lag et mørkere kort.

##### Før dere åpner kodevinduet

Bruk $u=(R_{lys}-R)/(R_{lys}-R_{svart})$. Beregn middelhastighet fra tiden mellom midten av referansemerkene. For en fast leser i $x_s$ og jevn fart gir $u_t+cu_x=0$ løsningen $f(x_s-ct)$. Verifiser ved derivasjon for glatt $f$. En trekantpuls med topp 1 i 0 cm faller lineært til null i ±10 cm. Leseren står ved 20 cm. Når er den over 0,7 ved 10 cm/s?

#### Fra modell til Python {#belt-code}

##### Ett regnestykke om gangen

Fullfør `flytt(v, m, h, c, dt, dx)` med oppvindsmetoden. Bruk venstre nabo v ved positiv c og høyre h ved negativ c. Vekten til naboen er `abs(c)*dt/dx` og resten ligger på m. Bruk `return` for å gi svaret tilbake. Erstatt `pass` med din egen kode.

```{.py-exercise}
#| label: ev3-belt-first
#| caption: Skal vi stanse transportbåndet?
#| task: "Fullfør flytt(v, m, h, c, dt, dx) med oppvindsmetoden. Bruk venstre nabo v ved positiv c og høyre h ved negativ c. Vekten til naboen er abs(c)*dt/dx og resten ligger på m."
def flytt(v, m, h, c, dt, dx):
    pass

## TESTS ##
check(flytt(1, 0, 0, 10, 0.1, 2), 0.5)
check(flytt(1, 0, 0, -10, 0.1, 2), 0)
check(flytt(0, 1, 0, 0, 1, 1), 1)
```

##### Gitte prøvedata

Hvorfor er toppen til venstre for måleren ved start? Flytt toppen med én rute. Forutsi ny avlesning.

```{.pyodide-python}
#| label: ev3-belt-investigate
#| task: "Bruk en optisk puls til å skille ujevn bevegelse, tidsprøving og numerisk utjevning i adveksjon."
x = list(range(-20, 41, 2))
u = [max(0, 1-abs(p)/10) for p in x]
print("Topp", max(u), "ved måleren", u[x.index(20)])
```

##### Nå eier dere beregningen

**Starthjelp.** Bruk tidsløkken fra ukesoppgaven med deres egen fortegnsregel og nytt rør. Se [ukesoppgaven i PDE 5.5](https://aacchhee.github.io/ingmat2_ntnu/imag2024/pages/pde-05-flow.html#weekly-problem).

Skriv en funksjon for en ny rad med null ved innløpet og fri utstrømning ved motsatt ende. Alle naboer må komme fra gammel rad. Bruk $|c|\Delta t/\Delta x\le1$. Sammenlign avlesningen ved 2 s når $(\Delta x,\Delta t)$ er (2 cm, 0,2 s), (2 cm, 0,1 s) og (1 cm, 0,05 s). Finn også maksimum i hele tidsserien. Skriv en funksjon som finner første måling over 0,7 mellom merkene, eller melder at den mangler.

CSV-filen har kolonnene elapsed_ms og light. Del tiden i ms på 1000. Start med én liste over indeksene der signalet er over referansegrensen. To indekser med forskjell større enn én tilhører ulike grupper. Tegn inn tidene dere fant på kurven og kontroller dem visuelt.

I dette korte eksemplet er tidsaksen bare til testing av koden. I dette kunstige tilfellet starter målingen med hvit stripe. Pek ut de to merkene og skill dem fra selve signalet. Hva ville en alarm uten slik avgrensning rapportert?

```{.pyodide-python}
#| label: ev3-belt-markers
#| task: Skill de to svarte referansemerkene fra pulsen. Finn et tilfelle som skal avvises.
t = [i*0.05 for i in range(17)]
lys = [80,10,10,10,80,80,70,46,24,46,70,80,80,10,10,10,80]
u = [(80-r)/70 for r in lys]
grupper = []
for i in range(len(u)):
    if u[i] > 0.95:
        if i == 0 or u[i-1] <= 0.95:
            grupper.append([])
        grupper[-1].append(i)
print("Indekser per merke", grupper)
```

Bruk samme løkke på en fil i VS Code. Erstatt 80 og 10 med egne kalibreringer. Kontroller at tiden er stigende før dere fortsetter.

```python
import numpy as np
a = np.genfromtxt("stripe.csv", delimiter=",", names=True)
t = a["elapsed_ms"] / 1000
lys = a["light"]
```

I måledataene sammenligner dere de to regulære passeringene ved samme papirposisjon $z=24(t-t_1)/(t_2-t_1)$ cm. Behold bare intervallet fra 2 til 22 cm også når dere tester terskelen. Fjern i tillegg selve referansegruppene og overgangene til hvitt ut fra indeksene. Ved ujevn fart kan et merke ligge inne i det beregnede vinduet. Bruk 10 cm/s bare i regneeksemplet. Undersøk effekten av å beholde bare annenhver måling. Hold tidssteget i modellen fast når dere endrer måleserien.

#### Blindtest og egen påstand {#belt-research}

##### Din påstand

Velg en diagnose og tegn inn hva som burde skje i den skjulte serien. Oppgi når én sensor gir for lite informasjon. Bruk én ekstra passering med den samme skjulte stripen ved lav, jevn fart som kontroll. Avgjør om dere vil stanse båndet, prøve på nytt eller endre beregningen.

##### Minstekrav til en etterprøvbar beslutning

Lever terskelutfall på de tre gitrene og på samme råserie med to utvalg av tidspunkter. Bruk kontrollpasseringen til å begrunne hva dere vet om årsaken.

**Individuell muntlig prøve.** Kan et mindre tidssteg på samme romgitter fjerne et korrekt varsel? Forklar med vektene i ett steg. Vis til en del av programmet eller forsøket du selv har laget.

##### Åpent problem

Hvor kort mørk flekk kan dere garantere å oppdage hvis hastigheten og tidsrommet mellom gyldige målinger har kjente øvre grenser?

:::

[Tilbake til prosjektvalget](#valg) · [Arbeidsplan og innlevering](#arbeid)
