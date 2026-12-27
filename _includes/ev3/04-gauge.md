::::: {.details .ev3-job #gauge title="[F4]{.nr} [Kan vi godkjenne sylinderen?]{.case} [Bygg en måler · Taylor og usikkerhet]{.gear}"}

En boks må ha ytre volum på minst 900 cm³. Det koster å måle på nytt. Det koster mer å godkjenne feil boks.

:::: {.panel-tabset}

### 1. Bygg og prøv {#gauge-lab}

#### Start med EV3

Bygg en skyvelære med én fast og én flyttbar plate. La en stram snor dreie en trommel på motor B uten pådrag.

![](../assets/ev3/rigg/gauge.svg){alt="En eske klemmes lett mellom to plater. En snor forbinder den flyttbare platen med trommelen på B." fig-align="center"}

1. Vis **grader dreid** på B i Brick Studio. Skyv den løse platen 1 cm. Hva skjer med tallet?
2. Skyv tilbake. Kommer dere til samme tall? Prøv med en LEGO-kloss mellom platene.

::: {.details title="Glipper snora?"}

Legg den uten overlapp. Eller la en fast ultralydsensor på 4 måle mot en bred, flat skyveplate. En rund boks kan sende ekkoet i feil retning.

:::

#### Fra vinkel til centimeter

- Kontroller ved tre kjente lengder med linjal. Nærm dere fra begge sider. Finn omregningen og største avvik.
- Mål diameter og høyde tre ganger på hver av tre bokser. Bruk samme rigg. Anslå feilgrensene $a$ og $b$ i cm.

**Klar for Python?** Lag en rad per boks med diameter, høyde og de to feilgrensene.

[Gå videre til Python](#gauge-code)

### 2. Python {#gauge-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvilken millimeter betyr mest?

Bruk $V(d,h)=\pi d^2h/4$. Finn begge partiellderiverte med enheter. Ved $d=10$ og $h=12$ cm, hva gir størst utslag, 1 mm ekstra diameter eller høyde?

Bruk `math.pi` og returner volum i cm³.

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

#### Fire prøvebokser

Forutsi hvilke endepunkter som gir minst volum. Sjekk særlig boks fire.

```{.pyodide-python}
#| label: ev3-gauge-investigate
#| task: "Undersøk hvordan to målefeil forplanter seg i en volumkontroll. Test et Tayloranslag med en restgrense."
maal = [(10.0, 12.0), (9.8, 12.0), (9.4, 12.0), (10.0, 11.9)]
a, b = 0.1, 0.2
for d, h in maal:
    print("Mulig diameter", d-a, d+a, "mulig høyde", h-b, h+b)
```

#### Egen måler i VS Code

1. Skriv en funksjon for lineært Tayloranslag når målene endres med $u,v$. Utvid $V(d+u,h+v)$ og finn det eksakte restleddet.
2. Begrens resten når $|u|\le a$ og $|v|\le b$. Kontroller at alle mulige mål er positive.
3. Bruk lineær del og restgrense til å finne et volumintervall. Godkjenn hvis hele intervallet er minst 900. Avvis hvis alt er under. Ellers må dere måle igjen.
4. Sammenlign med eksakt minimum og maksimum i hjørnene. Får boks fire samme svar?

[Gå videre til ny prøve](#gauge-research)

### 3. Ny prøve {#gauge-research}

#### Hvor dyr er forsiktighet?

Riktig avgjørelse gir 0 poeng, ny kontroll 1, feil avvisning 5 og feil godkjenning 20. Lavest sum vinner.

1. Velg feilmarginer før en annen gruppe kommer med tre ukjente bokser. Be om én nær grensen.
2. Mål med EV3. Gi hver boks et svar før dere ser lærerens referansemål.
3. Sammenlign summen med å sende alt til kontroll. Hvis dere alltid ber om kontroll, halver én målefeil i programmet. Hjelper det?

**Vis** en usikker boks, boks fire og poengregnskapet. Skill mellom målefeil og feilen i Tayloranslaget.

**Til muntlig.** Kan en riktig restgrense redde en feilkalibrert måler?

#### Åpent problem

Hvilket mål bør dere forbedre først når boksene har ulike proporsjoner?

::::

[Lenke til oppdraget](#gauge) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
