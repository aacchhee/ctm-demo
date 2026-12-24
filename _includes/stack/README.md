# Native variants authoring fixture

The four questions use Python/SymPy `variables`, `pick`/`require`, display
placeholders, named answer fields, and body `#| solution` sections.
The tangent, triangle and values templates include declarative grading tests.
CTM runs these alongside the mandatory teacher answer on each replay.

After setup, run `python scripts/test-stack-grading.py` for literal student
inputs such as a rounded line, a removable hole, rounded diagram measurements
and readings at the tolerance boundary. This uses the installed CTM resolver
and checker with fixed choices. It does not record decisions.

The tangent fields each count for half the score. The values exercise checks
a complete set of eight readings, awarding one eighth per correct field.
Its custom checker uses CTM numeric comparisons for both the range [−1, 1]
and the inclusive 0.02 tolerance around the two-decimal solution.

The checked-in `_variants/stack-*.yml` files contain 99 tested proposals:
24 triangles (the full finite space), and 25 each for values, angle and tangent.
The histories include earlier decisions. Trust the current review status
after a template edit, since changes can invalidate previous approvals.
Only an explicit approval assigns a stable positive number.

With the reviewed CTM installation, inspect the current candidates:

```sh
python _extensions/math-exercise/question-variants.py --project . \
  --file _includes/stack/triangles.qmd --label stack-triangles \
  review --html work/stack-triangles.html
```

Use the corresponding file and label for the other three exercises. Generate
another tested batch only when wanted, using `generate25more` instead of `review`.
This CLI HTML export is the disconnected review route. For the installed rendered
student preview and immediate native decision saving, use the local helper:

```sh
python _extensions/math-exercise/variants-review.py --project . \
  --file _includes/stack/triangles.qmd --label stack-triangles
```

The helper serves a random-token loopback URL; save source edits before rebuilding
its view and stop it with Ctrl-C. This authoring preview is not student publishing
clearance. The disconnected export's downloaded decision request can still be
applied with the same trusted
source selection and `apply work/downloaded-request.json`. The CLI rebuilds
current source and checks the saved manifest lease and exact candidate hashes.
No approval is performed by the build or the scripts in this fixture.

For a nonstudent page preview:

```sh
CTM_VARIANTS=review quarto render pages/stack-oppgaver.qmd --profile variants-review
```

Run `quarto render` for the student site once each template has current
approvals. Required mode excludes stale decisions and stops if a question
has no current approvals. The explicit review above shows all retained
examples without recording decisions.

Each question declares its board iframe and title. The maintained figure sources
consume the generic `ctm-variant` public `values` projection. Regenerate embedded
blocks after figure changes with `python scripts/generate-stack-figures.py`.
AI explanations reference `<label>-question` and clear on the generic accepted
variant event through `reset-on-variant`. Figure/AI failures must not disable
ordinary Check; missing speech and Maxima readiness remain independent.
