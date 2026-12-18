# Project-level Quarto engine binding

Independent of CTM and hyphenated block detection. A normal `{python}`
fence contains a deliberate exception and marker-file write. The project
`engine: markdown` should leave that code literal. The bare Python
control has no Jupyter, so an unintended Jupyter binding is observable
without attempting to execute the cell successfully.

## Minimal reproduction

Copy the two files from `minimal/` to a temporary directory outside the
website checkout. Install the Quarto binary you want to test; use a clean
directory for each run.

```sh
python3 -m venv --without-pip /tmp/ctm-engine-bare
export QUARTO_PYTHON=/tmp/ctm-engine-bare/bin/python
export PATH=/tmp/ctm-engine-bare/bin:$PATH
quarto inspect probe.qmd     # Q1: selected engine
quarto render probe.qmd --to html --execute-daemon 0
# Q2 instead:
q2 get-config probe.qmd      # merged configuration, not selected engine
q2 render probe.qmd --to html --execute-daemon 0
```

## Full characterization matrix

`matrix.py` generates 22 distinct fresh projects per invocation using
Python's standard library. The following command can run outside the demo:

```sh
python3 -m venv --without-pip /tmp/ctm-engine-bare
python3 _quarto-engine-repro/matrix.py \
  --quarto /path/to/quarto --python /tmp/ctm-engine-bare/bin/python \
  --output /tmp/engine-results.json
```

Substitute the Q2 binary for Quarto to run it with Q2. The optional
`--baseline _quarto-engine-repro/observations.json` checks that the pinned
release reproduces **observed** outcomes; omit for future releases. The
runner exits nonzero on an unclassified outcome, unexpected execution or
baseline mismatch, including a fix that changes a known result. The
`intended` field expresses a proposed scalar-inheritance expectation,
not necessarily supported/documented Q2 behavior for alternative
metadata spellings such as `execute.engine`.

Results: M = literal successful render (plus inspected Markdown on Q1
when no CLI override); J = explicit Jupyter runtime/launch failure (plus
inspected Jupyter on Q1 when no CLI override); Y = Q2 rejected empty
delimited YAML despite literal HTML; L = Q2 literal class-only output
with configured Jupyter, not proof of selected engine; ? = inconclusive.
The runner never equates merged metadata or an arbitrary failure with
engine binding. No test disables execution using an execution flag.
No kernel or cell execution is claimed.

- `releases.json`: exact Linux x86-64 assets, verified SHA-256 values,
  and corresponding tag commits. `install.py` downloads and checks a
  pinned archive before extracting it into a new directory.
- `observations.json`: local baseline, seven Q1 and two Q2 versions.
- `local-evidence.json`: extracted local diagnostic fields, exit codes
  and literal/marker evidence for all 198 renders.
- [Workflow](../.github/workflows/quarto-engine-repro.yml): separate
  characterization matrix, with complete commands, fixture contents,
  stdout/stderr in each job's JSON artifact. The new CI is independent
  of the local measurements.

See [the dedicated demo page](../pages/quarto-engine-binding.qmd) for
the result table, interpretation, and upstream issue routing.
