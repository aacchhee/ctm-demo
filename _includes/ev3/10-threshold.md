::::: {.details .ev3-job #threshold title="[D2]{.nr} [Virker én innstilling i alle høyder?]{.case} [Bygg et flyttbart lesestativ · mengder og kvantorer]{.gear}"}

Kunden vil ha én innstilling for alle kortleserne. Kan dere love det, eller må montøren velge etter høyden?

:::: {.panel-tabset}

### 1. Bygg og prøv {#threshold-lab}

#### Start med EV3

Bygg et stativ der fargesensor 3 kan festes i tre høyder. Lag en liten skjerm mot sidelys.

![](../assets/ev3/rigg/threshold.svg){alt="Samme kort leses fra tre høyder. Mål fra undersiden av sensoren til kortet." fig-align="center"}

1. Vis **reflektert lys** i Brick Studio. Legg ett grått kort under sensoren.
2. Flytt sensoren ett hull opp. Gjett om tallet blir større eller mindre. Prøv.

#### Lag et lite datasett

- Mål de tre høydene. Velg fire mørke og fire lyse gråkort. Legg ett av hver type til side.
- Les de seks andre to ganger i hver høyde. Bland rekkefølgen. Logg høyde, kjent klasse og refleksjon $R$.

**Klar for Python?** Sjekk at dere har 36 avlesninger. Finn høyeste mørke og laveste lyse verdi i hver høyde.

[Gå videre til Python](#threshold-code)

### 2. Python {#threshold-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvem får verdien på grensen?

Et kort er mørkt når $R<t$, ellers lyst. Prøv mørke 12 og 18, lyse 21 og 29. Hvilke heltall $t$ fra 0 til 100 virker? Tegn et Venn-diagram med en annen høyde som tillater 21, 22 og 23.

Returner `True` hvis `mork` er strengt under `t` og `lys` er minst `t`.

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

#### Prøv tre høyder

Endre siste mørke 21 til 20. Hva skjer med mulige terskler?

```{.pyodide-python}
#| label: ev3-threshold-investigate
#| task: "Finn mengder av terskler. Bruk snitt, union og kvantorer til å prøve en garanti for en kortleser."
kort = [([12, 18], [21, 29]), ([16, 20], [23, 28]), ([19, 21], [25, 31])]
for mork, lys in kort:
    print(max(mork), min(lys))
```

#### Egne kort i VS Code

1. Lag mengden $T(h)$ av alle terskler som virker i høyde $h$. Start med `set()` og bruk `.add(t)`. Finn snitt og union med `&` og `|`.
2. Lag tre eksempler. I det første er én høyde umulig. I det andre fungerer høydene bare hver for seg. I det tredje passer én terskel for alle. Prøv også verste målefeil på ±2 prosentpoeng innenfor 0–100.
3. La $G(h,t)$ bety at alle kort ved høyde $h$ leses riktig. Bevis én implikasjon og finn moteksempel til den omvendte.

$$\forall h\,\exists t\,G(h,t) \qquad\qquad \exists t\,\forall h\,G(h,t)$$

[Gå videre til ny prøve](#threshold-research)

### 3. Ny prøve {#threshold-research}

#### Hva tør dere love?

1. Velg én terskel eller en tabell med én per høyde. Sammenlign med en regel som kan be om ny måling.
2. Prøv alle heltallspar $0\le L\le U\le101$ med to løkker. Les mørkt ved $R<L$, lyst ved $R\ge U$ og be om ny måling ellers. Forkast par med feil. Velg det som avgjør flest.
3. Skriv garantien før dere åpner de to siste kortene. Bruk to lysfarger og et eget signal for usikkerhet på EV3. Prøv begge reglene i alle høyder uten å justere.

**Vis** riktige, gale og avviste kort per regel. Hva gjelder bare for disse kortene? Vis et tilfelle som skiller kvantorene.

**Til muntlig.** Hva sier en union med 30 tall om snittet? Lag to eksempler.

#### Åpent problem

Hvor smal kan usikkerhetssonen være uten feil ved ±2 prosentpoeng? Hvor mange må dere avvise?

::::

[Lenke til oppdraget](#threshold) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
