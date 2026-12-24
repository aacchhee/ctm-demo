# CTM demo

A Quarto website that tries out CTM Assessment as a course would use it:
JSXGraph boards, browser-based Python, automatically checked mathematics,
variants, similar practice problems, saved answers and AI feedback, in
English and several other languages. It installs only the `ctm-assessment`
package and is one of its consumer tests.

- **Interactive mathematics:** a vector applet, the power method through the
  Rayleigh quotient, physics and Gaussian elimination problems, and STACK-style
  questions with reviewed variants (`pages/stack-oppgaver.qmd`).
- **Similar problems and handwriting:** AI-generated practice and photo
  feedback pages.
- **Your experiments here:** a clean page for new content.
- **Help:** ingredients, a GitHub-adapter workflow diagram, VS Code setup,
  publishing, and troubleshooting.

## Reuse

The author's teaching text is available under CC BY 4.0, example code under
CC0 1.0 and site software under AGPL-3.0-or-later. Third-party material keeps
its own terms. See [LICENSE](LICENSE) for the scope and full licence texts.

## Run locally

Install Git, Python 3.12, and Quarto 1.8.27. Open this folder in VS Code.

```bash
python -m venv .venv
# Activate .venv for your shell.
python -m pip install -r requirements.txt
python scripts/setup.py
quarto preview
```

For a static build, run `quarto render`. Full instructions, including Windows
activation, are in [pages/help.qmd](pages/help.qmd).

## GitHub Pages

Pushes to `main` install extensions, render, and publish to `gh-pages`.
Pull requests build without publishing. After the first successful build,
select **Settings → Pages → Deploy from a branch → gh-pages / (root)**.

Expected URL: <https://aacchhee.github.io/ctm-demo/>.

## Structure

Content lives in `.qmd` wrappers and `_includes/*.md`; `_quarto.yml` configures
the site. `quarto-extensions.yml` names only `ctm-assessment`, at the immutable commit
in its `ref:`.
`scripts/setup.py` is shared by local development and GitHub Actions. It fetches
that umbrella source, runs its builder, and installs the assembled distribution.
The full suite is enabled through the `ctm-assessment` filter. Component sources
are selected only by CTM Assessment's manifest, which pins every component,
including the JSXGraph extension, by commit. The demo has no separate
component refs.
Setup verifies installed files against the umbrella's hashes and copies its
revision record to `.private-extensions/resolved-repos.json`.
To update, re-run setup and render both student and review profiles before publishing.
No external course checkout or course-site link is required.

Mathematics fields start blank by default. Use `initial-values` only for an
exceptional activity that needs a particular starting draft. Linked JSXGraph
images and current board state can be explicitly included as feedback context
without replacing the learner's typed answer.

See [pages/help.qmd](pages/help.qmd) for the ingredient list and authoring workflow.

The four STACK definitions live in `_includes/stack/*.qmd`. With the reviewed
native pack, render their nonstudent authoring preview explicitly:

```sh
CTM_VARIANTS=review quarto render pages/stack-oppgaver.qmd --profile variants-review
```

This local preview leaves all teaching decisions unchanged. The four questions
have 99 retained examples. Earlier decisions remain in the histories, but a
changed question or grading rule needs a fresh review. Required mode needs
current approvals in each family before the student site can build.

After a push to main, the Pages workflow checks the generated questions
before publication. If a decision is needed it opens a review with the proposed
questions. The previous website stays online. Read the questions and the
answers before approving the review. Approval applies to the whole proposal.
Wait for the history files to appear in the review, then merge it. Use the
individual review pages for a partial decision or rejection.

If GitHub refuses to open the pull request, read the proposals in the
**Publish the course** run summary. [How to retry](docs/variants-approval.md#retry-a-review).

To inspect the proposed questions locally after setup, run
`python .github/ctm/course_review.py scan review-output` with an empty
output folder. This does not record any decisions. The GitHub workflow needs
permission to create pull requests. The site continues to publish from
`gh-pages` so the separate previews remain available. The older manual tools
remain available for individual decisions.
See [_includes/stack/README.md](_includes/stack/README.md) for the authoring
sources and [docs/variants-approval.md](docs/variants-approval.md) for limits
on recording decisions.

## Coordinated dependency reviews

The trusted variants review tool and its pinned package are described in
[docs/variants-tooling.md](docs/variants-tooling.md).

Normal builds use the component commits pinned in the manifest of
`ctm-assessment` at the revision in `quarto-extensions.yml`. A non-main review commit can declare exact dependency
SHAs in a `CTM-Review-Refs: {"ctm-libs":"<40-character SHA>"}` commit trailer.
The visibly named workflow step prints those refs; the umbrella records them in
`resolved-repos.json`. Main ignores review trailers. Merge upstream changes
first, then rerun consumers with default dependencies before merging them.

## Public STACK question audit

Maintainer report: <https://aacchhee.github.io/ctm-demo/stack-audit/>.
The standalone project in `_stack-audit/` records mathematics and PRT findings,
counterexamples, proposed repairs and regression cases against a pinned upstream
commit. Downloads include a reproducible question inventory and source hashes.
An early statistics overview counts record verdicts by pack, error classes and
PRT failure mechanisms. `_stack-audit/classifications.json` explicitly maps each
finding to affected records; unflagged records remain undecided, not certified
correct. Class counts overlap, while question counts are deduplicated.
The node-count comparison uses individual named PRTs, separating direct defects
from missing cross-PRT consistency checks. Explicit attribution is maintained in
`_stack-audit/prt-attribution.json`; the build verifies names and node counts
against the pinned XML and publishes a per-tree ledger.

Install the plot dependency with `python -m pip install -r _stack-audit/requirements.txt`,
then run `python scripts/build-stack-audit.py` after rendering the main site.
It uses Quarto, Matplotlib and Python's standard library, fetches the pinned public upstream
archive, verifies inventory totals and selected witnesses, and copies the report
to `_site/stack-audit/`. It does not execute STACK/Maxima grading.

The audit branch also has a scoped preview workflow that publishes only this
report, preserving the other CTM demo pages. Main's normal build preserves the
report through the same build script after this change is merged.


