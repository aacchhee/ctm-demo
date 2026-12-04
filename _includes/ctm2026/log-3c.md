<!-- Exam V24 problem 3c, from aacchhee/freehand_ai_assessment
     (_includes/logarithms/problems.md); typed answer only -->

```{math-exercise}
#| label: v24-3c-svar
#| vars: x, e
#| field-labels: Tangent
#| mode: custom
#| givens: |
#|   h = x*log(x)
#|   x0 = E
#| similar-data: h, x0
#| harder: A function such as x²·ln x or ln(x²+1) at a point where the value and the slope are exact but not whole numbers.
#| simpler: h(x) = ln x or a power of x, at a point such as x = 1 or x = e.
#| checker: |
#|   T = {
#|       "right": "Correct: the line has the right slope and passes through the point of tangency.",
#|       "exact": "The line is right, but the problem asks for exact values. Write e, ln 2 and so on instead of decimal numbers.",
#|       "slope": "The line passes through the point of tangency, but the slope is wrong. The slope is the derivative at that point: check the derivative (product rule, chain rule).",
#|       "point": "The slope is right, but the line does not pass through the point of tangency. Check the function value at the point and the one-point formula.",
#|       "line": "A tangent is a straight line. Write it in the form y = ax + b.",
#|       "symbols": "Use only x and numbers such as e in the answer: write the right-hand side of y = ….",
#|       "wrong": "This is not the tangent. Find the slope (the derivative at the point) and the point (x₀, h(x₀)), and use the one-point formula y − y₁ = a(x − x₁).",
#|   }
#|   def check(response, symbols):
#|       x = symbols["x"]
#|       h, x0 = response["variables"]["h"], response["variables"]["x0"]
#|       f = response["expressions"][0].subs(symbols["e"], E)
#|       if not f.free_symbols <= {x}:
#|           return {"score": 0, "feedback": T["symbols"]}
#|       try:
#|           if diff(f, x, 2) != 0:
#|               return {"score": 0, "feedback": T["line"]}
#|           slope, point = N(diff(h, x).subs(x, x0)), N(h.subs(x, x0))
#|           slope_ok = abs(N(diff(f, x)) - slope) < 1e-6 * max(1, abs(slope))
#|           through_ok = abs(N(f.subs(x, x0)) - point) < 1e-6 * max(1, abs(point))
#|       except (TypeError, ValueError):
#|           return {"score": 0, "feedback": T["wrong"]}
#|       if slope_ok and through_ok:
#|           if f.has(Float):
#|               return {"score": 0.5, "feedback": T["exact"]}
#|           return {"score": 1, "feedback": T["right"]}
#|       if through_ok:
#|           return {"score": 0, "feedback": T["slope"]}
#|       if slope_ok:
#|           return {"score": 0, "feedback": T["point"]}
#|       return {"score": 0, "feedback": T["wrong"]}
#| tests:
#|   - name: exact tangent
#|     answers: [raw("2x-e")]
#|     expect: correct
#|   - name: decimal instead of e
#|     answers: [raw("2x-2.718281829")]
#|     expect: partial
#|     score: 0.5
#|   - name: sign error in the product rule
#|     answers: [raw("e")]
#|     expect: wrong

Find the equation of the tangent to the function

$$h(x)=x\ln x$$

through the point $\left(e,h(e)\right)$. Give the answer with exact values.

$y=$ __[2*x-E]
```
