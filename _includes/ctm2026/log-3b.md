<!-- Exam V24 problem 3b, from aacchhee/freehand_ai_assessment
     (_includes/logarithms/problems.md); typed answer only -->

```{math-exercise}
#| label: v24-3b-svar
#| vars: x
#| field-labels: Derivative
#| mode: custom
#| givens: |
#|   g = log(2*x**2 - 2*x**4)/2
#| similar-data: g
#| harder: The logarithm of a product or quotient, or a factor x in front of the logarithm, so the chain rule and the product or quotient rule are both needed; the derivative still simplifies to one fraction.
#| simpler: The logarithm of a linear or simple quadratic inner function, without a constant factor.
#| checker: |
#|   T = {
#|       "right": "Correct, and simplified.",
#|       "one_fraction": "Your derivative is right, but write it as one fraction.",
#|       "common_factor": "Your derivative is right, but the numerator and the denominator still have a common factor. Simplify further.",
#|       "inner": "Check the chain rule: the derivative of ln u is u′/u. Did you multiply by the derivative of the inner function u?",
#|       "factor": "Almost: check what happens to the constant factor in front of the logarithm.",
#|       "outer": "You have the derivative of the inner function, but the derivative of ln u is u′/u. What must you divide by?",
#|       "wrong": "This is not the derivative. Check the rules you need: the chain rule (the derivative of ln u is u′/u), the product rule, and constant factors.",
#|   }
#|   def check(response, symbols):
#|       from sympy import degree, gcd
#|       x = symbols["x"]
#|       g, f = response["variables"]["g"], response["expressions"][0]
#|       target = diff(g, x)
#|       def equal(h, k):
#|           # Compare at points where k is defined and real (at least three).
#|           compared = 0
#|           try:
#|               for p in (Rational(1, 3), -Rational(1, 2), Rational(7, 10), -Rational(9, 10), Rational(1, 5),
#|                         2, 3, -2, Rational(5, 2), 7):
#|                   want = N(k.subs(x, p))
#|                   if not (want.is_real and want.is_finite):
#|                       continue
#|                   compared += 1
#|                   if abs(N(h.subs(x, p)) - want) > 1e-9 * max(1, abs(want)):
#|                       return False
#|           except (TypeError, ValueError, ZeroDivisionError):
#|               return False
#|           return compared >= 3
#|       if not f.free_symbols <= {x}:
#|           return {"score": 0, "feedback": T["wrong"]}
#|       if equal(f, target):
#|           simplest = cancel(target)
#|           if simplest.is_rational_function(x):
#|               if f.is_Add and not simplest.is_polynomial(x):
#|                   return {"score": 0.5, "feedback": T["one_fraction"]}
#|               numerator, denominator = f.as_numer_denom()
#|               try:
#|                   common = degree(gcd(expand(numerator), expand(denominator)), x) > 0
#|               except Exception:
#|                   common = False
#|               if common:
#|                   return {"score": 0.5, "feedback": T["common_factor"]}
#|           return {"score": 1, "feedback": T["right"]}
#|       # Typical slips with g = c*ln(u): the inner derivative or the factor c.
#|       c, rest = g.as_coeff_Mul()
#|       if rest.func == log:
#|           u = rest.args[0]
#|           slips = [(c/u, "inner"), (1/u, "inner"), (c*diff(u, x), "outer"), (diff(u, x), "outer")]
#|           if c != 1:
#|               slips.append((target/c, "factor"))
#|           for h, key in slips:
#|               if equal(f, h):
#|                   return {"score": 0, "feedback": T[key]}
#|       return {"score": 0, "feedback": T["wrong"]}
#| tests:
#|   - name: simplified fraction
#|     answers: [raw("(1-2x^2)/(x(1+x)(1-x))")]
#|     expect: correct
#|   - name: common factor left
#|     answers: [raw("(2x-4x^3)/(2x^2-2x^4)")]
#|     expect: partial
#|     score: 0.5
#|   - name: inner derivative missing
#|     answers: [raw("1/(4x^2-4x^4)")]
#|     expect: wrong

Differentiate the function and simplify the answer as far as possible.

$$g(x)=\frac{1}{2}\ln\left(2x^2-2x^4\right)$$

$g'(x)=$ __[(1-2*x^2)/(x-x^3)]
```
