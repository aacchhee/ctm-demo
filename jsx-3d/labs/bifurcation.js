import { controls, clock, change, experiment, guide, frame, equilibria, force,
  ink, teal, violet, fmt, line, label, symbol, curve, samples } from './bead.js'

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
  const at = horizontal(shape ? d.a : d.h)
  const parameter = shape ? 'a' : 'h'
  const ticks = shape ? [-1, 0, 1, 2, 3, 4] : [-2, -1, 0, 1, 2]
  let html = `<svg viewBox="0 0 360 263" role="img" aria-label="Equilibrium x versus ${parameter} and phase line at the selected value" font-family="system-ui, sans-serif" font-size="12">
    ${label(12, 16, 'Equilibrium x', 'start')}${label(phase, 16, 'Flow')}`
  for (const k of [-2, -1, 0, 1, 2]) html += line(28, Y(k), 268, Y(k)) + label(20, Y(k) + 4, fmt(k), 'end')
  for (const k of ticks) html += line(horizontal(k), 30, horizontal(k), 212) + label(horizontal(k), 227, fmt(k))
  html += label(283, 227, parameter)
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
  if (d.a === 0 && d.h === 0) return ' At the triple root the slope vanishes. Flow points toward 0 from both sides.'
  if (d.roots.some(root => root.kind === 'fold')) {
    const direction = d.h > 0 ? 'right' : 'left'
    const approach = d.h > 0 ? 'left' : 'right'
    return ' Flow points ' + direction + ' on both sides of the fold. From the ' + approach +
      ' the bead approaches it asymptotically. At the fold it stays put.'
  }
  if (Math.abs(velocity) < 1e-8) return ' Horizontal motion is negligible at this position.'
  return ' The bead is moving ' + (velocity > 0 ? 'right' : 'left') + ' along x.'
}

export default {
  id: 'bifurcation',
  title: 'Bifurcation Lab',
  question: 'What happened to the resting place when the bead jumped?',
  intro: 'Play the release from (−1.1, 0) at h = 2. Compare the arrows at 2 and 2.1, then try Sweep and reverse or vary a at zero tilt.',
  model: 'In dimensionless units the bead B follows dx/dt = f(x) = ax − x³ + h and dy/dt = −y. Its energy is V = x⁴/4 − ax²/2 − hx + y²/2. At f = 0 a negative slope a − 3x² attracts and a positive slope repels. If the slope vanishes, inspect the arrows.',
  prediction: {
        result: 'At h = 2 the force is (2 − x)(x + 1)². The bead approaches −1 from the left and takes infinitely long to reach it. Change h to 2.1 to see it escape.',
    prompt: 'With a = 3, release the bead just left of x = −1 at h = 2. What happens as you hold the tilt fixed?',
    options: ['It crosses −1 in finite time', 'It approaches −1 from the left', 'It travels farther left']
  },
  controls: controls('hold').map(c => {
    if (c.key === 'h') return {...c, value: 2}
    if (c.key === 'release') return {...c, value: 'approaching'}
    return c
  }), clock,
  create() {
    return {
      change,
      frame(s) {
        const d = experiment(s)
        const result = frame(d, branches(s, d), guide(s, d))
        if (s.predicted !== false) result.caption += flow(d)
        return result
      }
    }
  },
  practice: [
    {
      prompt: 'With a = 3, increase h from zero. At which x do the left stable branch and the unstable branch meet?',
      answer: -1,
      hint: 'A repeated root has f′ = 3 − 3x² = 0. Which solution lies on the left?',
      explanation: 'The zero slopes occur at x = ±1. The left minimum meets the barrier at x = −1.'
    },
    {
      prompt: 'For a = 3, find the tilt h where x = −1 is an equilibrium.',
      answer: 2,
      hint: 'Set f(−1) to zero and keep the sign of the cubic term.',
      explanation: 'At x = −1 the force is −3 + 1 + h, so the left fold occurs at h = 2.'
    },
    {
      prompt: 'At a = 3 and h = 2, f(x) = (2 − x)(x + 1)². What is the other equilibrium x besides −1?',
      answer: 2, hint: 'Set the remaining linear factor to zero.',
      explanation: 'At x = 2 the force changes from positive to negative as x increases, so this resting place attracts from both sides.'
    },
    {
      prompt: 'For a = 3, why can a bead released at x = −1 stay there at h = 2 but eventually escape at h = 2.1?',
      options: ['The force at −1 is zero at 2 and positive at 2.1.', 'The force at −1 changes from negative to zero.', 'At 2.1 the energy is independent of position.'],
      answer: 0, hint: 'Substitute x = −1 into 3x − x³ + h for each tilt.',
      explanation: 'At 2 the flow points right on both sides of −1 but vanishes at −1. At 2.1 the fold is gone. Slow passage through this region can delay the observed jump.'
    }
  ],
  transfer: [
    {
      prompt: 'Start on the right branch with a = 3. As h decreases, at which x does that branch meet the unstable one?',
      answer: 1, hint: 'Use the positive solution of 3 − 3x² = 0.',
      explanation: 'Reflection of x and h together exchanges the two folds, placing the right fold at x = 1.'
    },
    {
      prompt: 'Find the signed tilt h at that right fold for a = 3.',
      answer: -2, hint: 'Solve 3x − x³ + h = 0 at the positive turning point.',
      explanation: 'The equilibrium condition gives h = 1³ − 3 = −2.'
    },
    {
      prompt: 'A different system has dy/dt = y² + 2y + q. With q = 1, how does it compare with the bead at a = 3, h = 2?',
      options: ['Both have a second attracting equilibrium to the right.', 'Both attract from the left at −1, but only the bead has another equilibrium.', 'The new system attracts from both sides at −1.'],
      answer: 1, hint: 'Write y² + 2y + 1 as a square and look for all its zeros.',
      explanation: 'The square (y + 1)² is positive on both sides of −1. The bead also has a factor 2 − x, giving another rest position at 2.'
    }
  ]
}
