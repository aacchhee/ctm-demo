<!-- A short practice problem for Similar problem (part 4): equivalence mode,
     so a new problem needs no givens and no custom checker. The exercise is
     also shown as source in ctm2026.qmd (part 4); change both together. -->

::: {#ln-chain .ai-context}
**The logarithm and the chain rule.** For a positive function $u(x)$:
$\dfrac{d}{dx}\ln u(x) = \dfrac{u'(x)}{u(x)}$.
:::

```{math-exercise}
#| label: ctm-practice-ln
#| caption: Practice
#| vars: x
#| mode: equivalent
#| context: ln-chain
#| similar: true
#| harder: The logarithm of a product or a quotient, so one more rule is needed; keep the function short.
#| simpler: The logarithm of a linear function.

Differentiate $f(x)=\ln(x^2+1)$. $f'(x)=$ __[2*x/(x^2+1)]
```
