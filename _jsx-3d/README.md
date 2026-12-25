# Surface demo

The public development site is https://aacchhee.github.io/ctm-demo/jsx-3d/ .
The source lives on `feature/linked-surface`. The regular site, main branch,
CTM pins and course materials are independent.

| page | scenes | mode |
| --- | --- | --- |
| index.qmd | `explorer` (assessment id `walk`) | eager frame |
| lessons.qmd | `road`, `slope`, `saddle`, `plane`, `level` | inline |
| signals.qmd | `clock`, `circuit` | inline |
| question.qmd | `horizontal` (assessed, Norwegian) | eager frame |
| stack.qmd and stack/index.html | three STACK practice questions with paired XML downloads | native Maxima and one sandbox per plot |
| plot3d.qmd | `plot3d` with a spec, `parametric` | inline |
| gallery.qmd | `mobius`, `intersect`, `vectors`, `wave`, `coordinates`, `planes`, `frenet` | inline, shared links |
| optimize.qmd | `critical`, `lagrange` | inline, shared links |
| authoring.qmd, maintainers.qmd | none | |
| labs.html and lab-*.html | nine physics experiments | static catalogue and one local View3D per experiment |

Use Python 3.12, GNU Make, Node 24.19.0 and Quarto 1.8.27. From ctm-demo:

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install sympy==1.13.3 PyYAML==6.0.3
python3 scripts/build-jsx-3d.py
python3 -m http.server 4321 --directory _jsx-3d/_site --bind 127.0.0.1
```

The build fetches the exact two Git objects in pins.json into temporary
checkouts. It runs npm ci, make core, make surface scene, the plugin's Node tests
(`node --test 'extensions/surface/test/*.test.js'`), the strict extension
staging with its hash check, and a standalone Quarto website render. The site
uses the compiled local runtime in both the plain and Quarto demos: the
plugin bundles `jsxgraph-surface.js` and `jsxgraph-time.js` next to
`jsxgraphcore.js`, `explorer.css` and `scenes.json`. build.json records the
selected revisions and the runtime digests. Only the local HTTP server is
needed to browse the finished site. No npm or Quarto tools run in a visitor's
browser.

The build then checks every page: the number of scenes, that inline pages
have no frames, that each gallery and optimisation window has a heading, a
task paragraph, a shared inline scene and a fallback text, that every block
with a spec has its own fallback text, that no page loads anything from
another host, the MathML fractions, powers, subscripts and radicals, the local
checker and the runtime digests.

## Single-board View3D example

[The moving saddle](https://aacchhee.github.io/ctm-demo/jsx-3d/extensions/surface/gl3d.html) loads core and the standalone WebGL renderer. One board contains a 2D slider and a View3D with a draggable point on a surface. The site browser test loads these files from the rendered site, drags the point, checks the camera and changes the slider. The release workflow compares the live HTML and GL3D script with the tested artifact.

The moving intersection (`extensions/surface/intersection.html`) adds `jsxgraph-scene.js` after GL3D. Its SHA-256 is pinned separately from the full lesson bundle.

## Physics labs

The [gallery](https://aacchhee.github.io/ctm-demo/jsx-3d/labs.html) links directly to each experiment. The builder runs `scripts/labs/pages.mjs` inside the staging process. It writes the catalogue and nine Quarto sources in the temporary lesson project. Always use the demo builder to render this project. Edit the [modules](labs/) and the [page generator](../scripts/labs/pages.mjs) in the repository. Generated files in `_site/` are disposable.

The demo loads the already pinned core, stylesheet and surface bundle from `distrib/`. It makes no changes to the course extensions. The browser creates one board per page and uses the SVG fallback if WebGL is unavailable. The second diagram is a local SVG projection of the same state. The separate lab module and stylesheet hashes are in `build.json` under `labs`.

Each module supplies a fixed investigation, controls, clock and per-attempt model. Its `lesson.start` names the purpose, a first action, a starting setup, three comparison points, a live reading and a worked example. The opening experiment is usable immediately. The prediction is optional and ungraded.

**Start measuring** loads the first setup. **What’s given and how to read the plots** explains the data, the task and the connection between the diagrams. Each step loads its own settings and keeps the notes. **Restore step settings** repeats the setup. **Revisit first experiment** lets students try the opening again and return to their measurements. **See a worked example** connects a reading to a calculation and its interpretation. **Try the questions** opens practice. **Load on plots** places a practice prompt beside the plots and provides a way back to its answer field. **Try a new case** opens the transfer questions.

Observations and transfer explanations are optional and ungraded. The two sets of checks each open one question at a time after a correct answer or an explicit reveal. A format error leaves the next question closed. The current tally includes corrections. A separate count and the original answer record distinguish first attempts from work with hints or solutions. **Reset experiment** restores physical parameters and clears a map selection. **New attempt** clears notes, responses, grades and prediction. Nothing is posted, persisted across reloads or encoded into links.

From the repository root, after a build, run the following checks. The browser scripts accept the path to a staged site. They use Python Playwright and the Chromium executable selected by `CHROMIUM`, or Playwright's bundled Chromium when it is unset.

```sh
node --test --test-isolation=none 'scripts/labs/*.test.mjs'
python3 scripts/labs/browser.py _jsx-3d/_site
python3 scripts/labs/assessment.py _jsx-3d/_site
```

The strict build runs the model tests every time. With `--browser` it also runs the two scripts against the actual output before installation. The [lesson design notes](../docs/jsx-3d-physics-labs.md) include assumptions and remaining CTM integration work.

## STACK in 3D

[Try the three questions](https://aacchhee.github.io/ctm-demo/jsx-3d/stack/index.html) or [download the XML for a course](https://aacchhee.github.io/ctm-demo/jsx-3d/stack.html). Each answer is one algebraic STACK input, scored with `AlgEquiv`. All three share a keyboard-accessible camera and slider. In the two questions that ask for an exact value, the slider steps skip the answer. Each has a worked solution, a hint, a review explanation and four question tests. The site saves no attempts.

The examples use fixed constants. The renderer checks that each native payload has one deterministic instance and removes the unused version toolbar. It leaves CTM’s grading data unchanged. Rotate the view to see the solid part of the profile change to faint dashes wherever the surface hides it.

The [question generator](../scripts/labs/questions.py) uses [board templates](../scripts/labs/stack/) to produce the two XML exports per question. Run the following from the repository root after editing.

```sh
python3 scripts/labs/questions.py
python3 scripts/labs/test_questions.py
node --test --test-isolation=none 'scripts/labs/*.test.mjs'
python3 scripts/build-jsx-3d.py
python3 scripts/labs/ctm_browser.py _jsx-3d/_site
```

Commit the XML alongside its sources. CI runs the native browser test with `--browser`. The CTM page has its own Quarto project. [ctm_native.py](../scripts/labs/ctm_native.py) fetches three exact CTM commits, the verified Maxima runtime-v4 release and local MathJax assets. This step needs network access even with `--local`. Only the staged CTM board switches from its stock core to the combined script. Its sandbox and policy stay in place, and its input bridge gets one more line for answers typed after a failed plot. The runtime includes its licence and source notices. See `stack/build.json` and `stack/sources.txt` in the output.

The Moodle exports use STACK's `overridejs` to load that same combined file at the demo URL. For a course, host a trusted copy and change the URL before import. Preview it with the site's actual script policy. The builder verifies both new hashes in `pins.json`. The combined bytes are `jsxgraphcore.js`, a newline, a semicolon, a newline and `jsxgraph-gl3d.js`, in that order. Review both hashes when changing the JSXGraph pin.

## Local build

With sibling checkouts `../jsxgraph` and `../jsxgraph-quarto`, this builds
the site from their working trees as they are, including uncommitted files:

```sh
python3 scripts/build-jsx-3d.py --local
```

It copies both trees (`git ls-files -co --exclude-standard`, plus
`distrib/`), links `node_modules` instead of running npm ci, stages with
`sync-surface.py --dev` and checks the served runtime against the files it
built instead of the pins. Every page check still runs. build.json then says
`"local": true`. Use it only for development. CI never passes `--local`.

A local build also compares itself with the pins. When pins.json does not
name the sibling HEADs, a sibling has uncommitted changes to tracked files,
or the built bundles differ from surface-runtime.json, it prints a WARNING
that lists each mismatch and records the list as `"drift"` in build.json.
Before pushing, with both siblings clean at the pinned commits, run

```sh
python3 scripts/build-jsx-3d.py --local --require-pins
```

which fails on any mismatch.

## Browser tests

To compare playback, save a copy of the rendered site before rebuilding.
Run `python3 scripts/labs/profile.py /path/to/before _jsx-3d/_site` on an
otherwise idle machine. The script alternates builds in Chromium with
SwiftShader, starts the real Play control and reports frame intervals and
slider changes for the twin pendulums, driven spring and waves. Each sample
uses a fresh browser context. The 95th percentile highlights pauses that a
median can miss. Software rendering times depend on the machine and load.
The existing drag and animation tests still enforce their original limits.

### Playback comparison from 22 December 2026

The comparison used strict builds of [the previous demo](https://github.com/aacchhee/ctm-demo/commit/b205979d4c6eb2004ecf31fe13ac6955404bd7e4)
and [the revised demo](https://github.com/aacchhee/ctm-demo/commit/cc2b2d763b1d5dff3f500d78f691bd6c8fa292bb).
Both used the same unmodified JSXGraph core. Chromium 154 ran with ANGLE
and SwiftShader at 1280 × 940. Each cell covers 80 animation intervals in
two runs per build. Lower values mean shorter waits between frames.

| Lab | Median before | Median after | 95th percentile before | 95th percentile after |
| --- | ---: | ---: | ---: | ---: |
| Twin pendulums | 74.70 ms | 36.90 ms | 138.10 ms | 57.40 ms |
| Driven spring | 34.65 ms | 19.85 ms | 54.00 ms | 36.80 ms |
| Waves | 78.30 ms | 51.45 ms | 104.80 ms | 68.10 ms |

The pendulum and spring controls advanced in all 80 intervals on both
builds. The wave control advanced in 73 before and 80 after. The lab clock
rounds to its time step, so a frame need not advance the simulation.
The results describe the software renderer on this runner. A physical GPU,
display refresh rate and other work on the machine can change the timings.

Four time changes on the pendulum page used to request depth four times
and rebuild each 501-point trail four times. Both counts fell to zero.
The moving plane is translucent and cannot hide a trail. The driven
spring continued to move on the chart without updating its stationary
3D response surface. The waves still needed all four depth queries.
The three charts now keep their fixed SVG traces while the markers move.

At 360 and 1280 CSS pixels wide, the two builds produced identical 3D board
screenshots at each sampled camera angle, including after rotation. The
separately composited
2D chart traces showed small raster differences. The linked explorer's
3D drag measured 19.2 ms median and 39.8 ms at the 95th percentile.
It passed the existing 50 ms limit. The comparison does not establish
a general speedup for camera rotation.

CI runs `python3 scripts/build-jsx-3d.py --browser`. After the page checks it
runs the plugin's browser suite with `JXG_REQUIRE_BROWSER=1`, so a missing
Playwright fails instead of skipping, then renders the Quarto extension's
example pages and runs its `tests/linked.py`. It needs Node Playwright with
Chromium (on `NODE_PATH`) and Python Playwright. `--browser` also works with
`--local`. Before the build, CI runs `python3 -I scripts/test-build-jsx-3d.py`,
which tests the pin checks, the browser gate and the fallback check of the
build script without network, Quarto or a browser.

## Updates

1. Push the plugin changes to the JSXGraph fork. Build that commit with
   `npm ci && make core surface scene`. Update the JSXGraph revision and the
   digests in the Quarto fork's surface-runtime.json. Stage and test its
   scenes.
2. Push the tested Quarto revision. Update both full commit IDs in pins.json
   and the standalone scene and STACK hashes. A dependency repository push
   by itself cannot change a pinned site.
3. Relevant pull requests run the separate read-only demo build. Changes to
   the pages, pins, builder or workflow pushed to feature/linked-surface also
   publish the built output to the jsx-3d directory of gh-pages. Both publishers
   use the same Pages concurrency group and retain other directories. The
   workflow then compares the live pages, `build.json` and the runtime files
   (`linked-loader.js`, `jsxgraphcore.js`, `jsxgraph-surface.js`,
   `jsxgraph-time.js`, `explorer.css`, `scenes.json`) with the artifact.

For a manual rebuild, use **Re-run all jobs** on the most recent successful
feature-branch push in the JSXGraph 3D demo workflow. With GitHub CLI:

```sh
gh run list --branch feature/linked-surface --event push --json workflowName,databaseId,headSha
gh run rerun RUN_ID
gh run watch RUN_ID --exit-status
```

Choose the current head's JSXGraph 3D demo run. GitHub only exposes the
workflow_dispatch button for a workflow on the default branch.
The Norwegian practice question uses a local checker and a sandboxed
assessment bridge. No answers are uploaded. Shared links keep figure states
only in the page address. See the pinned Quarto checkout's docs/surface.md
for the separate CTM offline limitation.
