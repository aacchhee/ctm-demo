# Physics and mathematics in the same experiment

**Draft for discussion · Nine CTM labs · No implementation scheduled**

A student predicts what a physical system will do, tests it in a 3D scene, and uses mathematics to explain the result. A final question changes one condition. Success means the student can use the model on the new case.

The first five labs below make up the proposed collection. The other four are candidates for a second round. These are original lesson designs inspired in part by the [CalcPlot3D project’s GeoGebra catalogue](https://sites.monroecc.edu/multivariablecalculus/geogebra-visualizations/) and [differential equations materials](https://sites.monroecc.edu/multivariablecalculus/visualizing-differential-equations/). They use CTM, Quarto and JSXGraph without a GeoGebra runtime.

## How a lesson works

1. **Predict.** Show a still scene, units and assumptions. Ask for a number, expression or marked point before revealing the answer overlay. Keep the initial prediction available for reflection.
2. **Experiment.** Let the student change one variable at a time. Link the physical scene and a mathematical view through one model. Offer play, pause, step, reset, keyboard controls and a readable table of values.
3. **Explain.** Ask for a calculation and a short physical explanation. Give a hint about the misconception that produced the answer. Allow a revised attempt.
4. **Transfer.** Change one parameter or initial condition. Ask for a new prediction with the reveal hidden. Check that answer independently of the practice scene.

Use the prediction for discussion. Score the mathematical check and the transfer task separately. A student who can give the right coordinates or expression by keyboard gets the same credit as one who uses the scene. A short explanation can use a teacher rubric. No AI service is needed for a correct grade.

## Five flagship labs

### 1. Twin Pendulums

**Question.** Two double pendulums start 0.1° apart. Will they still move together after ten swings?

**Experiment.** Release two identical planar double pendulums from rest. Change only the lower rod’s initial angle. Compare small and large initial displacements. Scrub the replay. The third axis of each tip trail is time, measured in seconds. A horizontal time slice selects both pendulum poses and the corresponding point on the separation graph. Show the planar mechanism alongside it.

**Model.** Use point masses, massless rigid rods, uniform gravity and no friction. Measure both angles from downward vertical. With rod lengths $l_1,l_2$, the tip is $(l_1\sin\theta_1+l_2\sin\theta_2,-l_1\cos\theta_1-l_2\cos\theta_2)$. Plot the Euclidean distance between tips. A large separation in one run is evidence to investigate, not proof of chaos.

**Assessment.** For $l_2=1$ m and a lower-angle difference $\delta$ in radians, ask for the initial separation $2|\sin(\delta/2)|$ metres. At 0.1° it is about 1.745 mm. If a student uses degrees directly, ask what unit the sine function expects. For transfer, double $l_2$ and predict the initial separation again. An optional `py-exercise` asks for a function computing distance from two recorded tip positions.

**New work.** Implement the coupled equations, deterministic replay and a bounded trail. Verify energy drift and short-time agreement after halving the integration step. Test small oscillations before selecting a sensitive large-angle example. Never grade the exact time at which chaotic trajectories separate.

### 2. Split the Valley

**Question.** Can tilting a surface make a bead jump to the other valley? Will it jump back at the same tilt?

**Experiment.** Place a bead in the left well. Slowly tilt the energy surface, hold it still, then reverse the tilt. Compare a fixed cross-section with the 3D trajectory. Mark where the original resting place disappears.

**Model.** Use dimensionless coordinates and an overdamped bead. The vertical axis shows potential energy

$$
V(x,y)=\tfrac14 x^4-\tfrac12 a x^2-hx+\tfrac12 y^2.
$$

The motion follows $\dot x=ax-x^3+h$ and $\dot y=-y$. Hold $a,h$ fixed during each relaxation. Then $\dot V=-\lVert\nabla V\rVert^2$. Moving a slider can add energy. Distinguish the equilibrium threshold from a delayed jump during a fast sweep.

**Assessment.** At $a=1,h=0$, ask for both stable rest positions and a point separating the two basins. The minima are $(\pm1,0)$ and the basin boundary is $x=0$. A bead started exactly at the origin can stay there. Ask what a small sideways nudge does. For transfer, change $a$ to 4 and predict the two minima. Pass the student’s observed jump to the next lesson as a question.

### 3. Bifurcation Lab

**Question.** What happened to the resting place when the bead jumped?

**Experiment.** Use the same bead, parameters and initial conditions. Link three views of the same state. Show the energy surface, arrows on the phase line and the equilibrium branches. Let students switch between varying $a$ at zero tilt and varying $h$ at fixed $a$. Use solid and dashed lines plus labels for stable and unstable branches.

**Model.** For $f(x)=ax-x^3+h$, an equilibrium satisfies $f=0$. The sign of $f'=a-3x^2$ gives linear stability away from a multiple root. At $h=0$ the two outer branches $\pm\sqrt a$ appear for $a>0$. At $a=0$ use the flow $-x^3$ to establish stability. At a fold solve $f=f'=0$ and check the flow on both sides.

**Assessment.** Starting in the left well with $a=3$, ask where the stable and unstable branches meet as $h$ increases. They meet at $x=-1,h=2$. At that tilt the other equilibrium is $x=2$. Ask students to distinguish the disappearing branch from the destination. For transfer, reverse the sweep and find the opposite fold. A second exercise compares the saddle-node equation $\dot y=y^2+2y+q$ at $q=1$.

**Shared new work for 2 and 3.** One potential, one force law and one equilibrium calculation drive both labs. Resolve double roots analytically, including the symmetric critical point. A sampled sign change alone misses a tangent root. Test rest, nudge, slow reversal and parameter reset.

### 4. Spring Lab

**Question.** Does the frequency of maximum displacement always equal the spring’s natural frequency?

**Experiment.** Pull and release the mass. Add damping, then switch on a periodic driver. Link the moving mass, the displacement trace and a 3D surface whose axes are driving frequency, damping and steady-state amplitude. A marker follows the settings. Show transient motion separately from the steady response.

**Model.** Use $m\ddot x+b\dot x+kx=F_0\cos(\omega t)$, with positive mass and stiffness. For $b>0$ the steady displacement amplitude is

$$
A(\omega,b)=\frac{F_0}{\sqrt{(k-m\omega^2)^2+b^2\omega^2}}.
$$

The positive-frequency peak is at $\sqrt{k/m-b^2/(2m^2)}$ when $b^2<2mk$. Otherwise the maximum is at zero frequency. This boundary differs from critical damping of the free system, $b^2=4mk$. At zero damping and exact resonance the amplitude grows with time. Mark this singular case explicitly and exclude it from the finite surface.

**Assessment.** With $m=1$ kg, $k=4$ N/m and $b=2$ N·s/m, ask for the natural and peak angular frequencies. They are $2$ and $\sqrt2$ rad/s. If both answers are 2, ask which term dissipates energy. For transfer, set $b=3$ N·s/m and ask why there is no positive-frequency peak even though the free motion is underdamped.

**New work.** Synchronise the time solution with the analytic response surface. Compare the steady response after transients with the formula. Test the zero-force, critical damping and resonant limits.

### 5. Flood the Pass

**Question.** Two pools rise at the same rate. Where will their shorelines first touch?

**Experiment.** Start with the existing horizontal-tangent terrain $H(x,y)=(x^2-1)^2+y^2$. Give both basins the same prescribed water level $w$. Let the student mark the pass before raising a horizontal plane. Link the plane’s intersection with the terrain to the contour map. Step through $w=0.9,1,1.1$. This is a level-set model. It assumes a common imposed water height and does not simulate flow.

**Mathematical check.** The minima $(\pm1,0)$ have height zero. The saddle $(0,0)$ has height 1. Along $x=0$, $H=1+y^2\ge1$, and the path $y=0$ between the minima attains maximum height 1. Thus the closed flooded regions first touch at $w=1$. Explain why solving $\nabla H=0$ alone produces too many candidates.

**Assessment.** Use a graphical point check, then a separate numeric height check. A student selecting a minimum gets the hint “You found the bottom of a lake. What is the lowest point on the ridge between the lakes?” For transfer, use $H(x,y)=(x^2-1)^2+2y^2+0.5$ and ask for the new threshold, 1.5. Change the displayed equation with the task.

**New work.** Reuse the explorer’s existing terrain and point response. Add a controllable horizontal plane and corresponding contour. At the saddle, draw and check the analytical contact even if the sampled contour splits differently at a mesh vertex.

## Four further applications

| Lab | Physical experiment and mathematical view | Check and transfer |
|---|---|---|
| Wave Detective | Move two coherent sources in an ideal equal-amplitude ripple tank. Compare an animated surface with a buoy’s height over a cycle. | For in-phase sources check path difference $(n+1/2)\lambda$ for cancellation. Reverse one source’s phase and predict the new nodal lines. A single zero crossing earns no credit for a permanent node. |
| Mystery Scan | Reconstruct a hidden solid from a small number of planar slices. Estimate its mass from cross-sectional area and uniform density. | For a sphere check $A(z)=\pi(R^2-z^2)$ within the sphere, then use $M=\rho\int A(z)\,dz$. Change radius and ask for the mass ratio. |
| Knot Lab | Two geared rotations guide a thread around a torus. Link the two phase angles to the 3D winding. | For positive integer windings $p,q$, distinguish one traced loop from the full torus link with $\gcd(p,q)$ components. Compare $(2,3)$ and $(2,4)$. The app must draw the missing phase-offset components explicitly. |
| One-Sided Railway | Attach an orientation marker to a cart following the centre line of a Möbius ribbon. Follow a continuously transported local surface normal. | Predict reversal after one lap and recovery after two. Change to an untwisted ribbon and ask which identification of the edges changed. |

## CTM assessment design

- **Current tools.** Use `math-exercise` for equivalent expressions, numeric answers with displayed units and tolerances, and trusted custom Python checks. Use a separate response per scored question. A short `py-exercise` can test a particular calculation against unseen inputs. Keep integration, dragging and drawing in the browser without a Python call per frame.
- **Existing bridge.** The [Quarto horizontal example](https://github.com/aacchhee/jsxgraph-quarto/blob/c4f2ac031bc57940335d48905b5373fd3690d65d/examples/ctm-horizontal.qmd) pairs an `assessment_id` with `response: jsxgraph:horizontal` and a custom checker. It accepts any horizontal tangent point. Flood the Pass needs a different checker accepting only the pass. The [demo question](../_jsx-3d/question.qmd) uses a local example parent. Verify the complete CTM Assessment render separately.
- **Pilot grading contract.** The point response is `{"point":[x,y]}`. Validate two finite numeric coordinates in the authored domain. Accept Euclidean distance at most 0.08 from the saddle on this map, matching the existing interaction scale. Offer equivalent coordinate entry. For height, accept an absolute error at most 0.01 in the stated height units. A blank or cleared answer asks for an attempt. Try correct, boundary, just-outside, missing, malformed, stale and wrong-basin responses.
- **New code is in scope for a future build.** Give each experiment a deterministic model, independent mathematical checks and a small response containing only the intended student choices. If a lab must capture settings or a prediction, add a versioned answer adapter and tests for reset, restore and changed answers. The current explorer point answer does not include slider positions or camera movement. Never infer a prediction from the final animation state.
- **Teaching safeguards.** Give a first hint, a second hint then an optional worked explanation. Offer reduced motion, keyboard and numeric alternatives, text summaries and units. Verify that a student can finish without distinguishing colours, playing an animation or using an AI service. Keep assessment answers out of share links.

## Proposed sequence after the current work

1. Pilot **Flood the Pass** end to end. Use a fresh CTM Assessment page with a prediction, linked point, height check, wrong-basin hint and changed-terrain question. Test the real Quarto filter combination, including the required linked-scene extension version.
2. Develop **Split the Valley** and **Bifurcation Lab** together. Compare students’ explanations of the disappearing equilibrium before and after viewing the branches.
3. Build **Spring Lab**, then **Twin Pendulums**. Establish numerical reference cases, bounded work on each animation frame and reproducible playback before adding classroom scenarios.
4. Choose the next lab after the pilot. Use the same tests for geometry, mathematical correctness, assessment messages and accessibility. Keep hardware observations separate from software-renderer measurements.

Authoring references include [CTM Assessment](https://github.com/Erasmus-CTM/ctm-assessment/blob/main/docs/authoring.md), [math-exercise checks](https://github.com/Erasmus-CTM/math-exercise/blob/main/docs/reference.md) and [JSXGraph responses](https://github.com/Erasmus-CTM/math-exercise/blob/main/docs/jsxgraph-integration.md).
