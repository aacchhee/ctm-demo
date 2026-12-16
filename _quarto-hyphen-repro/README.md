# Quarto: a hyphenated block name selects Jupyter

A minimal reproduction for a Quarto issue. It uses no extensions and no filters.

A fenced block such as ```` ```{math-exercise} ```` or ```` ```{pyodide-python} ```` is not an executable cell; filter
extensions turn such blocks into HTML. Quarto 1.8.27 renders a page with only such a block with the markdown engine.
Newer Quarto (seen in 1.11.9) reads the name up to the hyphen (`math`, `pyodide`) as a language, finds no engine
for it and falls back to Jupyter: without Jupyter the render fails, with Jupyter it starts a Python kernel.

| Page | Block |
|---|---|
| `math-exercise.qmd` | ```` ```{math-exercise} ```` |
| `pyodide-python.qmd` | ```` ```{pyodide-python} ```` |
| `dot-form.qmd` | ```` ```{.math-exercise} ```` (control: never matched as a language) |
| `engine-markdown.qmd` | ```` ```{math-exercise} ```` with `engine: markdown` in the page (workaround) |

The workflow `.github/workflows/quarto-hyphen-repro.yml` renders each page with several Quarto versions, once with a
Python that has no packages (no Jupyter) and once with Jupyter installed. A job fails when a page does not render or
when rendering it starts a Jupyter kernel. The table of results is in each job's summary.

Run it by hand:

```bash
cd _quarto-hyphen-repro
python3 -m venv --without-pip bare
QUARTO_PYTHON=bare/bin/python quarto render math-exercise.qmd --to html
```

The folder name starts with `_`, so the demo website does not render it.
