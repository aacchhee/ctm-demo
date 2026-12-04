<!-- Exam V24 problem 1b, from aacchhee/freehand_ai_assessment
     (_includes/logarithms/problems.md); typed answer and photo feedback, with the correction button -->

```{math-exercise}
#| label: v24-1b-svar
#| vars: a, b
#| field-labels: Simplified expression
#| mode: custom
#| givens: |
#|   expr = (a*log(b) - log(b**2))/((a - 2)*log(sqrt(b)))
#| similar-data: expr
#| harder: An expression that needs three logarithm rules (a power, a root and a product or quotient inside the logarithms) and still simplifies to a number or one short term.
#| simpler: A quotient that needs one rule, for example a power inside one logarithm.
#| checker: |
#|   T = {
#|       "right": "Correct, and as simple as possible.",
#|       "simplify": "Your expression is equal to the given one, but it can be simplified further. Use the logarithm rules and look for a common factor in the numerator and the denominator.",
#|       "wrong": "This is not equal to the given expression. Check the logarithm rules: ln(b^k) = k·ln b, ln √b = ½·ln b, and a·ln b is not ln(ab).",
#|   }
#|   def check(response, symbols):
#|       a, b = symbols["a"], symbols["b"]
#|       given, f = response["variables"]["expr"], response["expressions"][0]
#|       # Compare where the given expression is defined (b > 0 and real values).
#|       points = [(3, 5), (Rational(1, 2), 7), (5, Rational(3, 10)), (-Rational(3, 2), Rational(5, 2)),
#|                 (7, 11), (4, Rational(1, 3)), (Rational(9, 4), 2)]
#|       compared = 0
#|       try:
#|           if not f.free_symbols <= {a, b}:
#|               return {"score": 0, "feedback": T["wrong"]}
#|           for p, q in points:
#|               want = N(given.subs({a: p, b: q}))
#|               if not (want.is_real and want.is_finite):
#|                   continue
#|               compared += 1
#|               if abs(N(f.subs({a: p, b: q})) - want) > 1e-9 * max(1, abs(want)):
#|                   return {"score": 0, "feedback": T["wrong"]}
#|       except (TypeError, ValueError, ZeroDivisionError):
#|           return {"score": 0, "feedback": T["wrong"]}
#|       if compared < 3:
#|           return {"score": 0, "feedback": T["wrong"]}
#|       # As simple as SymPy gets it with the logarithm rules for a, b > 0, in the
#|       # expanded (ln a + 2 ln b) or the combined (ln(a b^2)) form.
#|       pa, pb = Dummy("a", positive=True), Dummy("b", positive=True)
#|       simplest = simplify(expand_log(given.subs({a: pa, b: pb}), force=True))
#|       limit = max(count_ops(expand_log(simplest, force=True)), count_ops(logcombine(simplest, force=True)))
#|       if count_ops(f) > limit:
#|           return {"score": 0.5, "feedback": T["simplify"]}
#|       return {"score": 1, "feedback": T["right"]}
#| tests:
#|   - name: as simple as possible
#|     answers: [raw("2")]
#|     expect: correct
#|   - name: equal but not simplified
#|     answers: [raw("(a-2)/(1/2*a-1)")]
#|     expect: partial
#|     score: 0.5
#|   - name: a power taken out of the wrong logarithm
#|     answers: [raw("5/2*ln(b)")]
#|     expect: wrong

Write as simply as possible:

$$\frac{a\cdot\ln b-\ln b^2}{(a-2)\cdot\ln\sqrt{b}}$$

Simplified expression: __[2]
```

::: {.ai-feedback #v24-1b profile="mathematics" corrections="true" image-upload="true" image-role="response" context="v24-1b-svar-question" reset-on-variant="v24-1b-fyll"}
**Show your working for 1b.** Upload a photo of what you wrote on paper.
:::
