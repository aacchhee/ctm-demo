# Native variants authoring fixture

The four questions use Python/SymPy `variables`, `pick`/`require`, display
placeholders, named answer fields, and body `#| solution` sections. They keep
the original mathematics and explicit numeric tolerances. Mandatory teacher
checks replace the old duplicate model-answer test tables.

The checked-in `_variants/stack-*.yml` files contain 99 tested proposals:
24 triangles (the full finite space), and 25 each for values, angle and tangent.
The saved decisions approve 44 proposals (7 triangles, 6 values, 25 angles and
6 tangents). The other 55 await review. Only an explicit approval assigns a
stable positive number. Recheck each decision after a question changes.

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

Run `quarto render` for the student site. Required mode publishes only the
44 current approvals. A warning about fewer than 25 approved variants in a
question means its pool is smaller than the target. The explicit review
command above shows all 99 proposals, including the 55 awaiting decisions.
Reviewing a page leaves all decisions unchanged.

Each question declares its board iframe and title. The maintained figure sources
consume the generic `ctm-variant` public `values` projection. Regenerate embedded
blocks after figure changes with `python scripts/generate-stack-figures.py`.
AI explanations reference `<label>-question` and clear on the generic accepted
variant event through `reset-on-variant`. Figure/AI failures must not disable
ordinary Check; missing speech and Maxima readiness remain independent.
