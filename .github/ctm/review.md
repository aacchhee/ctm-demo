# Check the proposed questions

Approve only if every question below has the intended difficulty, answer and feedback.
To change one, edit the course and wait for a fresh review.

## stack-tangent

History: a9703cffbf68f3888fd24ad3981e86ec74bdbaa1b2c47b492b32037643c0693e

### Variant 1 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-3})}$ i punktet $({2},f({2}))$. Funksjonen er ikke definert når $x={-3}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-3})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-3}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-3))/(x-(-3))^2]
    
    Tangenten har likning $y=$ __[(2-(3))/(2-(-3))+(3-(-3))/(2-(-3))^2*(x-(2))]

**Model answer**

    Den deriverte = (3-(-3))/(x-(-3))^2
    Tangentens høyreside = (2-(3))/(2-(-3))+(3-(-3))/(2-(-3))^2*(x-(2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-3}))-(x-({3}))}{(x-({-3}))^2}=\frac{ {3}-({-3}) }{(x-({-3}))^2}.$$
    Tangentpunktets høyde er $f({2})=\frac{ {2}-({3}) }{ {2}-({-3}) }$, og stigningstallet er $f'({2})=\frac{ {3}-({-3}) }{({2}-({-3}))^2}$.
    
    $$y=\frac{ {2}-({3}) }{ {2}-({-3}) }+\frac{ {3}-({-3}) }{({2}-({-3}))^2}(x-({2})).$$
    Kontroller at du får $f({2})$ når du setter inn $x={2}$ i likningen for linja. Er stigningstallet lik $f'({2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-3$)); tangentpunkt x0=$2$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "-3",
        "now": "-3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "2",
        "now": "2",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "6/(x + 3)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "6*x/25 - 17/25",
        "now": "(2-(3))/(2-(-3))+(3-(-3))/(2-(-3))^2*(x-(2))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(-3))/(x-(-3))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `b718c820464012a3` · `0bc6f1e96e3b17e33a91d28eb6a556f640bd96f8d00eda3680e6191ce1a08470` · `accfabbcca7c9750429ff9764960cf49dda86c3e47fbe6cb6ffe3ca1851f7bfc`

### Variant 2 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-3})}$ i punktet $({-2},f({-2}))$. Funksjonen er ikke definert når $x={-3}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-3})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-3}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-3))/(x-(-3))^2]
    
    Tangenten har likning $y=$ __[(-2-(3))/(-2-(-3))+(3-(-3))/(-2-(-3))^2*(x-(-2))]

**Model answer**

    Den deriverte = (3-(-3))/(x-(-3))^2
    Tangentens høyreside = (-2-(3))/(-2-(-3))+(3-(-3))/(-2-(-3))^2*(x-(-2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-3}))-(x-({3}))}{(x-({-3}))^2}=\frac{ {3}-({-3}) }{(x-({-3}))^2}.$$
    Tangentpunktets høyde er $f({-2})=\frac{ {-2}-({3}) }{ {-2}-({-3}) }$, og stigningstallet er $f'({-2})=\frac{ {3}-({-3}) }{({-2}-({-3}))^2}$.
    
    $$y=\frac{ {-2}-({3}) }{ {-2}-({-3}) }+\frac{ {3}-({-3}) }{({-2}-({-3}))^2}(x-({-2})).$$
    Kontroller at du får $f({-2})$ når du setter inn $x={-2}$ i likningen for linja. Er stigningstallet lik $f'({-2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-3$)); tangentpunkt x0=$-2$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "-3",
        "now": "-3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "-2",
        "now": "-2",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "6/(x + 3)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "6*x + 7",
        "now": "(-2-(3))/(-2-(-3))+(3-(-3))/(-2-(-3))^2*(x-(-2))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(-3))/(x-(-3))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `7042bfde4dc3ab25` · `6e5c7220c4b25eb1358e5287ba9fae9c63713e2cd5bd964af79792db2f3110c2` · `39165cc6cdefce4b652fd543da66f549dbf8bdec8ee1c87eeae50d90968954ca`

### Variant 3 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-3})}$ i punktet $({-1},f({-1}))$. Funksjonen er ikke definert når $x={-3}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-3})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-3}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-3))/(x-(-3))^2]
    
    Tangenten har likning $y=$ __[(-1-(3))/(-1-(-3))+(3-(-3))/(-1-(-3))^2*(x-(-1))]

**Model answer**

    Den deriverte = (3-(-3))/(x-(-3))^2
    Tangentens høyreside = (-1-(3))/(-1-(-3))+(3-(-3))/(-1-(-3))^2*(x-(-1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-3}))-(x-({3}))}{(x-({-3}))^2}=\frac{ {3}-({-3}) }{(x-({-3}))^2}.$$
    Tangentpunktets høyde er $f({-1})=\frac{ {-1}-({3}) }{ {-1}-({-3}) }$, og stigningstallet er $f'({-1})=\frac{ {3}-({-3}) }{({-1}-({-3}))^2}$.
    
    $$y=\frac{ {-1}-({3}) }{ {-1}-({-3}) }+\frac{ {3}-({-3}) }{({-1}-({-3}))^2}(x-({-1})).$$
    Kontroller at du får $f({-1})$ når du setter inn $x={-1}$ i likningen for linja. Er stigningstallet lik $f'({-1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-3$)); tangentpunkt x0=$-1$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "-3",
        "now": "-3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "-1",
        "now": "-1",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "6/(x + 3)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "3*x/2 - 1/2",
        "now": "(-1-(3))/(-1-(-3))+(3-(-3))/(-1-(-3))^2*(x-(-1))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(-3))/(x-(-3))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `89d0d7bb96137157` · `17c3eedb732ff466436df4d1fc410e0a4422a54661995af4ba4533e3093f7459` · `1c543f21f493556c643753ef0cda66d3d521758adae429a0bda04532e661b48c`

### Variant 4 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-3})}$ i punktet $({0},f({0}))$. Funksjonen er ikke definert når $x={-3}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-3})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-3}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-3))/(x-(-3))^2]
    
    Tangenten har likning $y=$ __[(0-(3))/(0-(-3))+(3-(-3))/(0-(-3))^2*(x-(0))]

**Model answer**

    Den deriverte = (3-(-3))/(x-(-3))^2
    Tangentens høyreside = (0-(3))/(0-(-3))+(3-(-3))/(0-(-3))^2*(x-(0))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-3}))-(x-({3}))}{(x-({-3}))^2}=\frac{ {3}-({-3}) }{(x-({-3}))^2}.$$
    Tangentpunktets høyde er $f({0})=\frac{ {0}-({3}) }{ {0}-({-3}) }$, og stigningstallet er $f'({0})=\frac{ {3}-({-3}) }{({0}-({-3}))^2}$.
    
    $$y=\frac{ {0}-({3}) }{ {0}-({-3}) }+\frac{ {3}-({-3}) }{({0}-({-3}))^2}(x-({0})).$$
    Kontroller at du får $f({0})$ når du setter inn $x={0}$ i likningen for linja. Er stigningstallet lik $f'({0})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-3$)); tangentpunkt x0=$0$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "-3",
        "now": "-3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "0",
        "now": "0",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "6/(x + 3)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "2*x/3 - 1",
        "now": "(0-(3))/(0-(-3))+(3-(-3))/(0-(-3))^2*(x-(0))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(-3))/(x-(-3))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `8a93a42d1674bdb4` · `65ab1e04563203aea1f0f8ed1d2f52fd8ad0b561d742fbfa596b70725df5c926` · `d4847ae82433c8dcc812f056c67e524063b2320a0efb0a5a98ef922a410240eb`

### Variant 5 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-3})}$ i punktet $({1},f({1}))$. Funksjonen er ikke definert når $x={-3}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-3})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-3}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-3))/(x-(-3))^2]
    
    Tangenten har likning $y=$ __[(1-(3))/(1-(-3))+(3-(-3))/(1-(-3))^2*(x-(1))]

**Model answer**

    Den deriverte = (3-(-3))/(x-(-3))^2
    Tangentens høyreside = (1-(3))/(1-(-3))+(3-(-3))/(1-(-3))^2*(x-(1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-3}))-(x-({3}))}{(x-({-3}))^2}=\frac{ {3}-({-3}) }{(x-({-3}))^2}.$$
    Tangentpunktets høyde er $f({1})=\frac{ {1}-({3}) }{ {1}-({-3}) }$, og stigningstallet er $f'({1})=\frac{ {3}-({-3}) }{({1}-({-3}))^2}$.
    
    $$y=\frac{ {1}-({3}) }{ {1}-({-3}) }+\frac{ {3}-({-3}) }{({1}-({-3}))^2}(x-({1})).$$
    Kontroller at du får $f({1})$ når du setter inn $x={1}$ i likningen for linja. Er stigningstallet lik $f'({1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-3$)); tangentpunkt x0=$1$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "-3",
        "now": "-3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "6/(x + 3)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "3*x/8 - 7/8",
        "now": "(1-(3))/(1-(-3))+(3-(-3))/(1-(-3))^2*(x-(1))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(-3))/(x-(-3))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `7e5085cfe049f4ef` · `fc53f538fe7275899e2b55ba0debc644e954ba16c1da62f09ebcb261a4e9ac68` · `1688e0b01466344c6cb83579e8a2c3ea20d10acbddaedc02d39f97973b98d75c`

### Variant 6 (changed)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({1})}$ i punktet $({2},f({2}))$. Funksjonen er ikke definert når $x={1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(1))/(x-(1))^2]
    
    Tangenten har likning $y=$ __[(2-(3))/(2-(1))+(3-(1))/(2-(1))^2*(x-(2))]

**Model answer**

    Den deriverte = (3-(1))/(x-(1))^2
    Tangentens høyreside = (2-(3))/(2-(1))+(3-(1))/(2-(1))^2*(x-(2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Previous grading rules**

    Mode = equivalent
    Domain check off (default)
    Close decimal values accepted (default)
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({1}))-(x-({3}))}{(x-({1}))^2}=\frac{ {3}-({1}) }{(x-({1}))^2}.$$
    Tangentpunktets høyde er $f({2})=\frac{ {2}-({3}) }{ {2}-({1}) }$, og stigningstallet er $f'({2})=\frac{ {3}-({1}) }{({2}-({1}))^2}$.
    
    $$y=\frac{ {2}-({3}) }{ {2}-({1}) }+\frac{ {3}-({1}) }{({2}-({1}))^2}(x-({2})).$$
    Kontroller at du får $f({2})$ når du setter inn $x={2}$ i likningen for linja. Er stigningstallet lik $f'({2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($1$)); tangentpunkt x0=$2$.

**Changes**

    [
      {
        "category": "variables",
        "name": "x",
        "was": "x",
        "now": "x",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p1",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "p2",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "variables",
        "name": "x0",
        "was": "2",
        "now": "2",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "u derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "v derivert",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "f derivert",
        "was": "2/(x - 1)^2",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Tangentens høyreside",
        "was": "2*x - 5",
        "now": "(2-(3))/(2-(1))+(3-(1))/(2-(1))^2*(x-(2))",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Den deriverte",
        "was": null,
        "now": "(3-(1))/(x-(1))^2",
        "changed": true
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `a9701ab252c3e241` · `2cfa62e2a904cf720c8db6af45eda4ecc7144eb1d3a379435b95149d07215436` · `a0f935bb71585b9ea4e4491dee192822642ed9d979072944387b5da7d6a8e13c`

### Proposal 7 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({1})}$ i punktet $({-2},f({-2}))$. Funksjonen er ikke definert når $x={1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(1))/(x-(1))^2]
    
    Tangenten har likning $y=$ __[(-2-(3))/(-2-(1))+(3-(1))/(-2-(1))^2*(x-(-2))]

**Model answer**

    Den deriverte = (3-(1))/(x-(1))^2
    Tangentens høyreside = (-2-(3))/(-2-(1))+(3-(1))/(-2-(1))^2*(x-(-2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({1}))-(x-({3}))}{(x-({1}))^2}=\frac{ {3}-({1}) }{(x-({1}))^2}.$$
    Tangentpunktets høyde er $f({-2})=\frac{ {-2}-({3}) }{ {-2}-({1}) }$, og stigningstallet er $f'({-2})=\frac{ {3}-({1}) }{({-2}-({1}))^2}$.
    
    $$y=\frac{ {-2}-({3}) }{ {-2}-({1}) }+\frac{ {3}-({1}) }{({-2}-({1}))^2}(x-({-2})).$$
    Kontroller at du får $f({-2})$ når du setter inn $x={-2}$ i likningen for linja. Er stigningstallet lik $f'({-2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($1$)); tangentpunkt x0=$-2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `6019e79b72e9a466` · `d838ad0e6c19108d67ca56c4733dda4838c271e0fb633b69adee3e161acfc826` · `997d53d68bdd26f8ffe5e3c10ce88107baa306f7b75496a670d04ea8451ff4cd`

### Proposal 8 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({1})}$ i punktet $({-1},f({-1}))$. Funksjonen er ikke definert når $x={1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(1))/(x-(1))^2]
    
    Tangenten har likning $y=$ __[(-1-(3))/(-1-(1))+(3-(1))/(-1-(1))^2*(x-(-1))]

**Model answer**

    Den deriverte = (3-(1))/(x-(1))^2
    Tangentens høyreside = (-1-(3))/(-1-(1))+(3-(1))/(-1-(1))^2*(x-(-1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({1}))-(x-({3}))}{(x-({1}))^2}=\frac{ {3}-({1}) }{(x-({1}))^2}.$$
    Tangentpunktets høyde er $f({-1})=\frac{ {-1}-({3}) }{ {-1}-({1}) }$, og stigningstallet er $f'({-1})=\frac{ {3}-({1}) }{({-1}-({1}))^2}$.
    
    $$y=\frac{ {-1}-({3}) }{ {-1}-({1}) }+\frac{ {3}-({1}) }{({-1}-({1}))^2}(x-({-1})).$$
    Kontroller at du får $f({-1})$ når du setter inn $x={-1}$ i likningen for linja. Er stigningstallet lik $f'({-1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($1$)); tangentpunkt x0=$-1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `ffe840059f865e0e` · `fec606db32a20d03af0c2c2c284fb20b7b4403a3c077613080680a1518d8ad07` · `be4c59a56ad3a9004003425fac54a414aaa132d67ca963bc0da9f7bf7c06fa3d`

### Proposal 9 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({1})}$ i punktet $({0},f({0}))$. Funksjonen er ikke definert når $x={1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(1))/(x-(1))^2]
    
    Tangenten har likning $y=$ __[(0-(3))/(0-(1))+(3-(1))/(0-(1))^2*(x-(0))]

**Model answer**

    Den deriverte = (3-(1))/(x-(1))^2
    Tangentens høyreside = (0-(3))/(0-(1))+(3-(1))/(0-(1))^2*(x-(0))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({1}))-(x-({3}))}{(x-({1}))^2}=\frac{ {3}-({1}) }{(x-({1}))^2}.$$
    Tangentpunktets høyde er $f({0})=\frac{ {0}-({3}) }{ {0}-({1}) }$, og stigningstallet er $f'({0})=\frac{ {3}-({1}) }{({0}-({1}))^2}$.
    
    $$y=\frac{ {0}-({3}) }{ {0}-({1}) }+\frac{ {3}-({1}) }{({0}-({1}))^2}(x-({0})).$$
    Kontroller at du får $f({0})$ når du setter inn $x={0}$ i likningen for linja. Er stigningstallet lik $f'({0})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($1$)); tangentpunkt x0=$0$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `d10dd804cc9731d9` · `e4f5130f52ce62aad685c16fbdacac5879bf1a263b12626cb285681ccc55ce38` · `4b71e7de02922efae7c07f9bce167d70ade440232efdec6b7034d53fcebea2d8`

### Proposal 10 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({4})}$ i punktet $({0},f({0}))$. Funksjonen er ikke definert når $x={4}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({4})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {4}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(4))/(x-(4))^2]
    
    Tangenten har likning $y=$ __[(0-(3))/(0-(4))+(3-(4))/(0-(4))^2*(x-(0))]

**Model answer**

    Den deriverte = (3-(4))/(x-(4))^2
    Tangentens høyreside = (0-(3))/(0-(4))+(3-(4))/(0-(4))^2*(x-(0))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({4}))-(x-({3}))}{(x-({4}))^2}=\frac{ {3}-({4}) }{(x-({4}))^2}.$$
    Tangentpunktets høyde er $f({0})=\frac{ {0}-({3}) }{ {0}-({4}) }$, og stigningstallet er $f'({0})=\frac{ {3}-({4}) }{({0}-({4}))^2}$.
    
    $$y=\frac{ {0}-({3}) }{ {0}-({4}) }+\frac{ {3}-({4}) }{({0}-({4}))^2}(x-({0})).$$
    Kontroller at du får $f({0})$ når du setter inn $x={0}$ i likningen for linja. Er stigningstallet lik $f'({0})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($4$)); tangentpunkt x0=$0$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `859b26e60dde8b33` · `4e84420d2658907e14aab9d1a501f444fe663c50411e8ef2e807a7bdee515d14` · `92da934cac4544fa1b7e3c6dc16e2a7d931e2aa45ca63ff981eeba3a61bcf5d8`

### Proposal 11 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({4})}$ i punktet $({-1},f({-1}))$. Funksjonen er ikke definert når $x={4}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({4})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {4}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(4))/(x-(4))^2]
    
    Tangenten har likning $y=$ __[(-1-(3))/(-1-(4))+(3-(4))/(-1-(4))^2*(x-(-1))]

**Model answer**

    Den deriverte = (3-(4))/(x-(4))^2
    Tangentens høyreside = (-1-(3))/(-1-(4))+(3-(4))/(-1-(4))^2*(x-(-1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({4}))-(x-({3}))}{(x-({4}))^2}=\frac{ {3}-({4}) }{(x-({4}))^2}.$$
    Tangentpunktets høyde er $f({-1})=\frac{ {-1}-({3}) }{ {-1}-({4}) }$, og stigningstallet er $f'({-1})=\frac{ {3}-({4}) }{({-1}-({4}))^2}$.
    
    $$y=\frac{ {-1}-({3}) }{ {-1}-({4}) }+\frac{ {3}-({4}) }{({-1}-({4}))^2}(x-({-1})).$$
    Kontroller at du får $f({-1})$ når du setter inn $x={-1}$ i likningen for linja. Er stigningstallet lik $f'({-1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($4$)); tangentpunkt x0=$-1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `161c8de72dff5a10` · `d7829b3f88c71a2ba46a77754145b4058a9a0a68391041aa77fa0c87b9499d6e` · `68de8bdc545c4ef5b4dbe056081070500433765d34b590e9445e474d1fd8dbda`

### Proposal 12 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({4})}$ i punktet $({-2},f({-2}))$. Funksjonen er ikke definert når $x={4}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({4})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {4}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(4))/(x-(4))^2]
    
    Tangenten har likning $y=$ __[(-2-(3))/(-2-(4))+(3-(4))/(-2-(4))^2*(x-(-2))]

**Model answer**

    Den deriverte = (3-(4))/(x-(4))^2
    Tangentens høyreside = (-2-(3))/(-2-(4))+(3-(4))/(-2-(4))^2*(x-(-2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({4}))-(x-({3}))}{(x-({4}))^2}=\frac{ {3}-({4}) }{(x-({4}))^2}.$$
    Tangentpunktets høyde er $f({-2})=\frac{ {-2}-({3}) }{ {-2}-({4}) }$, og stigningstallet er $f'({-2})=\frac{ {3}-({4}) }{({-2}-({4}))^2}$.
    
    $$y=\frac{ {-2}-({3}) }{ {-2}-({4}) }+\frac{ {3}-({4}) }{({-2}-({4}))^2}(x-({-2})).$$
    Kontroller at du får $f({-2})$ når du setter inn $x={-2}$ i likningen for linja. Er stigningstallet lik $f'({-2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($4$)); tangentpunkt x0=$-2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `9f59a115ea2fcf49` · `3954f3fcacd1c6f7577a32c283e8c250fcb4a20640336c98853e2f45825c7aab` · `c72f2463d1013634f74887b48dd7433e12ad2301d833a1e662ce9f80663a45a7`

### Proposal 13 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({4})}$ i punktet $({2},f({2}))$. Funksjonen er ikke definert når $x={4}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({4})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {4}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(4))/(x-(4))^2]
    
    Tangenten har likning $y=$ __[(2-(3))/(2-(4))+(3-(4))/(2-(4))^2*(x-(2))]

**Model answer**

    Den deriverte = (3-(4))/(x-(4))^2
    Tangentens høyreside = (2-(3))/(2-(4))+(3-(4))/(2-(4))^2*(x-(2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({4}))-(x-({3}))}{(x-({4}))^2}=\frac{ {3}-({4}) }{(x-({4}))^2}.$$
    Tangentpunktets høyde er $f({2})=\frac{ {2}-({3}) }{ {2}-({4}) }$, og stigningstallet er $f'({2})=\frac{ {3}-({4}) }{({2}-({4}))^2}$.
    
    $$y=\frac{ {2}-({3}) }{ {2}-({4}) }+\frac{ {3}-({4}) }{({2}-({4}))^2}(x-({2})).$$
    Kontroller at du får $f({2})$ når du setter inn $x={2}$ i likningen for linja. Er stigningstallet lik $f'({2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($4$)); tangentpunkt x0=$2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `875cb984a49666b6` · `cc251497524bb2c2a9f17bb8ff4ec6921b04042edc533783e0e53785535faa3c` · `953c65aca815246c36bdad93b8ec231bab66b8c34434fea124afbbc0cbae5354`

### Proposal 14 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({4})}$ i punktet $({1},f({1}))$. Funksjonen er ikke definert når $x={4}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({4})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {4}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(4))/(x-(4))^2]
    
    Tangenten har likning $y=$ __[(1-(3))/(1-(4))+(3-(4))/(1-(4))^2*(x-(1))]

**Model answer**

    Den deriverte = (3-(4))/(x-(4))^2
    Tangentens høyreside = (1-(3))/(1-(4))+(3-(4))/(1-(4))^2*(x-(1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({4}))-(x-({3}))}{(x-({4}))^2}=\frac{ {3}-({4}) }{(x-({4}))^2}.$$
    Tangentpunktets høyde er $f({1})=\frac{ {1}-({3}) }{ {1}-({4}) }$, og stigningstallet er $f'({1})=\frac{ {3}-({4}) }{({1}-({4}))^2}$.
    
    $$y=\frac{ {1}-({3}) }{ {1}-({4}) }+\frac{ {3}-({4}) }{({1}-({4}))^2}(x-({1})).$$
    Kontroller at du får $f({1})$ når du setter inn $x={1}$ i likningen for linja. Er stigningstallet lik $f'({1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($4$)); tangentpunkt x0=$1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `a4e9606d4ef4c40c` · `1527a65a03fc2bb37f04fc6519420b76c6b904afa5041d113b1d3fd5c8db0964` · `bee297ab3e580638b8d0b504b2549eb67c8c3e82647004ba9a326429f7574975`

### Proposal 15 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-1})}$ i punktet $({2},f({2}))$. Funksjonen er ikke definert når $x={-1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-1))/(x-(-1))^2]
    
    Tangenten har likning $y=$ __[(2-(3))/(2-(-1))+(3-(-1))/(2-(-1))^2*(x-(2))]

**Model answer**

    Den deriverte = (3-(-1))/(x-(-1))^2
    Tangentens høyreside = (2-(3))/(2-(-1))+(3-(-1))/(2-(-1))^2*(x-(2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-1}))-(x-({3}))}{(x-({-1}))^2}=\frac{ {3}-({-1}) }{(x-({-1}))^2}.$$
    Tangentpunktets høyde er $f({2})=\frac{ {2}-({3}) }{ {2}-({-1}) }$, og stigningstallet er $f'({2})=\frac{ {3}-({-1}) }{({2}-({-1}))^2}$.
    
    $$y=\frac{ {2}-({3}) }{ {2}-({-1}) }+\frac{ {3}-({-1}) }{({2}-({-1}))^2}(x-({2})).$$
    Kontroller at du får $f({2})$ når du setter inn $x={2}$ i likningen for linja. Er stigningstallet lik $f'({2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-1$)); tangentpunkt x0=$2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `751fe1b9c669162b` · `e6e441b6ad95827b46c66eaf144a9f62a395c949a41502f06d109fa36f9fde93` · `76e4d04d60d76cfe0067c662128e95854bb29b70732e57468c07d43d76e7f0f5`

### Proposal 16 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-1})}$ i punktet $({1},f({1}))$. Funksjonen er ikke definert når $x={-1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-1))/(x-(-1))^2]
    
    Tangenten har likning $y=$ __[(1-(3))/(1-(-1))+(3-(-1))/(1-(-1))^2*(x-(1))]

**Model answer**

    Den deriverte = (3-(-1))/(x-(-1))^2
    Tangentens høyreside = (1-(3))/(1-(-1))+(3-(-1))/(1-(-1))^2*(x-(1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-1}))-(x-({3}))}{(x-({-1}))^2}=\frac{ {3}-({-1}) }{(x-({-1}))^2}.$$
    Tangentpunktets høyde er $f({1})=\frac{ {1}-({3}) }{ {1}-({-1}) }$, og stigningstallet er $f'({1})=\frac{ {3}-({-1}) }{({1}-({-1}))^2}$.
    
    $$y=\frac{ {1}-({3}) }{ {1}-({-1}) }+\frac{ {3}-({-1}) }{({1}-({-1}))^2}(x-({1})).$$
    Kontroller at du får $f({1})$ når du setter inn $x={1}$ i likningen for linja. Er stigningstallet lik $f'({1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-1$)); tangentpunkt x0=$1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `9503f010c079f721` · `9e50c4042b156e23683b4bf32fd4d96c9683b4e6776d03a42eda3b3f3ebe647e` · `fad6ca4aa0f8039e3fcc06748b26c2f9babda7e4d18e88576d3e9722485b3c3a`

### Proposal 17 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-1})}$ i punktet $({0},f({0}))$. Funksjonen er ikke definert når $x={-1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-1))/(x-(-1))^2]
    
    Tangenten har likning $y=$ __[(0-(3))/(0-(-1))+(3-(-1))/(0-(-1))^2*(x-(0))]

**Model answer**

    Den deriverte = (3-(-1))/(x-(-1))^2
    Tangentens høyreside = (0-(3))/(0-(-1))+(3-(-1))/(0-(-1))^2*(x-(0))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-1}))-(x-({3}))}{(x-({-1}))^2}=\frac{ {3}-({-1}) }{(x-({-1}))^2}.$$
    Tangentpunktets høyde er $f({0})=\frac{ {0}-({3}) }{ {0}-({-1}) }$, og stigningstallet er $f'({0})=\frac{ {3}-({-1}) }{({0}-({-1}))^2}$.
    
    $$y=\frac{ {0}-({3}) }{ {0}-({-1}) }+\frac{ {3}-({-1}) }{({0}-({-1}))^2}(x-({0})).$$
    Kontroller at du får $f({0})$ når du setter inn $x={0}$ i likningen for linja. Er stigningstallet lik $f'({0})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-1$)); tangentpunkt x0=$0$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `5292dccadcc30408` · `f9c45a9111432bc11ef1630aca6a662a6f137c5d086d19a9726a46d9b4170941` · `1ee3c319d2a7fb56adc220fe479aa4e75c726905a0b5f729624e26bf2087f5de`

### Proposal 18 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-1})}$ i punktet $({-2},f({-2}))$. Funksjonen er ikke definert når $x={-1}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-1})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-1}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-1))/(x-(-1))^2]
    
    Tangenten har likning $y=$ __[(-2-(3))/(-2-(-1))+(3-(-1))/(-2-(-1))^2*(x-(-2))]

**Model answer**

    Den deriverte = (3-(-1))/(x-(-1))^2
    Tangentens høyreside = (-2-(3))/(-2-(-1))+(3-(-1))/(-2-(-1))^2*(x-(-2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-1}))-(x-({3}))}{(x-({-1}))^2}=\frac{ {3}-({-1}) }{(x-({-1}))^2}.$$
    Tangentpunktets høyde er $f({-2})=\frac{ {-2}-({3}) }{ {-2}-({-1}) }$, og stigningstallet er $f'({-2})=\frac{ {3}-({-1}) }{({-2}-({-1}))^2}$.
    
    $$y=\frac{ {-2}-({3}) }{ {-2}-({-1}) }+\frac{ {3}-({-1}) }{({-2}-({-1}))^2}(x-({-2})).$$
    Kontroller at du får $f({-2})$ når du setter inn $x={-2}$ i likningen for linja. Er stigningstallet lik $f'({-2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-1$)); tangentpunkt x0=$-2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `407c7fce47ce196f` · `c5079b0222384ec26669a0c27375895abf7ebfc901f8b3f8393804922303a9e2` · `e3e3b8f5add18466f31da7a383641b2c25f63c776e7a298c70791ba337276ee5`

### Proposal 19 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-2})}$ i punktet $({1},f({1}))$. Funksjonen er ikke definert når $x={-2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-2))/(x-(-2))^2]
    
    Tangenten har likning $y=$ __[(1-(3))/(1-(-2))+(3-(-2))/(1-(-2))^2*(x-(1))]

**Model answer**

    Den deriverte = (3-(-2))/(x-(-2))^2
    Tangentens høyreside = (1-(3))/(1-(-2))+(3-(-2))/(1-(-2))^2*(x-(1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-2}))-(x-({3}))}{(x-({-2}))^2}=\frac{ {3}-({-2}) }{(x-({-2}))^2}.$$
    Tangentpunktets høyde er $f({1})=\frac{ {1}-({3}) }{ {1}-({-2}) }$, og stigningstallet er $f'({1})=\frac{ {3}-({-2}) }{({1}-({-2}))^2}$.
    
    $$y=\frac{ {1}-({3}) }{ {1}-({-2}) }+\frac{ {3}-({-2}) }{({1}-({-2}))^2}(x-({1})).$$
    Kontroller at du får $f({1})$ når du setter inn $x={1}$ i likningen for linja. Er stigningstallet lik $f'({1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-2$)); tangentpunkt x0=$1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `5cc25077ab540910` · `27b83b1bbfd2e169538d6ed6519c851b9bf08f31b87751a96f172f16eba442a3` · `83d667526ab107e64b88414c842564d49cb32272a105040b1055fb8d96892af0`

### Proposal 20 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-2})}$ i punktet $({2},f({2}))$. Funksjonen er ikke definert når $x={-2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-2))/(x-(-2))^2]
    
    Tangenten har likning $y=$ __[(2-(3))/(2-(-2))+(3-(-2))/(2-(-2))^2*(x-(2))]

**Model answer**

    Den deriverte = (3-(-2))/(x-(-2))^2
    Tangentens høyreside = (2-(3))/(2-(-2))+(3-(-2))/(2-(-2))^2*(x-(2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-2}))-(x-({3}))}{(x-({-2}))^2}=\frac{ {3}-({-2}) }{(x-({-2}))^2}.$$
    Tangentpunktets høyde er $f({2})=\frac{ {2}-({3}) }{ {2}-({-2}) }$, og stigningstallet er $f'({2})=\frac{ {3}-({-2}) }{({2}-({-2}))^2}$.
    
    $$y=\frac{ {2}-({3}) }{ {2}-({-2}) }+\frac{ {3}-({-2}) }{({2}-({-2}))^2}(x-({2})).$$
    Kontroller at du får $f({2})$ når du setter inn $x={2}$ i likningen for linja. Er stigningstallet lik $f'({2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-2$)); tangentpunkt x0=$2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `fe59b0311b8dae78` · `740fc4be483a269e03ca58b22ca5512acaea7bfa1ec821018fd9634d2b5641a3` · `e6fe86012a1075a4428bddd5e894ffe13f83ed6d97a397241870876937c06431`

### Proposal 21 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-2})}$ i punktet $({-1},f({-1}))$. Funksjonen er ikke definert når $x={-2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-2))/(x-(-2))^2]
    
    Tangenten har likning $y=$ __[(-1-(3))/(-1-(-2))+(3-(-2))/(-1-(-2))^2*(x-(-1))]

**Model answer**

    Den deriverte = (3-(-2))/(x-(-2))^2
    Tangentens høyreside = (-1-(3))/(-1-(-2))+(3-(-2))/(-1-(-2))^2*(x-(-1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-2}))-(x-({3}))}{(x-({-2}))^2}=\frac{ {3}-({-2}) }{(x-({-2}))^2}.$$
    Tangentpunktets høyde er $f({-1})=\frac{ {-1}-({3}) }{ {-1}-({-2}) }$, og stigningstallet er $f'({-1})=\frac{ {3}-({-2}) }{({-1}-({-2}))^2}$.
    
    $$y=\frac{ {-1}-({3}) }{ {-1}-({-2}) }+\frac{ {3}-({-2}) }{({-1}-({-2}))^2}(x-({-1})).$$
    Kontroller at du får $f({-1})$ når du setter inn $x={-1}$ i likningen for linja. Er stigningstallet lik $f'({-1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-2$)); tangentpunkt x0=$-1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `cb9bb58397aa5d82` · `ac3ca0be364b0a18451594032d251af820b6b9a9e364c283247869eaebc06918` · `7cd96bc45a87b69b86ab5944ea95783ea6f03db83286ba89ce06db8a4f6013d8`

### Proposal 22 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({-2})}$ i punktet $({0},f({0}))$. Funksjonen er ikke definert når $x={-2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({-2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {-2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(-2))/(x-(-2))^2]
    
    Tangenten har likning $y=$ __[(0-(3))/(0-(-2))+(3-(-2))/(0-(-2))^2*(x-(0))]

**Model answer**

    Den deriverte = (3-(-2))/(x-(-2))^2
    Tangentens høyreside = (0-(3))/(0-(-2))+(3-(-2))/(0-(-2))^2*(x-(0))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({-2}))-(x-({3}))}{(x-({-2}))^2}=\frac{ {3}-({-2}) }{(x-({-2}))^2}.$$
    Tangentpunktets høyde er $f({0})=\frac{ {0}-({3}) }{ {0}-({-2}) }$, og stigningstallet er $f'({0})=\frac{ {3}-({-2}) }{({0}-({-2}))^2}$.
    
    $$y=\frac{ {0}-({3}) }{ {0}-({-2}) }+\frac{ {3}-({-2}) }{({0}-({-2}))^2}(x-({0})).$$
    Kontroller at du får $f({0})$ når du setter inn $x={0}$ i likningen for linja. Er stigningstallet lik $f'({0})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($-2$)); tangentpunkt x0=$0$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `6ed02b7855f3d6cf` · `c69998a077286c44cd9d3fc68d939909e53b7c352dc8e31023869f170b0e1b4c` · `e9c148e7db81fcab94dfb457b15cff97391f81c75fd3a45e509089e787b1d9ad`

### Proposal 23 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({2})}$ i punktet $({1},f({1}))$. Funksjonen er ikke definert når $x={2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(2))/(x-(2))^2]
    
    Tangenten har likning $y=$ __[(1-(3))/(1-(2))+(3-(2))/(1-(2))^2*(x-(1))]

**Model answer**

    Den deriverte = (3-(2))/(x-(2))^2
    Tangentens høyreside = (1-(3))/(1-(2))+(3-(2))/(1-(2))^2*(x-(1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({2}))-(x-({3}))}{(x-({2}))^2}=\frac{ {3}-({2}) }{(x-({2}))^2}.$$
    Tangentpunktets høyde er $f({1})=\frac{ {1}-({3}) }{ {1}-({2}) }$, og stigningstallet er $f'({1})=\frac{ {3}-({2}) }{({1}-({2}))^2}$.
    
    $$y=\frac{ {1}-({3}) }{ {1}-({2}) }+\frac{ {3}-({2}) }{({1}-({2}))^2}(x-({1})).$$
    Kontroller at du får $f({1})$ når du setter inn $x={1}$ i likningen for linja. Er stigningstallet lik $f'({1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($2$)); tangentpunkt x0=$1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `9609b942a2310f24` · `097a5f4583be7ff52d99e705cb0dd48a4c854eceb6903adadad55a044b0fede4` · `40c103a2280731e3531e08b83e51964d55dae564a46cec16717025c3673a022a`

### Proposal 24 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({2})}$ i punktet $({-2},f({-2}))$. Funksjonen er ikke definert når $x={2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(2))/(x-(2))^2]
    
    Tangenten har likning $y=$ __[(-2-(3))/(-2-(2))+(3-(2))/(-2-(2))^2*(x-(-2))]

**Model answer**

    Den deriverte = (3-(2))/(x-(2))^2
    Tangentens høyreside = (-2-(3))/(-2-(2))+(3-(2))/(-2-(2))^2*(x-(-2))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({2}))-(x-({3}))}{(x-({2}))^2}=\frac{ {3}-({2}) }{(x-({2}))^2}.$$
    Tangentpunktets høyde er $f({-2})=\frac{ {-2}-({3}) }{ {-2}-({2}) }$, og stigningstallet er $f'({-2})=\frac{ {3}-({2}) }{({-2}-({2}))^2}$.
    
    $$y=\frac{ {-2}-({3}) }{ {-2}-({2}) }+\frac{ {3}-({2}) }{({-2}-({2}))^2}(x-({-2})).$$
    Kontroller at du får $f({-2})$ når du setter inn $x={-2}$ i likningen for linja. Er stigningstallet lik $f'({-2})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($2$)); tangentpunkt x0=$-2$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `584f989a7f793cbe` · `48d61297fe7048e69ee956976b2287bed5e0dfd444534d81258c03043d624c91` · `ed81812ef533f9c814686ef28396b4c08d221b49104720e4fadcafe08654c471`

### Proposal 25 (new)

**Question**

    Finn den deriverte $f'(x)$ og likningen for tangenten til grafen til $f(x)=\dfrac{x-({3})}{x-({2})}$ i punktet $({-1},f({-1}))$. Funksjonen er ikke definert når $x={2}$.
    Bruk brøkregelen $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$, med $u(x)=x-({3})$ og $v(x)=x-({2})$.
    Finn først $u'(x)$ og $v'(x)$ på kladdearket. Skriv **eksakte svar** i de to feltene. Bruk brøk hvis du ellers må avrunde. Skriv bare høyresiden, uten å bruke «diff».
    Den deriverte skal være definert for alle $x\ne {2}$, og tangentlinja for alle reelle $x$.
    
    $f'(x)=$ __[(3-(2))/(x-(2))^2]
    
    Tangenten har likning $y=$ __[(-1-(3))/(-1-(2))+(3-(2))/(-1-(2))^2*(x-(-1))]

**Model answer**

    Den deriverte = (3-(2))/(x-(2))^2
    Tangentens høyreside = (-1-(3))/(-1-(2))+(3-(2))/(-1-(2))^2*(x-(-1))

**Grading rules**

    Mode = equivalent
    Domain check on
    Decimals must match exactly
    vars = x
    Partial credit on

**Solution**

    Vi har $u'(x)=1$ og $v'(x)=1$. Brøkregelen gir
    
    $$f'(x)=\frac{(x-({2}))-(x-({3}))}{(x-({2}))^2}=\frac{ {3}-({2}) }{(x-({2}))^2}.$$
    Tangentpunktets høyde er $f({-1})=\frac{ {-1}-({3}) }{ {-1}-({2}) }$, og stigningstallet er $f'({-1})=\frac{ {3}-({2}) }{({-1}-({2}))^2}$.
    
    $$y=\frac{ {-1}-({3}) }{ {-1}-({2}) }+\frac{ {3}-({2}) }{({-1}-({2}))^2}(x-({-1})).$$
    Kontroller at du får $f({-1})$ når du setter inn $x={-1}$ i likningen for linja. Er stigningstallet lik $f'({-1})$? Hvis fortegnet er feil, sjekk rekkefølgen på leddene i telleren i brøkregelen.
    
    I **Utforsk tangenten** kan du flytte tangentpunktet og se hvordan stigningstallet endres. Tallene i figuren er avrundet.

**Teacher note**

    f(x)=(x-($3$))/(x-($2$)); tangentpunkt x0=$-1$.

**Examples checked**

    [
      {
        "name": "Likeverdige uttrykk for den deriverte og linja",
        "answers": [
          "diff((x-p1)/(x-p2), x)",
          "expand((x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2)"
        ],
        "expect": "correct"
      },
      {
        "name": "Omvendt fortegn i brøkregelen",
        "answers": [
          "(p2-p1)/(x-p2)^2",
          "(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "wrong",
          "correct"
        ],
        "score": 0.5
      },
      {
        "name": "Riktig stigningstall med feil høyde",
        "answers": [
          "(p1-p2)/(x-p2)^2",
          "1+(x0-p1)/(x0-p2)+(p1-p2)*(x-x0)/(x0-p2)^2"
        ],
        "expect": [
          "correct",
          "wrong"
        ],
        "score": 0.5
      }
    ]

Tests passed. Record `3bd52f624756e6bb` · `e992626c29ac6f1da29099bcde9d280a1d0f91b8d9fc91534a7ad68ceaac0b0d` · `3a91395e1d14c3d0fe84718294c1efdbb38ad95d1160524b88730a733b13edb4`

## stack-triangles

History: 58b1fed909727b8caad9740084885d4dc548a0563cfa73f04e7cdb37543e796c

### Variant 1 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={6}$ og $BC={10}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[10/sqrt(6^2+10^2)]

**Model answer**

    Lengdeforholdet EF/DF = 10/sqrt(6^2+10^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{10}}{\sqrt{{6}^2+{10}^2}}\approx {0.857}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$6$, BC=$10$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "6",
        "now": "6",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "4",
        "now": "4",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "10",
        "now": "10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "5*sqrt(34)/34",
        "now": "5*sqrt(34)/34",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "5*sqrt(34)/34",
        "now": "5*sqrt(34)/34",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `4030bb3ecd25326b` · `cf1107d53f42a2f05ee02b1acf5fb4dc21d534d144df78fcb9a8d1663f827a1c` · `8013b875042950904de078dd4bb8b3bf7097445f1151c7d1b72ae7f08506608d`

### Variant 2 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={6}$ og $BC={7}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[7/sqrt(6^2+7^2)]

**Model answer**

    Lengdeforholdet EF/DF = 7/sqrt(6^2+7^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{7}}{\sqrt{{6}^2+{7}^2}}\approx {0.759}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$6$, BC=$7$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "6",
        "now": "6",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "7",
        "now": "7",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "7*sqrt(85)/85",
        "now": "7*sqrt(85)/85",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "7*sqrt(85)/85",
        "now": "7*sqrt(85)/85",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `6b763411002fa739` · `b0c7eae1ff69e6060610858ea02d3e8cda8794a9ea1fb31eecd8294e2c604f60` · `9ef47934d44c34411f124ac278d0f3d5fa903de9983fcb63071870d5258cf17a`

### Variant 3 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={6}$ og $BC={8}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[8/sqrt(6^2+8^2)]

**Model answer**

    Lengdeforholdet EF/DF = 8/sqrt(6^2+8^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{8}}{\sqrt{{6}^2+{8}^2}}\approx {0.800}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$6$, BC=$8$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "6",
        "now": "6",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "2",
        "now": "2",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "8",
        "now": "8",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "4/5",
        "now": "4/5",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "4/5",
        "now": "4/5",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `21e292381653ab62` · `567220a4396bd7b771ed871318ad46bc651a7326595299fc998e3714a01d2474` · `7724a351da08eb8736ffd58f3b23faed99c78fa4ed4d80ec88c6fb9caafccb0a`

### Variant 4 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={6}$ og $BC={9}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[9/sqrt(6^2+9^2)]

**Model answer**

    Lengdeforholdet EF/DF = 9/sqrt(6^2+9^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{9}}{\sqrt{{6}^2+{9}^2}}\approx {0.832}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$6$, BC=$9$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "6",
        "now": "6",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "9",
        "now": "9",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "3*sqrt(13)/13",
        "now": "3*sqrt(13)/13",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "3*sqrt(13)/13",
        "now": "3*sqrt(13)/13",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `a418531966a050b4` · `0413761b3c700de819d2b92fecb99a1f33efba0fac3124e13e2e4781ab21127f` · `ed244d36953bb58c5da09dda1a69ff18cd818151fee272326de5d9d6a6fff41d`

### Variant 5 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={7}$ og $BC={8}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[8/sqrt(7^2+8^2)]

**Model answer**

    Lengdeforholdet EF/DF = 8/sqrt(7^2+8^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{8}}{\sqrt{{7}^2+{8}^2}}\approx {0.753}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$7$, BC=$8$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "7",
        "now": "7",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "8",
        "now": "8",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "8*sqrt(113)/113",
        "now": "8*sqrt(113)/113",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "8*sqrt(113)/113",
        "now": "8*sqrt(113)/113",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `3d9caeadc3600cf6` · `27b4b59357b9089b8869583e9b883ddcce6f20343c626e5717d0c65735db3bc0` · `5c175258db712e7b0fc956b96d6d3bbde7e83bac281d182b696c9240007885a2`

### Variant 6 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={7}$ og $BC={11}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[11/sqrt(7^2+11^2)]

**Model answer**

    Lengdeforholdet EF/DF = 11/sqrt(7^2+11^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{11}}{\sqrt{{7}^2+{11}^2}}\approx {0.844}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$7$, BC=$11$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "7",
        "now": "7",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "4",
        "now": "4",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "11",
        "now": "11",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "11*sqrt(170)/170",
        "now": "11*sqrt(170)/170",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "11*sqrt(170)/170",
        "now": "11*sqrt(170)/170",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `0a4e8408ca419eac` · `789cc857d4c029e3cd77120280d5953555a4403149cb38e65620b9238df4473e` · `87f3579622e4e1344a206db846fd33942fc60ebf61e4fdbbd2fd792c1a32390c`

### Variant 7 (changed)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={7}$ og $BC={10}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[10/sqrt(7^2+10^2)]

**Model answer**

    Lengdeforholdet EF/DF = 10/sqrt(7^2+10^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{10}}{\sqrt{{7}^2+{10}^2}}\approx {0.819}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$7$, BC=$10$. Rettvinklede, formlike trekanter.

**Changes**

    [
      {
        "category": "variables",
        "name": "ab",
        "was": "7",
        "now": "7",
        "changed": false
      },
      {
        "category": "variables",
        "name": "offset",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "bc",
        "was": "10",
        "now": "10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "ratio",
        "was": "10*sqrt(149)/149",
        "now": "10*sqrt(149)/149",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Lengdeforholdet EF/DF",
        "was": "10*sqrt(149)/149",
        "now": "10*sqrt(149)/149",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `feabab28213cf34e` · `dcffcabc9f25d8d9f15453cf8073e81943124dcb5d1813b152df54354f9d86c6` · `f352ccefd2258cb804eb94a2a2d39336daaacd5be96c2d035c9b1ea85d9a46a1`

### Proposal 8 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={7}$ og $BC={9}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[9/sqrt(7^2+9^2)]

**Model answer**

    Lengdeforholdet EF/DF = 9/sqrt(7^2+9^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{9}}{\sqrt{{7}^2+{9}^2}}\approx {0.789}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$7$, BC=$9$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `eb45d3ff71c8e6f1` · `dd1e8c23ac40d7d3f0a1cdd65c55c92eb9481498710575820f28f49dd7cf50b4` · `d2b06fbf55694760ced1e9d11c261d7fe419a63ec3ee4e49b4116ea9a1835b51`

### Proposal 9 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={8}$ og $BC={10}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[10/sqrt(8^2+10^2)]

**Model answer**

    Lengdeforholdet EF/DF = 10/sqrt(8^2+10^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{10}}{\sqrt{{8}^2+{10}^2}}\approx {0.781}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$8$, BC=$10$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `e1b93cd9d57a5d54` · `297af8ec3df6136a6d213b8713d61b69988e7e0a3560939a5452ae673739dca0` · `4f138cc5c51d035878f69c82e029a839ebc39cd66d0e616b446df8c8bd9b9e7e`

### Proposal 10 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={8}$ og $BC={11}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[11/sqrt(8^2+11^2)]

**Model answer**

    Lengdeforholdet EF/DF = 11/sqrt(8^2+11^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{11}}{\sqrt{{8}^2+{11}^2}}\approx {0.809}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$8$, BC=$11$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `b297ddd659d09b2d` · `3c87acd1174eb41e13e1d9c14319f5ff319ff895072cc5a35f98a46ebf0a76b4` · `6644fb485d4eb21ad7bd287bc48af806b91a9e2bc8db8d8b6052c2c8e04c633c`

### Proposal 11 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={8}$ og $BC={12}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[12/sqrt(8^2+12^2)]

**Model answer**

    Lengdeforholdet EF/DF = 12/sqrt(8^2+12^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{12}}{\sqrt{{8}^2+{12}^2}}\approx {0.832}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$8$, BC=$12$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `2d9085826d582dfc` · `89b59c4239eefd8abdb07854bd4942af2eb9261e713d5bfda927d91fde5a4194` · `23de9f734a2dcee759ca510dbfb477a53c91f10e4ae35157ee264b121344e21a`

### Proposal 12 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={8}$ og $BC={9}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[9/sqrt(8^2+9^2)]

**Model answer**

    Lengdeforholdet EF/DF = 9/sqrt(8^2+9^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{9}}{\sqrt{{8}^2+{9}^2}}\approx {0.747}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$8$, BC=$9$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `127806d000fbc6a9` · `baa5d533e82b8ff9d71acce95b0ef5712c6b7c2a1a075355c06403ceb3f2b572` · `568b85da2c7f6d7738851f421994066e28a31c79bed901280c208b27a417e39f`

### Proposal 13 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={3}$ og $BC={4}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[4/sqrt(3^2+4^2)]

**Model answer**

    Lengdeforholdet EF/DF = 4/sqrt(3^2+4^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{4}}{\sqrt{{3}^2+{4}^2}}\approx {0.800}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$3$, BC=$4$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `9a3c319121fb2492` · `766fdc1c44ce56641d8f37a10913e6c98d001c23644e1e081f17ef76af7d976f` · `4116b284685b6741d02723517a2bfd81414127c08e0b8c4e8b2310da7023de64`

### Proposal 14 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={3}$ og $BC={7}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[7/sqrt(3^2+7^2)]

**Model answer**

    Lengdeforholdet EF/DF = 7/sqrt(3^2+7^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{7}}{\sqrt{{3}^2+{7}^2}}\approx {0.919}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$3$, BC=$7$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `442556ca24e4df4c` · `abe43ec7b460f65d331e0973e49f24dc7e41f86f58afb2dfceef649bf51fb2e4` · `accaf5cd4fda228d1963969a9899faf8f1bacd8eedb6c104459c5b5e07f815cc`

### Proposal 15 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={3}$ og $BC={6}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[6/sqrt(3^2+6^2)]

**Model answer**

    Lengdeforholdet EF/DF = 6/sqrt(3^2+6^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{6}}{\sqrt{{3}^2+{6}^2}}\approx {0.894}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$3$, BC=$6$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `5f66acdabb843625` · `167bb979a5550b14bb8be76ead59e166b7e2b88d426dd3a53dff3434dfcd75c2` · `f8818faa90ca4630ce8fe6d09bfb253949f9617a9fedea5a4dca70480595f10d`

### Proposal 16 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={3}$ og $BC={5}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[5/sqrt(3^2+5^2)]

**Model answer**

    Lengdeforholdet EF/DF = 5/sqrt(3^2+5^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{5}}{\sqrt{{3}^2+{5}^2}}\approx {0.857}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$3$, BC=$5$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `7f7f32cac79729e7` · `e6c61ac7f1dcd7e6bc89f8cc8a5d842d7fef738d8126c8ea548b44b7a199a199` · `4e5bee323fde5a322da4424be292c1d7afa302faa4ad3485f06da59db6172328`

### Proposal 17 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={4}$ og $BC={5}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[5/sqrt(4^2+5^2)]

**Model answer**

    Lengdeforholdet EF/DF = 5/sqrt(4^2+5^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{5}}{\sqrt{{4}^2+{5}^2}}\approx {0.781}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$4$, BC=$5$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `3eced9727990dd2c` · `e801419139c74abdff5f8a149a120102766917fb1325f696673a0cbbd33a91cf` · `4e57dd6f681ee2e7477e721ea08fff7384b7d4a30022a68e3fceedfea9613b16`

### Proposal 18 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={4}$ og $BC={8}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[8/sqrt(4^2+8^2)]

**Model answer**

    Lengdeforholdet EF/DF = 8/sqrt(4^2+8^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{8}}{\sqrt{{4}^2+{8}^2}}\approx {0.894}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$4$, BC=$8$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `045c0d6f269f87c0` · `83b65d2a5b65ba4cc4e2f52e00c4cd6eb949d951de2d6eda92290e9bfaf6316a` · `04ee1e0c30bb448e9988319a023765cb72e7f5b8afe0dd91a8a106c132b90e1e`

### Proposal 19 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={4}$ og $BC={7}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[7/sqrt(4^2+7^2)]

**Model answer**

    Lengdeforholdet EF/DF = 7/sqrt(4^2+7^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{7}}{\sqrt{{4}^2+{7}^2}}\approx {0.868}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$4$, BC=$7$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `6a72b41b107ca6b7` · `280002925e3e9174aff1bfdfda9592c73e031a36946b13cdb07ae1abe71b7a27` · `9eb77733fe9dc4e9e1d3c7d4b39e1b101c637d93cae2931aca4b3f40892d51b7`

### Proposal 20 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={4}$ og $BC={6}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[6/sqrt(4^2+6^2)]

**Model answer**

    Lengdeforholdet EF/DF = 6/sqrt(4^2+6^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{6}}{\sqrt{{4}^2+{6}^2}}\approx {0.832}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$4$, BC=$6$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `5df1ef84ca30e50e` · `1a25fbc35ad7267fbccee6dfee2d5e13f59fe857feba1719b115acc7fe41af40` · `9aabc2ec17778860b5e5bab11cec2a5518adc4f91b468d59f57432efd97af714`

### Proposal 21 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={5}$ og $BC={6}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[6/sqrt(5^2+6^2)]

**Model answer**

    Lengdeforholdet EF/DF = 6/sqrt(5^2+6^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{6}}{\sqrt{{5}^2+{6}^2}}\approx {0.768}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$5$, BC=$6$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `9eccad2bf252a506` · `4138fe905e87b17e9700124bfbaf9fcb3f131e143042e6699ea74bb8371bf927` · `ca3b02f1002a8ba2e9f5eca1be5636998e049c4c3dcb04bf2f3e77bcf010d884`

### Proposal 22 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={5}$ og $BC={7}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[7/sqrt(5^2+7^2)]

**Model answer**

    Lengdeforholdet EF/DF = 7/sqrt(5^2+7^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{7}}{\sqrt{{5}^2+{7}^2}}\approx {0.814}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$5$, BC=$7$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `9fa9b10c18364651` · `ec9595a098723ff4c8c536649698e5414d6d19e0ac591cec82e89a99e1ceccec` · `f7ab5aa35e2a94b969442acf75a28357ced371b710795795106f8e7fe1830729`

### Proposal 23 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={5}$ og $BC={8}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[8/sqrt(5^2+8^2)]

**Model answer**

    Lengdeforholdet EF/DF = 8/sqrt(5^2+8^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{8}}{\sqrt{{5}^2+{8}^2}}\approx {0.848}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$5$, BC=$8$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `14a927ef84f9c78a` · `a933b7790f144dff15184506b532da8997d582cae3745f89e822a96edde9b5db` · `909bc68cc103164233abf7144020d916281b05222559363ac00cffe7576d50fe`

### Proposal 24 (new)

**Question**

    I trekantene $ABC$ og $DEF$ er $\angle B=\angle E=90^\circ$ og $\angle C=\angle F$.
    $AB={5}$ og $BC={9}$. Finn forholdet $EF/DF$.
    Bruk lengdene $AB$ og $BC$ fra oppgaven. Målene for $EF$ og $DF$ i figuren er avrundet.
    Svar med et eksakt uttrykk eller med minst **tre desimaler**. Avrund først til slutt.
    
    $\displaystyle\frac{EF}{DF}=$ _[9/sqrt(5^2+9^2)]

**Model answer**

    Lengdeforholdet EF/DF = 9/sqrt(5^2+9^2)

**Grading rules**

    Mode = numeric
    tolerance = 0.0005
    Partial credit off (default)

**Solution**

    Trekantene er formlike fordi to par vinkler er like. Siden $EF$ svarer til $BC$ og hypotenusen $DF$ svarer til $AC$, får vi
    
    $$\frac{EF}{DF}=\frac{BC}{AC}=\frac{{9}}{\sqrt{{5}^2+{9}^2}}\approx {0.874}.$$
    Når du endrer størrelsen på trekant $DEF$, blir begge lengdene ganget med samme faktor. Derfor er forholdet uendret. Fikk du et tall større enn 1? Sjekk at hypotenusen står i nevneren. Hvis bare siste desimal er feil, prøv igjen uten å avrunde underveis.

**Teacher note**

    AB=$5$, BC=$9$. Rettvinklede, formlike trekanter.

**Examples checked**

    [
      {
        "name": "Tre desimaler etter siste regneoperasjon",
        "answers": [
          "floor(1000*ratio+1/2)/1000"
        ],
        "expect": "correct"
      },
      {
        "name": "Én tusendel over avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)+1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Én tusendel under avrundet svar",
        "answers": [
          "(floor(1000*ratio+1/2)-1)/1000"
        ],
        "expect": "wrong"
      },
      {
        "name": "Feil katet",
        "answers": [
          "ab/sqrt(ab^2+bc^2)"
        ],
        "expect": "wrong"
      },
      {
        "name": "Omvendt forhold",
        "answers": [
          "1/ratio"
        ],
        "expect": "wrong"
      }
    ]

Tests passed. Record `e1a9a3963a3c4cd1` · `2850d757b24389703c5e73e6fee8c483f55fd89f93342a4339dd14d0fa690510` · `129c6cb45088d718c2eb4b130d345238925c15da52eb3fbcaf7c9ca3d0253e8a`

## stack-values

History: bbc6370e624aba5654ad19c4decf91698c4c77e3ebb2f8bc55098934e0fe854d

### Variant 1 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.600})\approx$ _[1], $\cos({1.600})\approx$ _[-3/100]\
    $\sin({4.500})\approx$ _[-49/50], $\cos({4.500})\approx$ _[-21/100]
    
    Vinkler i **grader**:\
    $\sin({40}^\circ)\approx$ _[16/25], $\cos({40}^\circ)\approx$ _[77/100]\
    $\sin({160}^\circ)\approx$ _[17/50], $\cos({160}^\circ)\approx$ _[-47/50]

**Model answer**

    Sinus til første radianvinkel = 1
    Cosinus til første radianvinkel = -3/100
    Sinus til andre radianvinkel = -49/50
    Cosinus til andre radianvinkel = -21/100
    Sinus til første gradvinkel = 16/25
    Cosinus til første gradvinkel = 77/100
    Sinus til andre gradvinkel = 17/50
    Cosinus til andre gradvinkel = -47/50

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.600}$ | ${1.00}$ | ${-0.03}$ |
    | ${4.500}$ | ${-0.98}$ | ${-0.21}$ |
    | ${40}^\circ$ | ${0.64}$ | ${0.77}$ |
    | ${160}^\circ$ | ${0.34}$ | ${-0.94}$ |

**Teacher note**

    Radianer $1.600$, $4.500$; grader $40$, $160$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "8",
        "now": "8",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "8/5",
        "now": "8/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "9/2",
        "now": "9/2",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "40",
        "now": "40",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "160",
        "now": "160",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "-3/100",
        "now": "-3/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-49/50",
        "now": "-49/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-21/100",
        "now": "-21/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "16/25",
        "now": "16/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "77/100",
        "now": "77/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "17/50",
        "now": "17/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-47/50",
        "now": "-47/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "-29/1000",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-49/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-21/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "16/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "77/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "17/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-47/50",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "-29/1000",
        "now": "-3/100",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-49/50",
        "now": "-49/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-21/100",
        "now": "-21/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "16/25",
        "now": "16/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "77/100",
        "now": "77/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "17/50",
        "now": "17/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-47/50",
        "now": "-47/50",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `1da549e5f48b33d4` · `f6bba588a75da5a1732045a41ecb209c12b24846852040a1be6b455b46037388` · `5f1f088471579dbcbd9cee6e3bcfa0d5923331c1e2c82b19021da3bd66b0d963`

### Variant 2 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.500})\approx$ _[1], $\cos({1.500})\approx$ _[7/100]\
    $\sin({4.400})\approx$ _[-19/20], $\cos({4.400})\approx$ _[-31/100]
    
    Vinkler i **grader**:\
    $\sin({35}^\circ)\approx$ _[57/100], $\cos({35}^\circ)\approx$ _[41/50]\
    $\sin({155}^\circ)\approx$ _[21/50], $\cos({155}^\circ)\approx$ _[-91/100]

**Model answer**

    Sinus til første radianvinkel = 1
    Cosinus til første radianvinkel = 7/100
    Sinus til andre radianvinkel = -19/20
    Cosinus til andre radianvinkel = -31/100
    Sinus til første gradvinkel = 57/100
    Cosinus til første gradvinkel = 41/50
    Sinus til andre gradvinkel = 21/50
    Cosinus til andre gradvinkel = -91/100

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.500}$ | ${1.00}$ | ${0.07}$ |
    | ${4.400}$ | ${-0.95}$ | ${-0.31}$ |
    | ${35}^\circ$ | ${0.57}$ | ${0.82}$ |
    | ${155}^\circ$ | ${0.42}$ | ${-0.91}$ |

**Teacher note**

    Radianer $1.500$, $4.400$; grader $35$, $155$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "7",
        "now": "7",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "3/2",
        "now": "3/2",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "22/5",
        "now": "22/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "35",
        "now": "35",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "155",
        "now": "155",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "7/100",
        "now": "7/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-19/20",
        "now": "-19/20",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-31/100",
        "now": "-31/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "57/100",
        "now": "57/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "41/50",
        "now": "41/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "21/50",
        "now": "21/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-91/100",
        "now": "-91/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "1",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "71/1000",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-19/20",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-31/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "57/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "41/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "21/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-91/100",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "1",
        "now": "1",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "71/1000",
        "now": "7/100",
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-19/20",
        "now": "-19/20",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-31/100",
        "now": "-31/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "57/100",
        "now": "57/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "41/50",
        "now": "41/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "21/50",
        "now": "21/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-91/100",
        "now": "-91/100",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `d52ccaccc92feca3` · `a6ddf78ecbb9f8f30580401707c7daac1d68db157960ff0b5232d5f4418f899b` · `4e069eba57614a403393fa44b73d13f6f76bc4360b8ed1b7f6dad877c34701f7`

### Variant 3 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.400})\approx$ _[99/100], $\cos({1.400})\approx$ _[17/100]\
    $\sin({4.300})\approx$ _[-23/25], $\cos({4.300})\approx$ _[-2/5]
    
    Vinkler i **grader**:\
    $\sin({30}^\circ)\approx$ _[1/2], $\cos({30}^\circ)\approx$ _[87/100]\
    $\sin({150}^\circ)\approx$ _[1/2], $\cos({150}^\circ)\approx$ _[-87/100]

**Model answer**

    Sinus til første radianvinkel = 99/100
    Cosinus til første radianvinkel = 17/100
    Sinus til andre radianvinkel = -23/25
    Cosinus til andre radianvinkel = -2/5
    Sinus til første gradvinkel = 1/2
    Cosinus til første gradvinkel = 87/100
    Sinus til andre gradvinkel = 1/2
    Cosinus til andre gradvinkel = -87/100

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.400}$ | ${0.99}$ | ${0.17}$ |
    | ${4.300}$ | ${-0.92}$ | ${-0.40}$ |
    | ${30}^\circ$ | ${0.50}$ | ${0.87}$ |
    | ${150}^\circ$ | ${0.50}$ | ${-0.87}$ |

**Teacher note**

    Radianer $1.400$, $4.300$; grader $30$, $150$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "6",
        "now": "6",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "7/5",
        "now": "7/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "43/10",
        "now": "43/10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "30",
        "now": "30",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "150",
        "now": "150",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "99/100",
        "now": "99/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "17/100",
        "now": "17/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-23/25",
        "now": "-23/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-2/5",
        "now": "-2/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "1/2",
        "now": "1/2",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "87/100",
        "now": "87/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "1/2",
        "now": "1/2",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-87/100",
        "now": "-87/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "99/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "17/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-23/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-2/5",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "1/2",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "87/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "1/2",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-87/100",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "99/100",
        "now": "99/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "17/100",
        "now": "17/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-23/25",
        "now": "-23/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-2/5",
        "now": "-2/5",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "1/2",
        "now": "1/2",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "87/100",
        "now": "87/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "1/2",
        "now": "1/2",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-87/100",
        "now": "-87/100",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `a4a9e6c14581ad37` · `e821e6c198f69a9f923cb4af93958040e76d9766d142e4055c32475cc6506631` · `10487dcf5580d6730cbcaf177afaa815a62f224e513f48e9153ed4bcc41ec462`

### Variant 4 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.300})\approx$ _[24/25], $\cos({1.300})\approx$ _[27/100]\
    $\sin({4.200})\approx$ _[-87/100], $\cos({4.200})\approx$ _[-49/100]
    
    Vinkler i **grader**:\
    $\sin({25}^\circ)\approx$ _[21/50], $\cos({25}^\circ)\approx$ _[91/100]\
    $\sin({145}^\circ)\approx$ _[57/100], $\cos({145}^\circ)\approx$ _[-41/50]

**Model answer**

    Sinus til første radianvinkel = 24/25
    Cosinus til første radianvinkel = 27/100
    Sinus til andre radianvinkel = -87/100
    Cosinus til andre radianvinkel = -49/100
    Sinus til første gradvinkel = 21/50
    Cosinus til første gradvinkel = 91/100
    Sinus til andre gradvinkel = 57/100
    Cosinus til andre gradvinkel = -41/50

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.300}$ | ${0.96}$ | ${0.27}$ |
    | ${4.200}$ | ${-0.87}$ | ${-0.49}$ |
    | ${25}^\circ$ | ${0.42}$ | ${0.91}$ |
    | ${145}^\circ$ | ${0.57}$ | ${-0.82}$ |

**Teacher note**

    Radianer $1.300$, $4.200$; grader $25$, $145$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "5",
        "now": "5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "13/10",
        "now": "13/10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "21/5",
        "now": "21/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "25",
        "now": "25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "145",
        "now": "145",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "24/25",
        "now": "24/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "27/100",
        "now": "27/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-87/100",
        "now": "-87/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-49/100",
        "now": "-49/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "21/50",
        "now": "21/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "91/100",
        "now": "91/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "57/100",
        "now": "57/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-41/50",
        "now": "-41/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "24/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "27/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-87/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-49/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "21/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "91/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "57/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-41/50",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "24/25",
        "now": "24/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "27/100",
        "now": "27/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-87/100",
        "now": "-87/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-49/100",
        "now": "-49/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "21/50",
        "now": "21/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "91/100",
        "now": "91/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "57/100",
        "now": "57/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-41/50",
        "now": "-41/50",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `86fa496aa5743017` · `ec5713fe181408558fcbd2b9767cc27577c89791e8541708cb43b2db268b7744` · `a4cf9bfac9d4deb94591083c080d5537a1e4228148c47946605ca2224a22714f`

### Variant 5 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.200})\approx$ _[93/100], $\cos({1.200})\approx$ _[9/25]\
    $\sin({4.100})\approx$ _[-41/50], $\cos({4.100})\approx$ _[-57/100]
    
    Vinkler i **grader**:\
    $\sin({20}^\circ)\approx$ _[17/50], $\cos({20}^\circ)\approx$ _[47/50]\
    $\sin({140}^\circ)\approx$ _[16/25], $\cos({140}^\circ)\approx$ _[-77/100]

**Model answer**

    Sinus til første radianvinkel = 93/100
    Cosinus til første radianvinkel = 9/25
    Sinus til andre radianvinkel = -41/50
    Cosinus til andre radianvinkel = -57/100
    Sinus til første gradvinkel = 17/50
    Cosinus til første gradvinkel = 47/50
    Sinus til andre gradvinkel = 16/25
    Cosinus til andre gradvinkel = -77/100

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.200}$ | ${0.93}$ | ${0.36}$ |
    | ${4.100}$ | ${-0.82}$ | ${-0.57}$ |
    | ${20}^\circ$ | ${0.34}$ | ${0.94}$ |
    | ${140}^\circ$ | ${0.64}$ | ${-0.77}$ |

**Teacher note**

    Radianer $1.200$, $4.100$; grader $20$, $140$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "4",
        "now": "4",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "6/5",
        "now": "6/5",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "41/10",
        "now": "41/10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "20",
        "now": "20",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "140",
        "now": "140",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "93/100",
        "now": "93/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "9/25",
        "now": "9/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-41/50",
        "now": "-41/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-57/100",
        "now": "-57/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "17/50",
        "now": "17/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "47/50",
        "now": "47/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "16/25",
        "now": "16/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-77/100",
        "now": "-77/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "93/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "9/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-41/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-57/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "17/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "47/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "16/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-77/100",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "93/100",
        "now": "93/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "9/25",
        "now": "9/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-41/50",
        "now": "-41/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-57/100",
        "now": "-57/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "17/50",
        "now": "17/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "47/50",
        "now": "47/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "16/25",
        "now": "16/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-77/100",
        "now": "-77/100",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `b42b5f0ad5c54380` · `92ad45db219019b478be4191d012425c8dd9a70b87a74af7d6a6222dcb766e5a` · `1fc6b0440fadce44df1c820c7870cd9d4d7a037957526924b088f25151e58c66`

### Variant 6 (changed)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.100})\approx$ _[89/100], $\cos({1.100})\approx$ _[9/20]\
    $\sin({4.000})\approx$ _[-19/25], $\cos({4.000})\approx$ _[-13/20]
    
    Vinkler i **grader**:\
    $\sin({15}^\circ)\approx$ _[13/50], $\cos({15}^\circ)\approx$ _[97/100]\
    $\sin({135}^\circ)\approx$ _[71/100], $\cos({135}^\circ)\approx$ _[-71/100]

**Model answer**

    Sinus til første radianvinkel = 89/100
    Cosinus til første radianvinkel = 9/20
    Sinus til andre radianvinkel = -19/25
    Cosinus til andre radianvinkel = -13/20
    Sinus til første gradvinkel = 13/50
    Cosinus til første gradvinkel = 97/100
    Sinus til andre gradvinkel = 71/100
    Cosinus til andre gradvinkel = -71/100

**Grading rules**

    Mode = custom
    Partial credit on

**Previous grading rules**

    Mode = numeric
    tolerance = 0.02
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.100}$ | ${0.89}$ | ${0.45}$ |
    | ${4.000}$ | ${-0.76}$ | ${-0.65}$ |
    | ${15}^\circ$ | ${0.26}$ | ${0.97}$ |
    | ${135}^\circ$ | ${0.71}$ | ${-0.71}$ |

**Teacher note**

    Radianer $1.100$, $4.000$; grader $15$, $135$. Avlesningstoleranse 0.02.

**Changes**

    [
      {
        "category": "variables",
        "name": "k",
        "was": "3",
        "now": "3",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r1",
        "was": "11/10",
        "now": "11/10",
        "changed": false
      },
      {
        "category": "variables",
        "name": "r2",
        "was": "4",
        "now": "4",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d1",
        "was": "15",
        "now": "15",
        "changed": false
      },
      {
        "category": "variables",
        "name": "d2",
        "was": "135",
        "now": "135",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s1",
        "was": "89/100",
        "now": "89/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c1",
        "was": "9/20",
        "now": "9/20",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s2",
        "was": "-19/25",
        "now": "-19/25",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c2",
        "was": "-13/20",
        "now": "-13/20",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s3",
        "was": "13/50",
        "now": "13/50",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c3",
        "was": "97/100",
        "now": "97/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "s4",
        "was": "71/100",
        "now": "71/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "c4",
        "was": "-71/100",
        "now": "-71/100",
        "changed": false
      },
      {
        "category": "variables",
        "name": "t1",
        "was": "89/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t2",
        "was": "9/20",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t3",
        "was": "-19/25",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t4",
        "was": "-13/20",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t5",
        "was": "13/50",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t6",
        "was": "97/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t7",
        "was": "71/100",
        "now": null,
        "changed": true
      },
      {
        "category": "variables",
        "name": "t8",
        "was": "-71/100",
        "now": null,
        "changed": true
      },
      {
        "category": "teacher",
        "name": "Sinus til første radianvinkel",
        "was": "89/100",
        "now": "89/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første radianvinkel",
        "was": "9/20",
        "now": "9/20",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre radianvinkel",
        "was": "-19/25",
        "now": "-19/25",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre radianvinkel",
        "was": "-13/20",
        "now": "-13/20",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til første gradvinkel",
        "was": "13/50",
        "now": "13/50",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til første gradvinkel",
        "was": "97/100",
        "now": "97/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Sinus til andre gradvinkel",
        "was": "71/100",
        "now": "71/100",
        "changed": false
      },
      {
        "category": "teacher",
        "name": "Cosinus til andre gradvinkel",
        "was": "-71/100",
        "now": "-71/100",
        "changed": false
      }
    ]

**Previous decision**

    {
      "status": "approved",
      "by": "person",
      "person": "automation:AC-authorized"
    }

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `cfda4486db8a97e6` · `532bc4cc555751eb3b7cb9fd0e698175809a266d8fef683f59f0d5d2d935a377` · `3c0f5037da6edce53a36a0b52d33a74229a418780e6c49534da9f43b22bd5151`

### Proposal 7 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({1.000})\approx$ _[21/25], $\cos({1.000})\approx$ _[27/50]\
    $\sin({3.900})\approx$ _[-69/100], $\cos({3.900})\approx$ _[-73/100]
    
    Vinkler i **grader**:\
    $\sin({10}^\circ)\approx$ _[17/100], $\cos({10}^\circ)\approx$ _[49/50]\
    $\sin({130}^\circ)\approx$ _[77/100], $\cos({130}^\circ)\approx$ _[-16/25]

**Model answer**

    Sinus til første radianvinkel = 21/25
    Cosinus til første radianvinkel = 27/50
    Sinus til andre radianvinkel = -69/100
    Cosinus til andre radianvinkel = -73/100
    Sinus til første gradvinkel = 17/100
    Cosinus til første gradvinkel = 49/50
    Sinus til andre gradvinkel = 77/100
    Cosinus til andre gradvinkel = -16/25

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${1.000}$ | ${0.84}$ | ${0.54}$ |
    | ${3.900}$ | ${-0.69}$ | ${-0.73}$ |
    | ${10}^\circ$ | ${0.17}$ | ${0.98}$ |
    | ${130}^\circ$ | ${0.77}$ | ${-0.64}$ |

**Teacher note**

    Radianer $1.000$, $3.900$; grader $10$, $130$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `e502e240503a9ad0` · `bc281e974c01c432a83d7f597fa5ffbe004ed6aa84f3a32c8b4611ea11db3a5b` · `07b07bfc6b19dfca9c0a463d1b88eec74c825295dfb23b619d6dfeae654cf146`

### Proposal 8 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.960})\approx$ _[41/50], $\cos({0.960})\approx$ _[57/100]\
    $\sin({3.800})\approx$ _[-61/100], $\cos({3.800})\approx$ _[-79/100]
    
    Vinkler i **grader**:\
    $\sin({5}^\circ)\approx$ _[9/100], $\cos({5}^\circ)\approx$ _[1]\
    $\sin({125}^\circ)\approx$ _[41/50], $\cos({125}^\circ)\approx$ _[-57/100]

**Model answer**

    Sinus til første radianvinkel = 41/50
    Cosinus til første radianvinkel = 57/100
    Sinus til andre radianvinkel = -61/100
    Cosinus til andre radianvinkel = -79/100
    Sinus til første gradvinkel = 9/100
    Cosinus til første gradvinkel = 1
    Sinus til andre gradvinkel = 41/50
    Cosinus til andre gradvinkel = -57/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.960}$ | ${0.82}$ | ${0.57}$ |
    | ${3.800}$ | ${-0.61}$ | ${-0.79}$ |
    | ${5}^\circ$ | ${0.09}$ | ${1.00}$ |
    | ${125}^\circ$ | ${0.82}$ | ${-0.57}$ |

**Teacher note**

    Radianer $0.960$, $3.800$; grader $5$, $125$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `8e1703c71b5973c7` · `71bb293e770bf82ee3e8147fa25a416c7d549081bb2bf1a8392afd7f5df253b4` · `99c9207d3014785abb430c0188e9a5c511e19a1823c1a47aa28ea4b1f9c57b3a`

### Proposal 9 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.870})\approx$ _[19/25], $\cos({0.870})\approx$ _[16/25]\
    $\sin({3.800})\approx$ _[-61/100], $\cos({3.800})\approx$ _[-79/100]
    
    Vinkler i **grader**:\
    $\sin({355}^\circ)\approx$ _[-9/100], $\cos({355}^\circ)\approx$ _[1]\
    $\sin({120}^\circ)\approx$ _[87/100], $\cos({120}^\circ)\approx$ _[-1/2]

**Model answer**

    Sinus til første radianvinkel = 19/25
    Cosinus til første radianvinkel = 16/25
    Sinus til andre radianvinkel = -61/100
    Cosinus til andre radianvinkel = -79/100
    Sinus til første gradvinkel = -9/100
    Cosinus til første gradvinkel = 1
    Sinus til andre gradvinkel = 87/100
    Cosinus til andre gradvinkel = -1/2

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.870}$ | ${0.76}$ | ${0.64}$ |
    | ${3.800}$ | ${-0.61}$ | ${-0.79}$ |
    | ${355}^\circ$ | ${-0.09}$ | ${1.00}$ |
    | ${120}^\circ$ | ${0.87}$ | ${-0.50}$ |

**Teacher note**

    Radianer $0.870$, $3.800$; grader $355$, $120$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `3a60da54c2973b62` · `aa00c3069be5faab78240c8bd00c3f083601a63489deb407cc75aa660a938c38` · `c4ada7b081cf6eec6f0f3192bf70e03067c3afb846edd8b22158a3c2bfd71c33`

### Proposal 10 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.790})\approx$ _[71/100], $\cos({0.790})\approx$ _[7/10]\
    $\sin({3.700})\approx$ _[-53/100], $\cos({3.700})\approx$ _[-17/20]
    
    Vinkler i **grader**:\
    $\sin({350}^\circ)\approx$ _[-17/100], $\cos({350}^\circ)\approx$ _[49/50]\
    $\sin({115}^\circ)\approx$ _[91/100], $\cos({115}^\circ)\approx$ _[-21/50]

**Model answer**

    Sinus til første radianvinkel = 71/100
    Cosinus til første radianvinkel = 7/10
    Sinus til andre radianvinkel = -53/100
    Cosinus til andre radianvinkel = -17/20
    Sinus til første gradvinkel = -17/100
    Cosinus til første gradvinkel = 49/50
    Sinus til andre gradvinkel = 91/100
    Cosinus til andre gradvinkel = -21/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.790}$ | ${0.71}$ | ${0.70}$ |
    | ${3.700}$ | ${-0.53}$ | ${-0.85}$ |
    | ${350}^\circ$ | ${-0.17}$ | ${0.98}$ |
    | ${115}^\circ$ | ${0.91}$ | ${-0.42}$ |

**Teacher note**

    Radianer $0.790$, $3.700$; grader $350$, $115$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `3177073f30149021` · `4f845d5d7b9f8dd0c733300e3a23f24cd44e3e1179c727909e5ff7058d087c2b` · `233b5464d2bf1160802a0fa6f795fa636d5120b92d3f48aa1cd120b97a987e06`

### Proposal 11 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.700})\approx$ _[16/25], $\cos({0.700})\approx$ _[19/25]\
    $\sin({3.600})\approx$ _[-11/25], $\cos({3.600})\approx$ _[-9/10]
    
    Vinkler i **grader**:\
    $\sin({345}^\circ)\approx$ _[-13/50], $\cos({345}^\circ)\approx$ _[97/100]\
    $\sin({110}^\circ)\approx$ _[47/50], $\cos({110}^\circ)\approx$ _[-17/50]

**Model answer**

    Sinus til første radianvinkel = 16/25
    Cosinus til første radianvinkel = 19/25
    Sinus til andre radianvinkel = -11/25
    Cosinus til andre radianvinkel = -9/10
    Sinus til første gradvinkel = -13/50
    Cosinus til første gradvinkel = 97/100
    Sinus til andre gradvinkel = 47/50
    Cosinus til andre gradvinkel = -17/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.700}$ | ${0.64}$ | ${0.76}$ |
    | ${3.600}$ | ${-0.44}$ | ${-0.90}$ |
    | ${345}^\circ$ | ${-0.26}$ | ${0.97}$ |
    | ${110}^\circ$ | ${0.94}$ | ${-0.34}$ |

**Teacher note**

    Radianer $0.700$, $3.600$; grader $345$, $110$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `08f919d2a6fe6c80` · `af95c7280803accdedeb87318ff320886567bb8cafaec6dae8d531b07c17b6d3` · `685694e96341fd6a9d5cb683630e9487aa15dc9c72171093b7fc96bbff766523`

### Proposal 12 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.610})\approx$ _[57/100], $\cos({0.610})\approx$ _[41/50]\
    $\sin({3.500})\approx$ _[-7/20], $\cos({3.500})\approx$ _[-47/50]
    
    Vinkler i **grader**:\
    $\sin({340}^\circ)\approx$ _[-17/50], $\cos({340}^\circ)\approx$ _[47/50]\
    $\sin({105}^\circ)\approx$ _[97/100], $\cos({105}^\circ)\approx$ _[-13/50]

**Model answer**

    Sinus til første radianvinkel = 57/100
    Cosinus til første radianvinkel = 41/50
    Sinus til andre radianvinkel = -7/20
    Cosinus til andre radianvinkel = -47/50
    Sinus til første gradvinkel = -17/50
    Cosinus til første gradvinkel = 47/50
    Sinus til andre gradvinkel = 97/100
    Cosinus til andre gradvinkel = -13/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.610}$ | ${0.57}$ | ${0.82}$ |
    | ${3.500}$ | ${-0.35}$ | ${-0.94}$ |
    | ${340}^\circ$ | ${-0.34}$ | ${0.94}$ |
    | ${105}^\circ$ | ${0.97}$ | ${-0.26}$ |

**Teacher note**

    Radianer $0.610$, $3.500$; grader $340$, $105$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `6905ae963175a415` · `d8cc2f06d527edc3c77e741f3e8091fa5295e1d98df1907b911a7ea8ff5bb6b6` · `ee4f30a86fad4dfbb75baa1fbcec5c0000f0b22b77ace176765d3d4bc468c29c`

### Proposal 13 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.520})\approx$ _[1/2], $\cos({0.520})\approx$ _[87/100]\
    $\sin({3.400})\approx$ _[-13/50], $\cos({3.400})\approx$ _[-97/100]
    
    Vinkler i **grader**:\
    $\sin({335}^\circ)\approx$ _[-21/50], $\cos({335}^\circ)\approx$ _[91/100]\
    $\sin({100}^\circ)\approx$ _[49/50], $\cos({100}^\circ)\approx$ _[-17/100]

**Model answer**

    Sinus til første radianvinkel = 1/2
    Cosinus til første radianvinkel = 87/100
    Sinus til andre radianvinkel = -13/50
    Cosinus til andre radianvinkel = -97/100
    Sinus til første gradvinkel = -21/50
    Cosinus til første gradvinkel = 91/100
    Sinus til andre gradvinkel = 49/50
    Cosinus til andre gradvinkel = -17/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.520}$ | ${0.50}$ | ${0.87}$ |
    | ${3.400}$ | ${-0.26}$ | ${-0.97}$ |
    | ${335}^\circ$ | ${-0.42}$ | ${0.91}$ |
    | ${100}^\circ$ | ${0.98}$ | ${-0.17}$ |

**Teacher note**

    Radianer $0.520$, $3.400$; grader $335$, $100$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `87ebdaaac819e1f1` · `38e36ba6d32549aeb93fdf3525f0ee3544720de9453d3dd0f1b511808c575a84` · `ec430eee98d03fd178432491074b00a8f3abe7a02ba557a178f290335d2675ab`

### Proposal 14 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.440})\approx$ _[43/100], $\cos({0.440})\approx$ _[9/10]\
    $\sin({3.300})\approx$ _[-4/25], $\cos({3.300})\approx$ _[-99/100]
    
    Vinkler i **grader**:\
    $\sin({330}^\circ)\approx$ _[-1/2], $\cos({330}^\circ)\approx$ _[87/100]\
    $\sin({95}^\circ)\approx$ _[1], $\cos({95}^\circ)\approx$ _[-9/100]

**Model answer**

    Sinus til første radianvinkel = 43/100
    Cosinus til første radianvinkel = 9/10
    Sinus til andre radianvinkel = -4/25
    Cosinus til andre radianvinkel = -99/100
    Sinus til første gradvinkel = -1/2
    Cosinus til første gradvinkel = 87/100
    Sinus til andre gradvinkel = 1
    Cosinus til andre gradvinkel = -9/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.440}$ | ${0.43}$ | ${0.90}$ |
    | ${3.300}$ | ${-0.16}$ | ${-0.99}$ |
    | ${330}^\circ$ | ${-0.50}$ | ${0.87}$ |
    | ${95}^\circ$ | ${1.00}$ | ${-0.09}$ |

**Teacher note**

    Radianer $0.440$, $3.300$; grader $330$, $95$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `12d0b64db89be7c2` · `071673de9077855b54fb01f78b6a03b4f17003ff85fcb6758f4c86e04dbadcc4` · `4d46c29eb70b9c302a881bee79f369dd8a4ff7e91683e38d9f374dd58c94a878`

### Proposal 15 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.350})\approx$ _[17/50], $\cos({0.350})\approx$ _[47/50]\
    $\sin({3.200})\approx$ _[-3/50], $\cos({3.200})\approx$ _[-1]
    
    Vinkler i **grader**:\
    $\sin({325}^\circ)\approx$ _[-57/100], $\cos({325}^\circ)\approx$ _[41/50]\
    $\sin({90}^\circ)\approx$ _[1], $\cos({90}^\circ)\approx$ _[0]

**Model answer**

    Sinus til første radianvinkel = 17/50
    Cosinus til første radianvinkel = 47/50
    Sinus til andre radianvinkel = -3/50
    Cosinus til andre radianvinkel = -1
    Sinus til første gradvinkel = -57/100
    Cosinus til første gradvinkel = 41/50
    Sinus til andre gradvinkel = 1
    Cosinus til andre gradvinkel = 0

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.350}$ | ${0.34}$ | ${0.94}$ |
    | ${3.200}$ | ${-0.06}$ | ${-1.00}$ |
    | ${325}^\circ$ | ${-0.57}$ | ${0.82}$ |
    | ${90}^\circ$ | ${1.00}$ | ${0.00}$ |

**Teacher note**

    Radianer $0.350$, $3.200$; grader $325$, $90$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `90405e0ff3fae3e7` · `3b60e5f20f6357368ed43d557212944b236b607bd51b29855ec75b21e3b862bc` · `3b3b27d6ff8ea8586e1bd8a0c21c12d93c4da33d2f6d9d3a186fec61b7441468`

### Proposal 16 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.260})\approx$ _[13/50], $\cos({0.260})\approx$ _[97/100]\
    $\sin({3.100})\approx$ _[1/25], $\cos({3.100})\approx$ _[-1]
    
    Vinkler i **grader**:\
    $\sin({320}^\circ)\approx$ _[-16/25], $\cos({320}^\circ)\approx$ _[77/100]\
    $\sin({85}^\circ)\approx$ _[1], $\cos({85}^\circ)\approx$ _[9/100]

**Model answer**

    Sinus til første radianvinkel = 13/50
    Cosinus til første radianvinkel = 97/100
    Sinus til andre radianvinkel = 1/25
    Cosinus til andre radianvinkel = -1
    Sinus til første gradvinkel = -16/25
    Cosinus til første gradvinkel = 77/100
    Sinus til andre gradvinkel = 1
    Cosinus til andre gradvinkel = 9/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.260}$ | ${0.26}$ | ${0.97}$ |
    | ${3.100}$ | ${0.04}$ | ${-1.00}$ |
    | ${320}^\circ$ | ${-0.64}$ | ${0.77}$ |
    | ${85}^\circ$ | ${1.00}$ | ${0.09}$ |

**Teacher note**

    Radianer $0.260$, $3.100$; grader $320$, $85$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `c0835948b7064711` · `d08ab33c635310dfdfa6457415e1948a51406bc51da5c092e7654ba38d4a51fa` · `ebb39330b30b676441c4bb752850a3454e9798ba143c651ab1824fae193c1d7c`

### Proposal 17 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.170})\approx$ _[17/100], $\cos({0.170})\approx$ _[99/100]\
    $\sin({3.100})\approx$ _[1/25], $\cos({3.100})\approx$ _[-1]
    
    Vinkler i **grader**:\
    $\sin({315}^\circ)\approx$ _[-71/100], $\cos({315}^\circ)\approx$ _[71/100]\
    $\sin({80}^\circ)\approx$ _[49/50], $\cos({80}^\circ)\approx$ _[17/100]

**Model answer**

    Sinus til første radianvinkel = 17/100
    Cosinus til første radianvinkel = 99/100
    Sinus til andre radianvinkel = 1/25
    Cosinus til andre radianvinkel = -1
    Sinus til første gradvinkel = -71/100
    Cosinus til første gradvinkel = 71/100
    Sinus til andre gradvinkel = 49/50
    Cosinus til andre gradvinkel = 17/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.170}$ | ${0.17}$ | ${0.99}$ |
    | ${3.100}$ | ${0.04}$ | ${-1.00}$ |
    | ${315}^\circ$ | ${-0.71}$ | ${0.71}$ |
    | ${80}^\circ$ | ${0.98}$ | ${0.17}$ |

**Teacher note**

    Radianer $0.170$, $3.100$; grader $315$, $80$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `0914c4029c33a773` · `429cb4ba6f439537d6ad2022ca605782094df32767bdb3b98423d66489dee1f9` · `e5769e1c64b7148c76d12b2e86acc2962b38a88edae817b479b78403ab224fa5`

### Proposal 18 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({0.087})\approx$ _[9/100], $\cos({0.087})\approx$ _[1]\
    $\sin({3.000})\approx$ _[7/50], $\cos({3.000})\approx$ _[-99/100]
    
    Vinkler i **grader**:\
    $\sin({310}^\circ)\approx$ _[-77/100], $\cos({310}^\circ)\approx$ _[16/25]\
    $\sin({75}^\circ)\approx$ _[97/100], $\cos({75}^\circ)\approx$ _[13/50]

**Model answer**

    Sinus til første radianvinkel = 9/100
    Cosinus til første radianvinkel = 1
    Sinus til andre radianvinkel = 7/50
    Cosinus til andre radianvinkel = -99/100
    Sinus til første gradvinkel = -77/100
    Cosinus til første gradvinkel = 16/25
    Sinus til andre gradvinkel = 97/100
    Cosinus til andre gradvinkel = 13/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${0.087}$ | ${0.09}$ | ${1.00}$ |
    | ${3.000}$ | ${0.14}$ | ${-0.99}$ |
    | ${310}^\circ$ | ${-0.77}$ | ${0.64}$ |
    | ${75}^\circ$ | ${0.97}$ | ${0.26}$ |

**Teacher note**

    Radianer $0.087$, $3.000$; grader $310$, $75$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `a87112d000b94baa` · `8d558322150b2783a969527213d35dc017d41d71a5c6a63069104e435e78ea35` · `3deffa4291f2c715a700c15d797095ae948a726993017ef6447302e9437ffdfd`

### Proposal 19 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({6.200})\approx$ _[-2/25], $\cos({6.200})\approx$ _[1]\
    $\sin({2.900})\approx$ _[6/25], $\cos({2.900})\approx$ _[-97/100]
    
    Vinkler i **grader**:\
    $\sin({305}^\circ)\approx$ _[-41/50], $\cos({305}^\circ)\approx$ _[57/100]\
    $\sin({70}^\circ)\approx$ _[47/50], $\cos({70}^\circ)\approx$ _[17/50]

**Model answer**

    Sinus til første radianvinkel = -2/25
    Cosinus til første radianvinkel = 1
    Sinus til andre radianvinkel = 6/25
    Cosinus til andre radianvinkel = -97/100
    Sinus til første gradvinkel = -41/50
    Cosinus til første gradvinkel = 57/100
    Sinus til andre gradvinkel = 47/50
    Cosinus til andre gradvinkel = 17/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${6.200}$ | ${-0.08}$ | ${1.00}$ |
    | ${2.900}$ | ${0.24}$ | ${-0.97}$ |
    | ${305}^\circ$ | ${-0.82}$ | ${0.57}$ |
    | ${70}^\circ$ | ${0.94}$ | ${0.34}$ |

**Teacher note**

    Radianer $6.200$, $2.900$; grader $305$, $70$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `e4b3a6bd940af2fb` · `3c01fd3c018f23d88f6c568a1cfadfdef635116e012e71ed9af150060e955399` · `f03d52536ec593323cd932bd7223e0de607552a4ebfb623aaf5fe42eab578333`

### Proposal 20 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({6.100})\approx$ _[-9/50], $\cos({6.100})\approx$ _[49/50]\
    $\sin({2.800})\approx$ _[33/100], $\cos({2.800})\approx$ _[-47/50]
    
    Vinkler i **grader**:\
    $\sin({300}^\circ)\approx$ _[-87/100], $\cos({300}^\circ)\approx$ _[1/2]\
    $\sin({65}^\circ)\approx$ _[91/100], $\cos({65}^\circ)\approx$ _[21/50]

**Model answer**

    Sinus til første radianvinkel = -9/50
    Cosinus til første radianvinkel = 49/50
    Sinus til andre radianvinkel = 33/100
    Cosinus til andre radianvinkel = -47/50
    Sinus til første gradvinkel = -87/100
    Cosinus til første gradvinkel = 1/2
    Sinus til andre gradvinkel = 91/100
    Cosinus til andre gradvinkel = 21/50

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${6.100}$ | ${-0.18}$ | ${0.98}$ |
    | ${2.800}$ | ${0.33}$ | ${-0.94}$ |
    | ${300}^\circ$ | ${-0.87}$ | ${0.50}$ |
    | ${65}^\circ$ | ${0.91}$ | ${0.42}$ |

**Teacher note**

    Radianer $6.100$, $2.800$; grader $300$, $65$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `88545fb72c491531` · `0967b43784154d79caca34a4f7be218b7e07a0bbf2f847735a4c23a9c1db3dd5` · `4b93be0008cdbf41fd0a540e1f0e21844d1959760f1827e6d9d8a772927bbadf`

### Proposal 21 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({6.000})\approx$ _[-7/25], $\cos({6.000})\approx$ _[24/25]\
    $\sin({2.700})\approx$ _[43/100], $\cos({2.700})\approx$ _[-9/10]
    
    Vinkler i **grader**:\
    $\sin({295}^\circ)\approx$ _[-91/100], $\cos({295}^\circ)\approx$ _[21/50]\
    $\sin({60}^\circ)\approx$ _[87/100], $\cos({60}^\circ)\approx$ _[1/2]

**Model answer**

    Sinus til første radianvinkel = -7/25
    Cosinus til første radianvinkel = 24/25
    Sinus til andre radianvinkel = 43/100
    Cosinus til andre radianvinkel = -9/10
    Sinus til første gradvinkel = -91/100
    Cosinus til første gradvinkel = 21/50
    Sinus til andre gradvinkel = 87/100
    Cosinus til andre gradvinkel = 1/2

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${6.000}$ | ${-0.28}$ | ${0.96}$ |
    | ${2.700}$ | ${0.43}$ | ${-0.90}$ |
    | ${295}^\circ$ | ${-0.91}$ | ${0.42}$ |
    | ${60}^\circ$ | ${0.87}$ | ${0.50}$ |

**Teacher note**

    Radianer $6.000$, $2.700$; grader $295$, $60$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `1b231f59cd0952c6` · `37285b19808948630db158436f1e11b694868c6e66ae4034321b4dd52c4da1ba` · `35f8d04bc75f80cb496cdf854001c8875a9952eed9e516de346d0d3f0093baf9`

### Proposal 22 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({5.900})\approx$ _[-37/100], $\cos({5.900})\approx$ _[93/100]\
    $\sin({2.600})\approx$ _[13/25], $\cos({2.600})\approx$ _[-43/50]
    
    Vinkler i **grader**:\
    $\sin({290}^\circ)\approx$ _[-47/50], $\cos({290}^\circ)\approx$ _[17/50]\
    $\sin({55}^\circ)\approx$ _[41/50], $\cos({55}^\circ)\approx$ _[57/100]

**Model answer**

    Sinus til første radianvinkel = -37/100
    Cosinus til første radianvinkel = 93/100
    Sinus til andre radianvinkel = 13/25
    Cosinus til andre radianvinkel = -43/50
    Sinus til første gradvinkel = -47/50
    Cosinus til første gradvinkel = 17/50
    Sinus til andre gradvinkel = 41/50
    Cosinus til andre gradvinkel = 57/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${5.900}$ | ${-0.37}$ | ${0.93}$ |
    | ${2.600}$ | ${0.52}$ | ${-0.86}$ |
    | ${290}^\circ$ | ${-0.94}$ | ${0.34}$ |
    | ${55}^\circ$ | ${0.82}$ | ${0.57}$ |

**Teacher note**

    Radianer $5.900$, $2.600$; grader $290$, $55$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `060facd8dd0f3987` · `6a1c6cb24acc5c1b66024e7f5209dbf104a92d44ab588e8fda69c633193354f9` · `b049b980b7311364046212d99cd4bac1caa61969c04f3b4a02f0d2b6e4575a54`

### Proposal 23 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({5.800})\approx$ _[-23/50], $\cos({5.800})\approx$ _[89/100]\
    $\sin({2.500})\approx$ _[3/5], $\cos({2.500})\approx$ _[-4/5]
    
    Vinkler i **grader**:\
    $\sin({285}^\circ)\approx$ _[-97/100], $\cos({285}^\circ)\approx$ _[13/50]\
    $\sin({50}^\circ)\approx$ _[77/100], $\cos({50}^\circ)\approx$ _[16/25]

**Model answer**

    Sinus til første radianvinkel = -23/50
    Cosinus til første radianvinkel = 89/100
    Sinus til andre radianvinkel = 3/5
    Cosinus til andre radianvinkel = -4/5
    Sinus til første gradvinkel = -97/100
    Cosinus til første gradvinkel = 13/50
    Sinus til andre gradvinkel = 77/100
    Cosinus til andre gradvinkel = 16/25

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${5.800}$ | ${-0.46}$ | ${0.89}$ |
    | ${2.500}$ | ${0.60}$ | ${-0.80}$ |
    | ${285}^\circ$ | ${-0.97}$ | ${0.26}$ |
    | ${50}^\circ$ | ${0.77}$ | ${0.64}$ |

**Teacher note**

    Radianer $5.800$, $2.500$; grader $285$, $50$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `8b23975eec7cb941` · `4406660fbeee41abc876e6b542627dd9cfeb47958427cf50155aef11ffc30375` · `4876f60452c6a4796d4f54389e17c424363698e43488e9198154f704f72a3af5`

### Proposal 24 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({5.800})\approx$ _[-23/50], $\cos({5.800})\approx$ _[89/100]\
    $\sin({2.400})\approx$ _[17/25], $\cos({2.400})\approx$ _[-37/50]
    
    Vinkler i **grader**:\
    $\sin({280}^\circ)\approx$ _[-49/50], $\cos({280}^\circ)\approx$ _[17/100]\
    $\sin({45}^\circ)\approx$ _[71/100], $\cos({45}^\circ)\approx$ _[71/100]

**Model answer**

    Sinus til første radianvinkel = -23/50
    Cosinus til første radianvinkel = 89/100
    Sinus til andre radianvinkel = 17/25
    Cosinus til andre radianvinkel = -37/50
    Sinus til første gradvinkel = -49/50
    Cosinus til første gradvinkel = 17/100
    Sinus til andre gradvinkel = 71/100
    Cosinus til andre gradvinkel = 71/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${5.800}$ | ${-0.46}$ | ${0.89}$ |
    | ${2.400}$ | ${0.68}$ | ${-0.74}$ |
    | ${280}^\circ$ | ${-0.98}$ | ${0.17}$ |
    | ${45}^\circ$ | ${0.71}$ | ${0.71}$ |

**Teacher note**

    Radianer $5.800$, $2.400$; grader $280$, $45$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `d19f065bc494b3f3` · `314e45577ee673b2e2eb209cbc1609bc247129dc65a67a84a7f600f964a72c7e` · `9141c7b521813169ab5ee4e553024ee37556ef0c1a86df482b69edce4bcaef3b`

### Proposal 25 (new)

**Question**

    Flytt punktet $A$ til hver av de fire vinklene uten å bruke kalkulator. Les av $y$ først (sinus) og deretter $x$ (cosinus).
    Skriv helst **to desimaler** med punktum. Hvert svar må ligge i $[-1,1]$ og kan avvike med høyst 0.02 fra fasiten avrundet til to desimaler. Fyll ut alle åtte feltene. Hvert felt teller like mye.
    
    Vinkler i **radianer**:\
    $\sin({5.700})\approx$ _[-11/20], $\cos({5.700})\approx$ _[83/100]\
    $\sin({2.400})\approx$ _[17/25], $\cos({2.400})\approx$ _[-37/50]
    
    Vinkler i **grader**:\
    $\sin({275}^\circ)\approx$ _[-1], $\cos({275}^\circ)\approx$ _[9/100]\
    $\sin({40}^\circ)\approx$ _[16/25], $\cos({40}^\circ)\approx$ _[77/100]

**Model answer**

    Sinus til første radianvinkel = -11/20
    Cosinus til første radianvinkel = 83/100
    Sinus til andre radianvinkel = 17/25
    Cosinus til andre radianvinkel = -37/50
    Sinus til første gradvinkel = -1
    Cosinus til første gradvinkel = 9/100
    Sinus til andre gradvinkel = 16/25
    Cosinus til andre gradvinkel = 77/100

**Grading rules**

    Mode = custom
    Partial credit on

**Solution**

    På enhetssirkelen er $A=(\cos v,\sin v)$. Les cosinus på x-aksen og sinus på y-aksen. Til venstre for y-aksen er cosinus negativ, og under x-aksen er sinus negativ. På en akse er den ene koordinaten null. Ved $90^\circ$ er for eksempel $A=(0,1)$.
    
    | Vinkel | Sinus | Cosinus |
    | --- | --- | --- |
    | ${5.700}$ | ${-0.55}$ | ${0.83}$ |
    | ${2.400}$ | ${0.68}$ | ${-0.74}$ |
    | ${275}^\circ$ | ${-1.00}$ | ${0.09}$ |
    | ${40}^\circ$ | ${0.64}$ | ${0.77}$ |

**Teacher note**

    Radianer $5.700$, $2.400$; grader $275$, $40$. Avlesningstoleranse 0.02.

**Examples checked**

    [
      {
        "name": "Inntil to hundredeler fra avrundet fasit",
        "answers": [
          "Min(1,s1+0.02)",
          "Max(-1,c1-0.02)",
          "Max(-1,s2-0.02)",
          "Min(1,c2+0.02)",
          "Min(1,s3+0.02)",
          "Max(-1,c3-0.02)",
          "Min(1,s4+0.02)",
          "Max(-1,c4-0.02)"
        ],
        "expect": "correct"
      },
      {
        "name": "Begge yttergrensene gjelder også nær aksene",
        "answers": [
          "raw(\"1.01\")",
          "raw(\"-1.01\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "wrong",
          "wrong",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      },
      {
        "name": "For stort avvik i ett felt",
        "answers": [
          "s1",
          "c1",
          "s2",
          "c2",
          "s3+0.03",
          "c3",
          "s4",
          "c4"
        ],
        "expect": "partial",
        "score": 0.875
      },
      {
        "name": "Les av i stedet for å skrive funksjonskall",
        "answers": [
          "raw(\"sin(1)\")",
          "raw(\"cos(1)\")",
          "s2",
          "c2",
          "s3",
          "c3",
          "s4",
          "c4"
        ],
        "expect": [
          "rejected",
          "rejected",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct",
          "correct"
        ],
        "score": 0.75
      }
    ]

Tests passed. Record `acab8f22ce9ff394` · `9cef7f9d61d9a118106ee2bd5d9c4a2a56702f80900683d9bf86ac9f0f488798` · `a853e6ea4efba487228caa5663e848c402d645c8ce9fac09082912f7b0900dde`
