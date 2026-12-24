"""Replay literal learner answers against the installed CTM templates, without decisions."""
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[1]
adapter = runpy.run_path(str(ROOT / "_extensions/math-exercise/question-variants.py"))
adapter["install_imports"]()  # Verify and use the course's own checker and authoring tools.

from sympy import Integer, Symbol
from ctm_checkers.testing import raw
from ctm_variants.generation import execute
from ctm_variants.validation import validate_math_candidate
from variant_resolver import resolver


def replay(topic, choices, cases):
    """Use fixed picks, even when the example is outside the current review batch."""
    file = f"_includes/stack/{topic}.qmd"
    label = f"stack-{topic}"
    source = adapter["current_source"](dict(projectRoot=str(ROOT), file=file, label=label))
    options = source["options"]
    resolve = resolver(source["question"], options, file=file, label=label)
    variables = {name: Symbol(name) for name in options.get("vars", "").split()}
    selection = execute(options["variables"], variables=variables, replay=list(map(Integer, choices)))
    data = resolve(selection)["data"]
    # Preserve decimals, unevaluated calls and removable holes exactly as typed.
    for name, answers, score in cases:
        data["options"]["tests"].append(dict(name=name, answers=list(map(raw, answers)), score=score))
    result = validate_math_candidate(**data, base=ROOT, file=file, label=label)
    print(f"{label} {choices}: teacher answer and {len(result['tests'])} cases passed")


def main():
    derivative = "2/(x-1)^2"
    line = "(2*x+19)/9"
    replay("tangent", [3, 1, -2], [
        ("exact expanded line", [derivative, line], 1),
        ("close decimal line", [derivative, "1.66666666667+0.22222222222*(x+2)"], 0.5),
        ("tiny perturbation", [derivative, line + "+0.000000000001"], 0.5),
        ("extra derivative hole", ["2*x/(x*(x-1)^2)", line], 0.5),
        ("extra line hole", [derivative, line + "*(x-1)/(x-1)"], 0.5),
        ("automatic differentiation", ["diff((x-3)/(x-1),x)", line], 0.5),
    ])
    replay("tangent", [3, 1, -1], [
        ("exact terminating decimals", [derivative, "0.5*x+2.5"], 1),
    ])
    replay("triangles", [3, 1], [
        ("exact ratio", ["4/5"], 1),
        ("three decimals", ["0.800"], 1),
        ("rounded diagram lengths", ["2.67/3.33"], 0),
    ])
    replay("triangles", [3, 2], [
        ("round once", ["0.857"], 1),
        ("double rounding", ["0.858"], 0),
    ])
    # For k=1, sin(5 degrees) rounds to 0.09. The old key was 0.087.
    readings = ["0.82", "0.57", "-0.61", "-0.79"]
    replay("values", [1], [
        ("upper edge and endpoint", readings + ["0.11", "1.00", "0.82", "-0.57"], 1),
        ("lower edge", readings + ["0.07", "0.98", "0.82", "-0.57"], 1),
        ("outside corrected interval", readings + ["0.067", "1.00", "0.82", "-0.57"], 7/8),
        ("above unit circle", readings + ["0.09", "1.01", "0.82", "-0.57"], 7/8),
    ])
    replay("values", [65], [
        ("axis and negative endpoint", ["0.34", "0.94", "-0.06", "-1", "-0.57", "0.82", "1", "0"], 1),
        ("below unit circle", ["0.34", "0.94", "-0.06", "-1.01", "-0.57", "0.82", "1", "0"], 7/8),
    ])


if __name__ == "__main__":
    main()
