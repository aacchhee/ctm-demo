#!/usr/bin/env python3
"""Characterize engine binding with an ordinary Python fence, without Jupyter.

All fixtures are generated in a fresh temporary directory, outside the website
project. The cell would create a marker and raise if executed. The runner
requires a bare Python (no Jupyter) and records actual render + diagnostic CLI
results, rather than inferring the selected engine from merged metadata alone.
"""
from __future__ import annotations

import argparse
import concurrent.futures
from dataclasses import dataclass
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import tempfile

BODY = '''# Probe

```{python}
from pathlib import Path
Path("cell-executed.txt").write_text("executed")
raise RuntimeError("CTM_ENGINE_SENTINEL")
```
'''
BASE = "project:\n  type: default\nformat: html\n"
TITLE = "title: Engine probe\n"
M = "engine: markdown\n"
J = "engine: jupyter\n"
NESTED = "execute:\n  engine: markdown\n"
NESTED_J = "execute:\n  engine: jupyter\n"


@dataclass(frozen=True)
class Case:
    name: str
    expected: str
    project: str = ""
    document: str | None = TITLE
    path: str = "probe.qmd"
    extra: tuple[tuple[str, str], ...] = ()
    args: tuple[str, ...] = ()
    profile: str = ""
    class_fence: bool = False
    whole_project: bool = False


# M/J are the proposed precedence for explicit declarations, not an assertion
# that historical releases honor inheritance. The class fence is a control only.
CASES = (
    Case("autodetect", "J"),
    Case("class-control", "M", class_fence=True),
    Case("document", "M", document=TITLE + M),
    Case("project", "M", project=M),
    Case("project-no-yaml", "M", project=M, document=None),
    Case("project-empty-yaml", "M", project=M, document=""),
    Case("project-full-render", "M", project=M, whole_project=True),
    Case("directory", "M", project=J, path="sub/probe.qmd", extra=(("sub/_metadata.yml", M),)),
    Case("nearest-directory", "M", project=J, path="sub/deep/probe.qmd",
         extra=(("sub/_metadata.yml", J), ("sub/deep/_metadata.yml", M))),
    Case("document-over-directory", "M", project=M, path="sub/probe.qmd",
         extra=(("sub/_metadata.yml", J),), document=TITLE + M),
    Case("document-over-project", "M", project=J, document=TITLE + M),
    Case("document-jupyter-over-project", "J", project=M, document=TITLE + J),
    Case("profile", "M", project=J, extra=(("_quarto-probe.yml", M),), profile="probe"),
    Case("project-metadata-file", "M", project="metadata-files: [engine.yml]\n",
         extra=(("engine.yml", M),)),
    Case("cli-over-document", "M", document=TITLE + J, args=("-M", "engine:markdown")),
    Case("cli-no-yaml", "M", document=None, args=("-M", "engine:markdown")),
    Case("cli-empty-yaml", "M", document="", args=("-M", "engine:markdown")),
    Case("cli-over-project", "M", project=J, args=("-M", "engine:markdown")),
    Case("nested-project", "M", project=NESTED),
    Case("nested-document", "M", project=J, document=TITLE + NESTED),
    Case("flat-document-over-nested-project", "M", project=NESTED_J, document=TITLE + M),
    # Reverse-direction control: not just autodetection. A class fence alone
    # normally selects markdown; a project Jupyter declaration should force J.
    Case("project-jupyter-class", "J", project=J, class_fence=True),
)


def cmd(argv, cwd, env, timeout=40):
    try:
        p = subprocess.run(argv, cwd=cwd, env=env, text=True,
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
        return dict(argv=argv, rc=p.returncode, stdout=p.stdout, stderr=p.stderr)
    except subprocess.TimeoutExpired as e:
        def decode(x):
            return x.decode(errors="replace") if isinstance(x, bytes) else x or ""
        return dict(argv=argv, rc=None, stdout=decode(e.stdout), stderr=decode(e.stderr), timeout=True)


def diagnostic(raw, q2):
    if raw is None or raw["rc"] != 0:
        return None
    try:
        data = json.loads(raw["stdout"])
        if q2:
            return {"engine": data.get("engine"), "execute_engine": (data.get("execute") or {}).get("engine")}
        return {"engines": data.get("engines"),
                "format_engine": data.get("formats", {}).get("html", {}).get("execute", {}).get("engine")}
    except (ValueError, AttributeError, TypeError):
        return None


def run_case(c, root, quarto, q2, env):
    folder = root / c.name
    folder.mkdir()
    doc = folder / c.path
    header = "" if c.document is None else "---\n" + c.document + "---\n\n"
    fixtures = {"_quarto.yml": BASE + c.project,
                c.path: header + (BODY.replace("{python}", "{.python}") if c.class_fence else BODY),
                **dict(c.extra)}
    for name, value in fixtures.items():
        target = folder / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(value, encoding="utf-8")
    env = env.copy()
    if c.profile:
        env["QUARTO_PROFILE"] = c.profile
    # Diagnostics do NOT accept render's -M override. Skip for CLI cases.
    raw = None if c.args else cmd([quarto, "get-config" if q2 else "inspect", c.path], folder, env)
    info = diagnostic(raw, q2)
    args = [quarto, "render", "." if c.whole_project else c.path, "--to", "html",
            "--execute-daemon", "0", *c.args]
    rendered = cmd(args, folder, env)
    output = rendered["stdout"] + "\n" + rendered["stderr"]
    html_path = doc.with_suffix(".html")
    # In a clean project, only a successful render can create this HTML.
    html = html_path.read_text(encoding="utf-8", errors="replace") if html_path.exists() else ""
    literal = "CTM_ENGINE_SENTINEL" in html and "cell-executed.txt" in html
    marker = any(folder.rglob("cell-executed.txt"))
    jupyter_evidence = re.search(
        r"Starting\s+\S+\s+kernel|Jupyter is not available|Engine ['\"]jupyter['\"] is registered but its runtime is not available",
        output, flags=re.I)
    # J is a confirmed selection / attempted launch, not a successful kernel
    # start. Unrelated errors, timeouts or contradictions are never treated as J.
    if marker:
        observed = "EXECUTED"
    elif (q2 and rendered["rc"] not in (0, None) and literal
          and "Q-1-1" in output and "No YAML document found" in output):
        # Q2 rejects an empty delimited YAML block even if HTML is emitted.
        observed = "Y"
    elif rendered["rc"] == 0 and literal and not jupyter_evidence:
        # A class fence cannot prove forced engine selection in Q2: there
        # is no executable cell. Retain this as a diagnostic only.
        observed = "L" if q2 and c.name == "project-jupyter-class" else "M"
    elif rendered["rc"] not in (0, None) and jupyter_evidence:
        observed = "J"
    else:
        observed = "?"
    if not q2 and not c.args and observed in ("M", "J"):
        expected_inspect = {"M": "markdown", "J": "jupyter"}[observed]
        if not info or info.get("engines") != [expected_inspect]:
            observed = "?"
    return dict(case=c.name, intended=c.expected, observed=observed,
                fixture_files=fixtures, profile=c.profile, diagnostic=info, diagnostic_command=raw,
                render=rendered, html_literal=literal, cell_marker=marker,
                jupyter_evidence=jupyter_evidence.group(0) if jupyter_evidence else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--quarto", required=True, help="Absolute path or command name (q1 or q2)")
    parser.add_argument("--python", required=True, help="Bare Python executable, e.g. /tmp/bare/bin/python")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--jobs", type=int, default=1)
    parser.add_argument("--baseline", type=Path, help="Fail when results differ from this version's recorded observations")
    args = parser.parse_args()
    quarto = shutil.which(args.quarto)
    python = shutil.which(args.python)
    if not quarto or not python:
        parser.error("Cannot find the specified Quarto or Python")
    quarto, python = os.path.abspath(quarto), os.path.abspath(python)
    env = os.environ.copy()
    for key in ("QUARTO_PROFILE", "QUARTO_PROJECT_DIR", "QUARTO_REPLAY", "QUARTO_JUPYTER_PYTHON", "PYTHONPATH",
                "PYTHONHOME", "VIRTUAL_ENV", "CONDA_PREFIX"):
        env.pop(key, None)
    env.update(QUARTO_PYTHON=python, PATH=str(Path(python).parent) + os.pathsep + env["PATH"],
               PYTHONNOUSERSITE="1", NO_COLOR="1", TERM="dumb")
    with tempfile.TemporaryDirectory(prefix="ctm-engine-") as tmp:
        root = Path(tmp)
        probe = cmd([python, "-c", "import importlib.util, sys; print(sys.version); assert all(importlib.util.find_spec(p) is None for p in ('jupyter', 'nbformat', 'ipykernel'))"], root, env)
        if probe["rc"] != 0:
            parser.error("Test Python is not bare: " + probe["stderr"])
        version_run = cmd([quarto, "--version"], root, env)
        if version_run["rc"] != 0:
            parser.error("Quarto --version failed: " + version_run["stderr"])
        version = version_run["stdout"].strip()
        q2 = version.startswith("q2 ")
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as pool:
            cases = list(pool.map(lambda c: run_case(c, root, quarto, q2, env), CASES))
        result = dict(version=version, version_command=version_run,
                      measured_at=datetime.now(timezone.utc).isoformat(), platform=platform.platform(),
                      python=probe, cases=cases)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"### {version} (bare Python)\n\n| Case | Intended | Observed |\n|---|---|---|")
    for c in cases:
        print(f"| {c['case']} | {c['intended']} | {c['observed']} |")
    if any(c["observed"] not in ("M", "J", "Y", "L") for c in cases):
        print("\nAn unknown or unexpected execution result needs investigation.")
        return 1
    if args.baseline:
        baseline = json.loads(args.baseline.read_text())["observations"][version]
        actual = {c["case"]: c["observed"] for c in cases}
        if baseline != actual:
            print("\nChanged observations (not necessarily a regression):",
                  {k: (baseline.get(k), v) for k, v in actual.items() if baseline.get(k) != v})
            return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
