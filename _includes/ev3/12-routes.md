::::: {.details .ev3-job #routes title="[D4]{.nr} [Er korteste vei raskest?]{.case} [Kjør én etappe · grafer, BFS og DFS]{.gear}"}

Lageret får én ny forbindelse. Velg mellom øvre og nedre rad. Kunden vil ha pakken fra 0 til 11. Drift vil holde flest mulig stasjoner sammen.

:::: {.panel-tabset}

### 1. Bygg og prøv {#routes-lab}

#### Start med EV3

Bygg en vogn med to drivhjul og fargesensor 3 vendt ned. Teip én bred mørk stoppstripe på lyst gulv.

![](../assets/ev3/rigg/routes.svg){alt="En vogn med sensor 3 kjører mot en mørk stripe. Én etappe er 45 cm." fig-align="center"}

1. Slå av motorpådraget. Vis **reflektert lys** i Brick Studio. Skyv vogna fra gulv til teip. Velg et tall som skiller dem.
2. Sett vogna 45 cm unna. Kjør rolig til mørkt felt med egen tidsstopp. Klarer den å stoppe på stripa?

#### Ett strekk er nok

~~~text
 0 ── 1    2 ── 3
 │    │    │    │
 4 ── 5 ── 6 ── 7
 │    │    │    │
 8 ── 9   10 ── 11
~~~

Alle kanter går begge veier. Tilbudene er **1–2** og **9–10**. Start vendt fra 0 mot 1. Bruk en brikke på kartet og kjør samme strekk om igjen, eller teip hele kartet med 45 cm mellom kryssene og 30 cm fri kant.

- Mål tre rette etapper. Ta med tiden for å sette sensoren tilbake på lyst felt.
- Mål tre retningsskifter med en mal. Dere kan løfte vogna når den står. Tell bare **ekstra** tid ved sving.

**Klar for Python?** Oppgi sekunder per etappe og tillegg per sving. Hva koster to etapper og én sving?

[Gå videre til Python](#routes-code)

### 2. Python {#routes-code}

Bytt ut `pass`. Bruk `return` og trykk **Sjekk**. Kodevinduene starter hver for seg. Ta med funksjonen til VS Code.

#### Hvem er naboer?

List naboene til 5 og 6. Steng 5 på grunnkartet. Hvor mange kan dere nå fra 0? Tegn de to første nivåene i et bredde-først-tre på åpent kart.

Returner sorterte naboer i begge retninger. Stengt punkt har ingen naboer. `-1` betyr åpent kart.

```{.py-exercise}
#| label: ev3-routes-first
#| caption: Når er korteste vei raskest?
#| task: "Fullfør naboer(v, kanter, stengt). Hver kant er et par heltall og går begge veier. Returner en sortert liste over naboene som fortsatt kan nås direkte. Et stengt punkt har ingen naboer. -1 betyr ingen sperring."
def naboer(v, kanter, stengt):
    svar = []
    for a, b in kanter:
        # Vurder begge retningene og hopp over stengt punkt.
        pass
    return sorted(svar)

## TESTS ##
check(naboer(1, [(1, 3), (0, 1)], -1), [0, 3])
check(naboer(1, [(1, 3), (0, 1)], 3), [0])
check(naboer(1, [(1, 3)], 1), [])
```

#### Finn broen

Først kommer vannrette kanter, så loddrette. Hva skjer hvis 6 forsvinner?

```{.pyodide-python}
#| label: ev3-routes-investigate
#| task: "Bygg en graf og to søketrær. Velg et tiltak mot blokkering og kontroller reisekostnaden med roboten."
kanter = [(0,1),(2,3),(4,5),(5,6),(6,7),(8,9),(10,11)]
for i in range(8):
    kanter.append((i, i+4))
print(len(kanter), "kanter")
```

#### Tegn og programmer i VS Code

1. Skriv bredde-først-søk (BFS) med en liste som kø. Merk ved første besøk. Lagre forelderen og legg naboen bakerst.

::: {.details title="Starthjelp til køen og en ferdig funksjon for å hente stien"}

~~~python
ko = [0]
forelder = [-1]*12
forelder[0] = 0
les = 0
while les < len(ko):
    v = ko[les]
    les += 1
    for w in naboer(v, kanter, -1):
        pass
~~~

Bytt `pass` med en test på om `forelder[w]` fortsatt er `-1`. Etter 0 skal 1 og 4 stå i kø. Bytt ut `-1` i kallet til `naboer` ved sperring.

```python
def rute(forelder, maal):
    if forelder[maal] == -1:
        return []
    sti = [maal]
    while sti[-1] != 0:
        sti.append(forelder[sti[-1]])
    return sti[::-1]
```

Bruk `rute` når start har seg selv som forelder, alle andre foreldre er besøkt tidligere og uoppdagede punkter har `-1`.

:::

2. Tegn et dybde-først-tre (DFS) for hånd. Besøk laveste ledige nabo først i begge søk. Skill besøksrekkefølge fra ruten.
3. Test grunnkart og begge utvidelser med én sperring om gangen fra 1 til 10. Start nytt søk i hvert ubesøkt område. Tell største komponent og om 11 kan nås fra 0. Sammenlign snitt og verstefall.
4. Finn to like korte stier med forskjellig antall svinger. Forutsi kjøretidene med egne målinger.

[Gå videre til ny prøve](#routes-research)

### 3. Ny prøve {#routes-research}

#### Velg før noen stenger veien

1. Prøv to varslede stenginger. Med sannsynlighet 3/4 er 4 og 5 stengt. Ellers er 6 og 7 stengt. Fjern begge punktene og alle tilhørende kanter.
2. Regn ut leveringssjanse og forventet størrelse på største komponent for begge tilbud. Hvilket mål skiller dem? Velg kart og bestem hvordan dere avgjør uavgjort.
3. La en venn stenge ett punkt. Kjør to korte ruter som fortsatt er åpne. Sammenlign målt tidsforskjell med prognosen.

**Vis** ett tre fra hvert søk, én uavgjort sperretest, leveringssjanser og tidsforskjellen som påvirket rutevalget.

**Til muntlig.** Hvordan kan en sperring bryte søketreet selv om grafen fortsatt har en vei? Hva garanterer BFS?

#### Åpent problem

Hva må dere lagre i søket når ankomstretningen endrer tiden til neste kryss?

::::

[Lenke til oppdraget](#routes) · [Velg et annet](#valg) · [Innlevering](#arbeid)

:::::
