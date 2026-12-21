# Physics and mathematics in the same experiment

**[Open the nine interactive labs](https://aacchhee.github.io/ctm-demo/jsx-3d/labs.html)**

All nine labs run in the Quarto demo. Each uses one live JSXGraph View3D and a linked diagram. The [site modules](../_jsx-3d/labs/) provide 29 practice questions and 20 transfer questions. The checker runs in the browser for immediate formative feedback. Scores and predictions stay on the current page. New attempt or reload clears them.

This document records the reviewed lesson designs and proposals for deeper CTM integration. The deployed demo uses its own small assessment component. A CTM Assessment course package, saved grades, teacher reporting and optional Python programming activities remain future work. The [build and test guide](../_jsx-3d/README.md) describes the running version.

A student changes one quantity in a 3D scene, measures what happens and uses mathematics to explain the result. A final question changes one condition. Success means the student can use the model on the new case.

The first five labs have detailed lesson plans below. The table summarises the remaining four. These are original lesson designs inspired in part by the [CalcPlot3D project’s GeoGebra catalogue](https://sites.monroecc.edu/multivariablecalculus/geogebra-visualizations/) and [differential equations materials](https://sites.monroecc.edu/multivariablecalculus/visualizing-differential-equations/). They use Quarto and JSXGraph without a GeoGebra runtime.

## Using the published labs

Start with [Flood the Pass](https://aacchhee.github.io/ctm-demo/jsx-3d/lab-flood.html). Drag **Water level** from 0.25 to 1.25. Look for the strip of dry ground that separates the pools on the map. Use the three marked levels to compare the same moments in 3D. Describe what changes before trying to name the exact level where the pools meet.

Choose **Start measuring**. The first setup loads automatically. Open **What’s given and how to read the plots** to check the starting conditions and what to find. Each step tells you which control to change and what to record. Use **Restore step settings** to repeat a measurement. Predictions and notes are optional.

Open **Review observations**, then **See a worked example**. Identify the reading the example uses, reproduce the calculation and check what the result means in the picture. Select **Try the questions** when ready.

The practice questions show which method to use. **Load on plots** brings a question next to its experiment when that helps. A paper calculation can change a quantity that has no corresponding control. **Try a new case** opens the transfer questions with new data. Record a reason before checking, then compare it with the worked argument. The checker grades the answer only. Its counts separate current correct answers from first attempts without help. A correct retry is useful practice and does not establish independent mastery.

| Lab | Evidence to collect before calculating |
|---|---|
| Twin Pendulums | Record the tip gaps at the same instant and put them in the same units. The two scales differ. |
| Split the Valley | Compare the sign of the bead position at three marked times with zero tilt. |
| Bifurcation Lab | Follow the lower stable branch in the tilt–position diagram. Compare its end with the delayed motion of the bead. |
| Spring Lab | Time two same-sign peaks, then compare the steady response under three drive frequencies. |
| Flood the Pass | Compare the dry gap, contact point and open channel. Mark the pass before calculating the exact level. |
| Wave Detective | Compare a momentary zero and a permanent zero over a whole cycle. Relate the two paths to the phase difference. |
| Mystery Scan | Match a slice to its area and compare the midpoint bars with the integral. |
| Knot Lab | Check both angles at half and full progress. Distinguish accumulated turns from the wrapped position. |
| One-Sided Railway | Track the signed edge position and normal separately when the cart returns to the seam. |

## Original design notes

The examples and suggested assessments below record the design process. The published questions use updated values and tasks, including separate paper problems.

### How a lesson works

1. **Predict.** Show a still scene, units and assumptions. Ask for a number, expression or marked point before revealing the answer overlay. Keep a copy of the ungraded prediction for reflection during this attempt. Start a fresh attempt explicitly.
2. **Experiment.** Let the student change one variable at a time. Link the physical scene and a mathematical view through one model. Offer play, pause, step, reset, keyboard controls and a readable table of values.
3. **Explain.** Ask for a calculation and a short physical explanation. Give a hint about the misconception that produced the answer. Allow a revised attempt.
4. **Transfer.** Change one parameter or initial condition. Ask for a new prediction with the reveal hidden. Check that answer independently of the practice scene.

Use the prediction for discussion. Score the mathematical check and the transfer task separately. A student who can give the right coordinates or expression by keyboard gets the same credit as one who uses the scene. A short explanation can use a teacher rubric. No AI service is needed for a correct grade.

## Five flagship labs

### 1. Twin Pendulums

**Question.** Two double pendulums start 0.1° apart. Will the tips be more than 10 cm apart after five seconds?

**Experiment.** Release two identical planar double pendulums from rest. Change only the lower rod’s initial angle. Use two 1 m rods, two 1 kg point masses per pendulum and $g=9.81$ m/s². Use lower angles 10° and 10.1°. Start both upper rods at 5°, then repeat with both at 120°. Scrub the replay. The third axis of each tip trail is time, measured in seconds. A horizontal time slice selects both pendulum poses and the corresponding point on the separation graph. Show the planar mechanism alongside it.

**Model.** Use point masses, massless rigid rods, uniform gravity and no friction. Measure both angles from downward vertical. With rod lengths $l_1,l_2$, the tip is $(l_1\sin\theta_1+l_2\sin\theta_2,-l_1\cos\theta_1-l_2\cos\theta_2)$. Plot the Euclidean distance between tips. One large separation alone cannot establish chaos.

**Assessment.** For $l_2=1$ m and a lower-angle difference $\delta$ in radians, ask for the initial separation $2|\sin(\delta/2)|$ metres. At 0.1° it is about 1.745 mm. If a student uses degrees directly, ask what unit the sine function expects. For transfer, have students use a supplied pair of tip positions to check the 10 cm prediction after 5 s in the high-angle run. Accept a distance or its equivalent in the stated units. Then compare the two separation traces. Identify a time interval when the tips move closer again, and explain why equal starting distances do not imply equal motion. Look for a link between the initial configuration, gravitational torque and subsequent acceleration. An optional `py-exercise` asks for a function computing distance from two recorded tip positions.

**Reference check.** For the two upper angles above, numerical integration gives tip separations of about 1.015 mm and 21.48 cm respectively at 5 s. These values agreed between two independent integrations using RK45 and DOP853 and after reducing the maximum time step. Use supplied data at adequate precision for scoring. Keep the simulation free to explore nearby angles.

**Implementation notes.** Implement the coupled equations, deterministic replay and a bounded trail. Verify energy drift and short-time agreement after halving the integration step. Test small oscillations before selecting a sensitive large-angle example. Never grade the exact time at which chaotic trajectories separate.

### 2. Split the Valley

**Question.** Can tilting a surface make a bead jump to the other valley? Will it jump back at the same tilt?

**Experiment.** After the zero-tilt warm-up, set $a=3,h=0$ and start at $(-\sqrt3,1)$. Predict which way the bead will move. Compare the trajectory with the cross-section at $y=0$. Once near the left minimum, increase $h$ in steps toward 2. Allow time to settle away from the fold. Compare a finite hold at 2 with a step to 2.1. Wait until the bead has reached the right well, then reverse the sweep through 0 to $-2.1$. Mark where each resting place disappears.

**Model.** Use dimensionless coordinates and an overdamped bead. The vertical axis shows potential energy

$$
V(x,y)=\tfrac14 x^4-\tfrac12 a x^2-hx+\tfrac12 y^2.
$$

The motion follows $\dot x=ax-x^3+h$ and $\dot y=-y$. Hold $a,h$ fixed during each relaxation. Check the off-axis run against $y(t)=y(0)e^{-t}$ and verify that energy never increases during a hold, since $\dot V=-\lVert\nabla V\rVert^2$. Moving a slider can add energy. Distinguish the equilibrium threshold from a delayed jump during a fast sweep.

**Assessment.** At $a=1,h=0$, ask for both stable rest positions and a point separating the two basins. The minima are $(\pm1,0)$. Accept any point in the domain with $x=0$ on the basin boundary. Ask what a small sideways nudge at the origin does. In the $a=3$ experiment, pause before reversing and ask which well the bead will occupy on returning to $h=0$. It stays on the right and approaches $(\sqrt3,0)$. Ask why the same tilt now gives a different resting position. For transfer, change $a$ to 4 at zero tilt and predict the new minima $(\pm2,0)$. Compare the observed jumps at $a=3$ with the folds in the next lab.

### 3. Bifurcation Lab

**Question.** What happened to the resting place when the bead jumped?

**Experiment.** Use the same bead, parameters and initial conditions. Link three views of the same state. Show the energy surface, arrows on the phase line and the equilibrium branches. Let students switch between varying $a$ at zero tilt and varying $h$ at fixed $a$. Use solid and dashed lines plus labels for stable and unstable branches.

**Model.** For $f(x)=ax-x^3+h$, an equilibrium satisfies $f=0$. The sign of $f'=a-3x^2$ gives linear stability away from a multiple root. At $h=0$ the two outer branches $\pm\sqrt a$ appear for $a>0$. At $a=h=0$ use the flow $-x^3$ to establish stability at the triple root. At a fold solve $f=f'=0$ and check the flow on both sides.

**Assessment.** Starting in the left well with $a=3$, ask where the stable and unstable branches meet as $h$ increases. They meet at $x=-1,h=2$. At this threshold $f=(2-x)(x+1)^2$. From the left the bead approaches $-1$ asymptotically. A bead exactly there remains at rest. Show that $x=2$ is the other equilibrium, then increase $h$ past 2 to observe escape to the positive branch. The observed jump depends on the time allowed for relaxation. For transfer, reverse the sweep and find the opposite fold at $x=1,h=-2$. Compare $\dot y=y^2+2y+q$ at $q=1$. It has a similar one-sided equilibrium at $-1$, with no second finite equilibrium to the right.

**Shared model for 2 and 3.** One potential, one force law and one equilibrium calculation drive both labs. Resolve double roots and the symmetric triple root analytically. A sampled sign change alone misses a tangent root. Test rest, nudge, slow reversal and parameter reset.

### 4. Spring Lab

**Question.** Does the frequency of maximum displacement always equal the spring’s natural frequency?

**Experiment.** Pull and release the mass. Add damping, then switch on a periodic driver. Link the moving mass, the displacement trace and a 3D surface whose axes are driving frequency, damping and steady-state amplitude. A marker follows the settings. Show transient motion separately from the steady response.

**Model.** Use $m\ddot x+b\dot x+kx=F_0\cos(\omega t)$, with positive mass and stiffness. For the response surface require $F_0>0$ and $b>0$. The steady displacement amplitude is

$$
A(\omega,b)=\frac{F_0}{\sqrt{(k-m\omega^2)^2+b^2\omega^2}}.
$$

The positive-frequency peak is at $\sqrt{k/m-b^2/(2m^2)}$ when $b^2<2mk$. Otherwise the maximum is at zero frequency. This boundary differs from critical damping of the free system, $b^2=4mk$. At zero damping free oscillations persist even off resonance. At exact resonance the driven amplitude grows with time. Show these cases in the time trace only.

**Assessment.** With $m=1$ kg, $k=4$ N/m and $b=2$ N·s/m, compare the undamped natural frequency $2$, the damped free oscillation frequency $\sqrt3$ and the driven displacement peak $\sqrt2$, all in rad/s. Ask students to identify which value they can measure from the free trace and which from the ridge of the response surface. If they give 2 for both, ask which term dissipates energy. For transfer, set $b=3$ N·s/m and ask why there is no positive-frequency peak even though the free motion is underdamped.

**Implementation notes.** Synchronise the time solution with the analytic response surface. Compare the steady response after transients with the formula. Test the zero-force, critical damping and resonant limits.

### 5. Flood the Pass

**Question.** Two pools rise at the same rate. Where will their shorelines first touch?

**Experiment.** Start with the existing horizontal-tangent terrain $H(x,y)=(x^2-1)^2+y^2$. Give both basins the same prescribed water level $w$. Let the student mark the pass before raising a horizontal plane. Link the plane’s intersection with the terrain to the contour map. Step through $w=0.9,1,1.1$. This is a level-set model. It assumes a common imposed water height and does not simulate flow.

**Mathematical check.** The minima $(\pm1,0)$ have height zero. The saddle $(0,0)$ has height 1. Along $x=0$, $H=1+y^2\ge1$, and the path $y=0$ between the minima attains maximum height 1. Thus the closed flooded regions first touch at $w=1$. Explain why solving $\nabla H=0$ alone produces too many candidates.

**Assessment.** Use a graphical point check, then a separate numeric height check. A student selecting a minimum gets the hint “You found the bottom of a lake. What is the lowest point on the ridge between the lakes?” For transfer, change just $c$ in $H_c=(x^2-c)^2+y^2$ from 1 to 0.8. The pass stays at the origin and its height becomes $c^2=0.64$. Keep the existing $[-1.5,1.5]^2$ domain. Update the displayed equation and the checker together. Give separate credit for proving that any connecting path crosses $x=0$ at height at least $c^2$ and for exhibiting a path between the minima that never exceeds that height.

**Implementation notes.** Build a Flood preset using the explorer’s terrain and point response. Replace the horizontal-tangent prompt with the pass question. Add a controllable horizontal plane and corresponding contour. At the saddle, draw and check the analytical contact even if the sampled contour splits differently at a mesh vertex.

## Four further applications

| Lab | Physical experiment and mathematical view | Check and transfer |
|---|---|---|
| Wave Detective | Move two coherent sources in an ideal equal-amplitude ripple tank. Compare an animated surface with a buoy’s height over a cycle. | For in-phase sources check absolute path difference $(n+1/2)\lambda$ for cancellation. Reverse one source’s phase and predict the new nodal lines. A single zero crossing earns no credit for a permanent node. |
| Mystery Scan | Identify a sphere, right circular cylinder or right circular cone from horizontal slices at known heights. Use an upright axis and a known height range. Estimate its mass from cross-sectional area and uniform density. | For a sphere check $A(z)=\pi(R^2-z^2)$ within the sphere, then use $M=\rho\int A(z)\,dz$. Change radius and ask for the mass ratio. |
| Knot Lab | Two geared rotations guide a thread around a torus. Link the two phase angles to the 3D winding. | For positive integer windings $p,q$, distinguish one traced loop from the full torus link with $\gcd(p,q)$ components. Compare $(2,3)$ and $(2,4)$. The app must draw the missing phase-offset components explicitly. |
| One-Sided Railway | Attach an orientation marker to a cart following the centre line of a Möbius ribbon. Follow a continuously transported local surface normal. | Predict reversal after one lap and recovery after two. Change to an untwisted ribbon and ask which identification of the edges changed. |

## Proposed CTM course integration

- **Current tools.** Use `math-exercise` for equivalent expressions, numeric answers with displayed units and tolerances, and trusted custom Python checks. Use a separate response per scored question. A short `py-exercise` can test a particular calculation against unseen inputs. Keep integration, dragging and drawing in the browser without a Python call per frame.
- **Existing bridge.** The [Quarto horizontal example](https://github.com/aacchhee/jsxgraph-quarto/blob/c4f2ac031bc57940335d48905b5373fd3690d65d/examples/ctm-horizontal.qmd) pairs an `assessment_id` with `response: jsxgraph:horizontal` and a custom checker. It accepts any horizontal tangent point. Flood the Pass needs a different checker accepting only the pass. The [demo question](../_jsx-3d/question.qmd) uses a local example parent. Verify the complete CTM Assessment render separately.
- **Pilot grading contract.** The point response is `{"point":[x,y]}`. Validate two finite numeric coordinates in the authored domain. Accept Euclidean distance at most 0.08 from the saddle on this map, matching the existing interaction scale. Offer equivalent coordinate entry. Ask separately for the exact pass height, with an absolute tolerance of 0.01. A valid click at $(0.08,0)$ reads 0.98724. Never use the height of that approximate click as the student’s second answer. Mark the exact pass in the explanation. Treat a blank or cleared response (`{"point":null}`) as missing before scoring. The origin is a valid selection.
- **Boundary checks.** In the [inspected numeric checker](https://github.com/Erasmus-CTM/ctm-checkers/blob/4cff6aa604fb04de838e7c479d38f14ad9e21c57/src/ctm_checkers/math_exercise/checks.py#L27), binary floating-point subtraction rejected 0.99 and 1.01 for target 1 with tolerance 0.01. Use a decimal-aware comparison from the typed value for the pilot. Include both endpoints of [0.99, 1.01] and [0.63, 0.65] and reject values just outside. Add `tests: |` fixtures for correct, boundary, just-outside, malformed and wrong-basin answers. Test missing and stale responses in the browser.
- **New code is in scope for a future build.** Give each experiment a deterministic model, independent mathematical checks and a small response containing only the intended student choices. If a lab must capture settings or a prediction, add a versioned answer adapter and tests for reset, restore and changed answers. Send the authored case identifier separately and derive the key independently from that case. The current explorer point answer does not include slider positions or camera movement. Treat browser-side checks as formative. Never infer a prediction from the final animation state.
- **Teaching safeguards.** Provide authored hints and a worked explanation on request. Offer reduced motion, keyboard and numeric alternatives, text summaries and units. Verify that a student can finish without distinguishing colours, playing an animation or using an AI service. Keep assessment answers out of share links.

### What the pilot must prove

- **Local rendering.** The [Quarto integration notes](https://github.com/aacchhee/jsxgraph-quarto/blob/c4f2ac031bc57940335d48905b5373fd3690d65d/docs/surface.md#answer-collection-and-the-ctm-boundary) record that CTM Assessment `8a779d4` with ctm-libs `972cae3` rejects all local-asset JSXGraph blocks before the filter runs. The sample describes a contract. It cannot render unchanged in that combination. In an isolated CTM feature build, test allowing self-contained linked scenes that need no MathJax while retaining the safeguard for ordinary boards whose math assets cannot load. Verify a cold local load with external requests blocked.
- **Fresh answers.** The linked loader emits `jsxgraph-selection`. On a change, clear a displayed grade and reject a pending result for an earlier selection. Match frame, task, case, revision and request. Test a deliberately slow checker followed by a drag, coordinate edit, clear, reset and case switch. Use unique assessment IDs and exercise labels. Keep assessed cases fixed so the formula and answer key cannot drift when sliders move.
- **Prediction and feedback.** The existing explorer displays and announces `f(P)`. During prediction and scored questions, hide the height and solution overlays in readouts, tooltips, live regions and fallback text. Give a neutral accessible summary including the selected coordinates. Reveal the worked answer during review. Keep free exploration separate from fixed questions. The inspected math-exercise build excludes graphical answers from storage. A retained prediction or handoff across pages needs explicit support. Begin with a typed prediction and a single-page comparison. Use checker fixtures and render-time tests for the mathematics. Test keyboard and pointer paths, feedback and revision handling in the browser.
- **Classroom success.** For Flood the Pass, record separately whether the student can locate the pass, compute the changed threshold and explain why a horizontal tangent is insufficient. Score the lower bound and the connecting path separately. Keep the first unaided transfer answer separate from hints and revised practice. A paper rubric suffices. Before attributing gains to 3D, compare matched problems using a contour map or table alone and alternate which version students see first.

## Trying future CTM features on the demo

The [demo builder](../scripts/build-jsx-3d.py) currently pins two commits, JSXGraph and its Quarto extension. Keep the [course-wide extension pins](../quarto-extensions.yml) independent. The CTM checkout used for the feasibility review is separate from the course pin. The [question page](../_jsx-3d/question.qmd) demonstrates the message bridge with a local parent. A full CTM lesson will need a separate integration check.

1. Resolve each candidate branch to a full commit ID. Pin the CTM Assessment checkout separately. Use its [installer and `--review-refs`](https://github.com/Erasmus-CTM/ctm-assessment/blob/8a779d4757f151a00ca3f44a25a2eb74b879de69/docs/installation.md) for selected components such as `math-exercise` or `py-exercise`. The installer’s `jsxgraph` component refers to **jsxgraph-quarto**. Keep the JSXGraph core and surface commit in the existing demo pins.
2. In a clean staging directory install one compatible Quarto extension. The generated `resources/linked/` files are excluded from Git. Stage the verified runtime with `scripts/sync-surface.py` and `--check` from the corresponding Quarto checkout and verify the installed copies after packaging. Avoid loading the filter twice.
3. Extend the demo builder and manifest to record the CTM checkout, resolved component commits and served runtime hashes. Render a real exercise, check it in a browser and repeat with the previous pins as a rollback test. Keep the pilot separate from the public site until these checks pass. A moving branch name alone is insufficient to reproduce a lesson.

## Proposed sequence for a packaged CTM course

1. Pilot **Flood the Pass** end to end. Use a fresh CTM Assessment page with a prediction, linked point, height check, wrong-basin hint and changed-terrain question. Test the real Quarto filter combination, including the required linked-scene extension version.
2. Develop **Split the Valley** and **Bifurcation Lab** together. Compare students’ explanations of the disappearing equilibrium before and after viewing the branches.
3. Build **Spring Lab**, then **Twin Pendulums**. Establish numerical reference cases, bounded work on each animation frame and reproducible playback before adding classroom scenarios.
4. Package the other four labs after the pilot. Use the same tests for geometry, mathematical correctness, assessment messages and accessibility. Keep hardware observations separate from software-renderer measurements.

Authoring references include [CTM Assessment](https://github.com/Erasmus-CTM/ctm-assessment/blob/main/docs/authoring.md), [math-exercise checks](https://github.com/Erasmus-CTM/math-exercise/blob/main/docs/reference.md) and [JSXGraph responses](https://github.com/Erasmus-CTM/math-exercise/blob/main/docs/jsxgraph-integration.md).
