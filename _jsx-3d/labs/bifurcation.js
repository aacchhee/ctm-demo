import { controls, clock, change, experiment, guide, frame, equilibria, force,
  ink, teal, violet, fmt, line, label, symbol, curve, samples } from './bead.js'
import { coordinatePair, numeric } from './answers.js'

// Use the same vertical x scale for the equilibrium diagram and phase line.
const Y = x => 121 - 38 * x
const phase = 317

function arrows({ roots, a, h }) {
  const endpoints = [-2.4, ...roots.map(root => root.x), 2.4]
  let html = ''
  for (let i = 1; i < endpoints.length; i++) {
    const left = endpoints[i - 1], right = endpoints[i]
    const dir = Math.sign(force((left + right) / 2, a, h))
    const count = Math.max(1, Math.floor((right - left) / 0.7))
    for (let j = 0; j < count; j++) {
      const middle = Y(left + (right - left) * (j + 0.5) / count)
      const len = Math.max(2, Math.min(6, (Y(left) - Y(right) - 8) / 2))
      html += `<path d="M${phase - 4},${middle + dir * len} l4,${-dir * len * 2} 4,${dir * len * 2}" fill="none" stroke="${ink}" stroke-width="2"/>`
    }
  }
  return html
}

function branches(s, d) {
  const shape = s.mode === 'shape'
  const horizontal = shape ? a => 28 + 48 * (a + 1) : h => 148 + 50 * h
  const selected = shape ? d.a : d.h
  const at = horizontal(selected)
  const parameter = shape ? 'a' : 'h'
  const ticks = shape ? [-1, 0, 1, 2, 3, 4] : [-2, -1, 0, 1, 2]
  const slice = parameter + ' = ' + fmt(selected)
  let html = `<svg viewBox="0 0 360 263" role="img" aria-label="Equilibrium position x vertically against ${parameter} horizontally. Flow at ${slice}. Up means increasing x." font-family="system-ui, sans-serif" font-size="12">
    ${label(12, 16, 'Equilibrium x', 'start')}${label(phase, 16, 'Flow')}
    ${line(135, 4, 135, 18, violet)}${label(144, 16, 'Slice at ' + slice, 'start', violet)}`
  for (const k of [-2, -1, 0, 1, 2]) html += line(28, Y(k), 268, Y(k)) + label(20, Y(k) + 4, fmt(k), 'end')
  for (const k of ticks) html += line(horizontal(k), 30, horizontal(k), 212) + label(horizontal(k), 227, fmt(k))
  html += label(279, 227, parameter) + label(324, 227, '↑ larger x')
  html += line(at, 30, at, 212, violet) + line(phase, 30, phase, 212, ink)
  if (shape) {
    html += curve([[horizontal(-1), Y(0)], [horizontal(0), Y(0)]], teal)
    html += curve([[horizontal(0), Y(0)], [horizontal(4), Y(0)]], ink, true)
    html += curve(samples(-2, 2, x => [horizontal(x * x), Y(x)]), teal)
    html += symbol(horizontal(0), Y(0), 'stable')
  } else {
    // Parameterise by x so both folds lie exactly on the ends of the curves.
    const edge = equilibria(d.a, 2.4)[0].x
    const point = x => [horizontal(x ** 3 - d.a * x), Y(x)]
    html += curve(samples(-edge, -1, point), teal)
    html += curve(samples(-1, 1, point), ink, true)
    html += curve(samples(1, edge, point), teal)
    for (const x of [-1, 1]) html += symbol(...point(x), 'fold')
    html += '<g stroke="white" stroke-width="3" paint-order="stroke">' +
      label(148, 36, 'Right well', 'middle', teal) + label(148, 213, 'Left well', 'middle', teal) + '</g>'
  }
  if (s.predicted !== false) html += arrows(d)
  for (const { x, kind } of d.roots) {
    html += line(at, Y(x), phase, Y(x), ink, '2 3')
    html += symbol(at, Y(x), kind) + symbol(phase, Y(x), kind)
  }
  html += symbol(at, Y(d.x), 'bead') + line(phase, Y(d.x), phase + 16, Y(d.x), ink)
  html += symbol(phase + 22, Y(d.x), 'bead')
  html += curve([[8, 246], [29, 246]], teal) + label(34, 250, 'Stable', 'start')
  html += curve([[88, 246], [110, 246]], ink, true) + label(116, 250, 'Unstable', 'start')
  if (!shape) html += symbol(193, 246, 'fold') + label(205, 250, 'Fold', 'start')
  html += symbol(273, 246, 'bead') + label(285, 250, 'Bead', 'start')
  return html + '</svg>'
}

function flow(d) {
  const velocity = force(d.x, d.a, d.h)
  if (d.a === 0 && d.h === 0) return ' At the triple root the slope vanishes. Compare the arrows above and below zero.'
  if (d.roots.some(root => root.kind === 'fold')) {
    return ' Just above and below the diamond the arrows point ' +
      (d.h > 0 ? 'up, toward increasing x.' : 'down, toward decreasing x.')
  }
  if (Math.abs(velocity) < 1e-8) return ' Horizontal motion is negligible at this position.'
  return ' The bead’s x is ' + (velocity > 0 ? 'increasing, so the ring moves up.' : 'decreasing, so the ring moves down.')
}

export default {
  id: 'bifurcation',
  title: 'Bifurcation Lab',
  question: 'When does a resting place disappear, and when does the bead move away?',
  lesson: {
    start: {
      purpose: 'Where does a bead settle when you let it slide downhill?',
      action: 'Drag Time slowly from 0 to 1. Match bead B on the slope to the red ring moving down the purple line on the graph.',
      preset: { mode: 'hold', h: 0, release: 'approaching', t: 0 },
      metric: 'Bead (x, y)',
      stops: [
        { t: 0, label: 'Time 0', notice: 'The ring starts above the lowest filled dot on the purple line.' },
        { t: 0.2, label: 'Time 0.2', notice: 'As B slides left, the ring moves down towards that dot.' },
        { t: 1, label: 'Time 1', notice: 'The ring surrounds the dot as B slows near the bottom of the hollow.' }
      ],
      example: [
        'At zero tilt, read the first number in Bead (x, y) at Time 0. The starting position is x = −1.1.',
        'Use the velocity rule with a = 3 and h = 0. The starting velocity is 3 × (−1.1) − (−1.1)³ = −1.969.',
        'The minus sign means x decreases. That explains why the ring moves down on a graph where larger x is higher.'
      ]
    },
    given: 'At shape a = 3 and tilt h = 0, bead B starts at (−1.1, 0). All quantities are dimensionless and its velocity is dx/dt = f(x) = ax − x³ + h, with y fixed at zero for this release.',
    find: 'As h rises, locate the fold where the negative-x well meets the barrier, then compare motion at and just beyond that tilt.',
    read: 'In Tilt by hand, read h horizontally and x vertically. The left well on the 3D surface has negative x, below zero on the graph. Solid stable branches attract, the dashed unstable branch repels and diamonds mark folds. The red ring tracks B. Tilt h moves the purple line. In Flow, up means increasing x.',
    steps: [
      {
        title: 'Follow the lower branch',
        action: 'In Tilt by hand, keep Time at 0 and Initial release at (−1.1, 0). Move Tilt h from 0 to 1.9. Count where the purple line crosses the curves. Watch the two lower crossings draw closer.',
        record: 'Number of distinct resting positions at h = 1.9',
        preset: { mode: 'hold', h: 0, release: 'approaching', t: 0 }
      },
      {
        title: 'Hold at the diamond',
        action: 'At Time 0, raise Tilt h from 1.9 by 0.1. Read the diamond across for h and up for x. Compare Bead (x, y) and Velocity dx/dt now and at Time 10.',
        record: 'Diamond (h, x), then x and dx/dt at t = 0 and 10',
        preset: { mode: 'hold', h: 1.9, release: 'approaching', t: 0 }
      },
      {
        title: 'Go past the fold',
        action: 'Set Time back to 0 before raising Tilt h to 2.1 so B starts again at (−1.1, 0). Count the crossings. Compare the ring at Time 1 and 10.',
        record: 'Number of resting positions and signs of x at t = 1 and 10',
        preset: { mode: 'hold', h: 2.1, release: 'approaching', t: 0 }
      }
    ],
    bridge: 'At a fold the velocity has a repeated zero. Solve f(x) = 0 and f′(x) = a − 3x² = 0 together. Check the signs of f on each side. Slowing in a short run is only evidence. Under this smooth law, a moving solution cannot reach a resting one in finite time because only one trajectory passes through each point at a given time.'
  },
  model: 'Bead B moves downhill on the energy surface V = x⁴/4 − ax²/2 − hx + y²/2. Its velocities are dx/dt = f(x) = ax − x³ + h and dy/dt = −y. Rest requires y = 0 and f(x) = 0. At a root, negative slope attracts and positive slope repels. For zero slope, inspect the signs of f on both sides.',
  prediction: {
    result: 'At the merger, a bead just to the left approaches the meeting point. Its velocity is positive but tends to zero. Check the change in speed during the hold, then raise the tilt slightly and compare.',
    prompt: 'Imagine holding h exactly where the left well and barrier meet. What happens to a bead released just left of that meeting point?',
    options: ['It crosses in finite time', 'It approaches without crossing', 'It travels farther left']
  },
  controls: controls('hold').map(c => c.key === 'release' ? { ...c, value: 'approaching' } : c), clock,
  create() {
    return {
      change,
      frame(s) {
        const d = experiment(s)
        const result = frame(d, branches(s, d), guide(s, d))
        if (s.mode === 'shape') result.note = 'The horizontal axis now shows Shape a. ' + result.note
        if (s.predicted !== false) result.caption += flow(d)
        return result
      }
    }
  },
  practice: [
    {
      kind: 'Read',
      prompt: 'At a = 3, increase h from zero. Where does the negative-x well meet the barrier? Enter the fold as (h, x), tilt first.',
      method: 'Choose Tilt by hand at a = 3. Follow the lower solid branch to the dashed one. Align Tilt h with their diamond and read x vertically. Check that 3x − x³ + h and 3 − 3x² both vanish.',
      preset: { mode: 'hold', h: 0, release: 'approaching', t: 0 },
      placeholder: '(h, x)', valid: coordinatePair, exampleAnswer: '(2, −1)',
      check(raw) {
        const pair = coordinatePair(raw)
        return !!pair && numeric(pair[0], 2) && numeric(pair[1], -1)
      },
      hint: 'Use the diamond below x = 0. In the slope equation 3 − 3x² = 0, take the negative solution.',
      explanation: 'The slope vanishes at x = ±1. For the negative root, f(−1) = −3 + 1 + h = 0 gives h = 2. The lower diamond is (2, −1). Reversing both signs gives the other fold at (−2, 1).'
    },
    {
      kind: 'Explain',
      prompt: 'At a = h = 0, the velocity has zero slope at x = 0. How does attraction there compare with the fold at a = 3, h = 2, x = −1?',
      method: 'In Change a at h = 0, set Shape a to 0. Check the Flow arrows around zero by testing x = ±0.1 in f(x) = −x³. At the fold, test −1.1 and −0.9 in f(x) = (2 − x)(x + 1)².',
      preset: { mode: 'shape', a: 0, start: -0.1, height: 0, t: 0 },
      options: [
        'Both roots attract only from smaller x because both have zero slope.',
        'Zero attracts from both sides. The fold attracts only from smaller x.',
        'At zero, neither side attracts. At the fold, both sides attract.'
      ],
      answer: 1,
      hint: 'At a root that attracts from both sides, f is positive just below the root and negative just above it.',
      explanation: 'At x = −0.1 and 0.1, −x³ gives 0.001 and −0.001, both pointing inward. Near −1 the squared factor makes f positive on each side. A bead below −1 approaches it while a bead above −1 moves away.'
    },
    {
      kind: 'Explain',
      prompt: 'At a = 3 and h = 2, which other equilibrium remains besides x = −1, and how does its velocity change sign as x increases?',
      method: 'Choose Tilt by hand at a = 3 and set Tilt h to 2. Match the upper intersection to the Flow arrows. In f(x) = (2 − x)(x + 1)², test each side of the other zero.',
      preset: { mode: 'hold', h: 2, release: 'approaching', t: 0 },
      options: [
        'At x = −2, f goes from positive to negative.',
        'At x = 2, f goes from negative to positive.',
        'At x = 2, f goes from positive to negative.'
      ],
      answer: 2,
      hint: 'The squared factor stays positive near the other root. Which sign does 2 − x have below and above that root?',
      explanation: 'The linear factor vanishes at 2. Below 2 the nearby arrows point up, and above 2 they point down. Both directions lead to x = 2, so this equilibrium attracts.'
    },
    {
      kind: 'Explain',
      prompt: 'Release exactly at (−1, 0) with a = 3. How do the initial velocities at h = 2 and 2.1 explain the delay before a jump?',
      method: 'In Tilt by hand at a = 3, select Initial release (−1, 0). Read Velocity dx/dt at Time 0 for Tilt h = 2, then 2.1. At 2.1 compare the ring at Time 1 and 10.',
      preset: { mode: 'hold', h: 2, release: 'exact', t: 0 },
      options: [
        'Zero then slightly positive. The bead starts slowly after the well disappears.',
        'Positive at both tilts. The bead must cross the fold even at the first tilt.',
        'Zero at both tilts. The bead waits for a push before moving.'
      ],
      answer: 0, hint: 'At x = −1, f(−1) = −3 + 1 + h. Compare the velocity with the later position.',
      explanation: 'The velocities are 0 and 0.1. At h = 2 the exact release stays put. At h = 2.1 the well is gone immediately, yet x is still negative after one time unit and about 2.011 after ten.'
    }
  ],
  transfer: [
    {
      kind: 'Calculate',
      prompt: 'Suppose a = 27. Start in the positive-x well and decrease h from zero. At which x does this well meet the barrier?',
      method: 'Work on paper because Tilt by hand fixes a at 3. Use f′(x) = a − 3x² = 0 and choose the root on the branch you are following.',
      answer: 3, hint: 'Divide a by 3 to get x² before taking a square root.',
      explanation: 'The condition 27 − 3x² = 0 gives x² = 9. The positive-x well meets the barrier at x = 3.'
    },
    {
      kind: 'Calculate',
      prompt: 'At a = 27, what signed tilt h removes the positive-x well as h decreases from zero?',
      method: 'On paper, take the positive root of 27 − 3x² = 0 and substitute it into the equilibrium equation 27x − x³ + h = 0.',
      answer: -54, hint: 'Rearrange to h = x³ − 27x. The sign tells you the direction of tilt.',
      explanation: 'At x = 3 the equilibrium equation gives h = 3³ − 27 × 3 = −54. Just below this tilt the velocity at x = 3 is negative, pushing the bead toward smaller x.'
    },
    {
      kind: 'Explain',
      prompt: 'A different system has state z and velocity dz/dt = z² + 2z + q. At q = 1, how does it compare with the bead’s x motion at a = 3, h = 2?',
      method: 'On paper, factor the quadratic. Compare all its zeros and the signs on each side with those of the bead velocity (2 − x)(x + 1)².',
      options: ['Both have a second attracting equilibrium to the right.', 'Both attract from the left at −1, but only the bead has another equilibrium.', 'The new system attracts from both sides at −1.'],
      answer: 1, hint: 'Write z² + 2z + 1 as a square. What changes when you multiply by a linear factor?',
      explanation: 'The square (z + 1)² is positive on both sides of −1. Both systems approach −1 from smaller values and move away on the other side. Only the bead has the extra zero at 2.'
    }
  ]
}
