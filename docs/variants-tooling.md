# Trusted variants tooling

The student site and the review tools use the CTM Assessment commit in
`quarto-extensions.yml`. Its component commits are recorded in
`.github/merged-package-refs.json`. The file
`.github/variants-tooling/package.json` is the package builder's
`resolved-repos.json` receipt, including the SHA-256 digest of each file.

The manual checklist workflows take these files and the bootstrap from the default
branch. The bootstrap fetches four public Git revisions into temporary bare
repositories. It reads the CTM Assessment, CTM checkers, CTM libraries and
maths extension files without checking out or executing the downloaded code.
It recreates the native authoring inventory and checks every file against
the receipt before installing anything. The only extra file from py-exercise
is its short NOTICE. The bootstrap verifies the local copy against the same
receipt to avoid fetching a fifth repository. The upstream licence notices travel
with the extensions. A mismatched pin, changed file or conflicting installation
stops the job.

This replaces the October review archive. The current student package includes
both the native exporter and bot corrections. There are no separate overrides.
A clean run requires Git and read access to the four public repositories on
GitHub. The existing site and teaching decisions are unaffected by installing
these tools.

## Check a fresh checkout

Use a separate checkout with no installed extensions. Install the Python
dependencies in `.github/ctm-variants-requirements.txt` and Quarto 1.8.27.
Run the following commands at the repository root.

```sh
python -I .github/scripts/bootstrap-variants.py
python -I scripts/test-variants-installation.py
python -I scripts/test-variants-pipeline.py
```

The last command runs the approval checks on a disposable question. It leaves
the course's saved proposals and teacher decisions unchanged.

## Update the pin

1. In your normal course checkout, change `quarto-extensions.yml` to the full
   reviewed CTM Assessment commit and run `python scripts/setup.py`. Use the
   ordinary package without review overrides.
2. Copy each repository's commit from
   `.private-extensions/resolved-repos.json` into
   `.github/merged-package-refs.json`. Check the source revisions and the
   upstream licence notices. Copy the packaged
   `_extensions/ctm-assessment/licenses/py-exercise-NOTICE.txt` to
   `.github/variants-tooling/` if it changed.
3. Regenerate the receipt with the command below. The builder checks the
   assembled files and reproduces them from the public Git revisions.
4. Review the updated pins and receipt together. Repeat the fresh checkout
   checks and render both the normal student site and explicit variants review.
   Check each saved approval against the rendered question before publication.

```sh
python -I .github/scripts/build-variants-tooling.py --package .private-extensions/ctm-assessment-build/ctm-assessment
```

The default-branch inventory in `.github/ctm-variants-producer.json` binds the
trusted workflows, scripts and inputs. Merge a reviewed tooling change before
using those workflows on another pull request. Updating the tooling does not
turn on automatic recording or grant approval to any proposal.
