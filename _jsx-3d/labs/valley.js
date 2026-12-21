import { controls, clock, change, experiment, guide, frame, sweep,
  ink, teal, red, violet, fmt, label, line, symbol, curve, samples } from './bead.js'
import { coordinatePair, numeric } from './answers.js'

function section(s, d) {
  const { radius, range: [low, high], roots, potential, x, y, history } = d
  const X = u => 192 + 145 * u / radius
  const V = v => 126 - 98 * (v - low) / (high - low)
  const T = t => 47 + 290 * t / clock.max(s)
  const Y = z => 209 - 14 * z
  const stages = s.mode === 'sweep' ? sweep : [[0, d.h]]
  const steps = stages.flatMap(([t, h], i) => [[T(t), Y(h)], [T(stages[i + 1]?.[0] ?? clock.max(s)), Y(h)]])
  let html = `<svg viewBox="0 0 360 266" role="img" aria-label="Cross-section of potential at y = 0 with bead energy, and position and tilt over time" font-family="system-ui, sans-serif" font-size="12">
    ${label(15, 15, 'V(x, 0)', 'start')}
    ${symbol(81, 11, 'bead')}${label(93, 15, 'Bead energy', 'start')}
    ${symbol(190, 11, 'stable')}${label(200, 15, 'Minimum', 'start')}
    ${symbol(285, 11, 'unstable')}${label(295, 15, 'Barrier', 'start')}`
  for (const v of [low, (low + high) / 2, high]) {
    html += line(47, V(v), 337, V(v)) + label(41, V(v) + 4, fmt(v), 'end')
  }
  for (let u = Math.ceil(-radius); u <= radius; u++) {
    html += line(X(u), 28, X(u), 126) + label(X(u), 141, fmt(u))
  }
  html += label(350, 141, 'x') + line(47, V(0), 337, V(0), ink, '2 3')
  html += curve(samples(-radius, radius, u => [X(u), V(potential(u, 0))]), ink)
  for (const root of roots) html += symbol(X(root.x), V(potential(root.x, 0)), root.kind)
  html += line(X(x), V(potential(x, y)), X(x), V(potential(x, 0)), red, '3 2')
  html += symbol(X(x), V(potential(x, y)), 'bead')
  html += curve([[47, 158], [67, 158]], red) + label(74, 162, 'Position x', 'start')
  html += curve([[163, 158], [183, 158]], violet, true) + label(190, 162, 'Tilt h', 'start')
  for (const value of [-2, 0, 2]) html += line(47, Y(value), 337, Y(value)) + label(34, Y(value) + 4, fmt(value), 'end')
  const times = s.mode === 'sweep' ? [1, 10, 19, 29, 38] : [0, 5, 10]
  for (const t of times) {
    const compare = s.mode === 'sweep' && [1, 19, 38].includes(t)
    if (compare) html += line(T(t), 175, T(t), 243, teal, '2 4')
    html += label(T(t), 259, t, 'middle', compare ? teal : ink)
  }
  html += label(352, 259, 't') + curve(steps, violet, true) + line(T(s.t), 175, T(s.t), 243, ink)
  html += curve(history.map(([t, u]) => [T(t), Y(u)]), red) + symbol(T(s.t), Y(x), 'bead')
  return html + '</svg>'
}

function boundary(raw) {
  const pair = coordinatePair(raw)
  return !!pair && numeric(pair[0], 0) && numeric(pair[1], 0, 1.5)
}

export default {
  id: 'valley',
  title: 'Split the Valley',
  question: 'When the tilt returns to zero, does the bead return to its starting well?',
  lesson: {
    start: {
      purpose: 'Can tilting the ground move a bead from one hollow to the other?',
      action: 'Drag Time from 0 to 16. Follow bead B in 3D and watch the red ring move between hollows on the upper graph.',
      preset: { mode: 'sweep', t: 0 },
      metric: 'Bead (x, y)',
      stops: [
        { t: 0, label: 'Time 0', notice: 'The bead starts on the slope of the left hollow.' },
        { t: 12, label: 'Time 12', notice: 'The bead lingers on the left after its hollow disappears.' },
        { t: 16, label: 'Time 16', notice: 'The ring now sits around the filled dot at the bottom of the right hollow.' }
      ],
      example: [
        'At Time 0 the two filled dots on the upper curve mark the bottoms of the wells. Read their horizontal positions, about −1.732 and 1.732.',
        'Subtract the left position from the right one. The distance is about 1.732 − (−1.732) = 3.464.',
        'Each well is about 1.732 from the centre, so the full gap is twice that far.'
      ]
    },
    given: 'Bead B starts at (−√3, 1) on a surface with shape a = 3 and tilt h = 0. Everything is dimensionless and the velocities are dx/dt = ax − x³ + h and dy/dt = −y.',
    find: 'Track when x changes sign and compare its sign at three times with the same zero tilt.',
    read: 'The dark cut through the 3D surface is the top curve V(x, 0). The ring shows B’s energy at the same x, higher by y²/2. The energy scale adjusts to the surface. Below, red x and dashed purple h share a scale against time t. Move Time to shift the vertical line. Read y in Bead (x, y).',
    steps: [
      {
        title: 'Watch the first descent',
        action: 'In Sweep and reverse at a = 3, move Time from 0 to 1. Read Bead (x, y) as the ring drops towards the dark curve.',
        record: 'x and y at t = 1. Which coordinate changed?',
        preset: { mode: 'sweep', t: 0 }
      },
      {
        title: 'Time the crossing',
        action: 'At Time 10.95 the diamond marks where the left well meets the barrier. Read tilt h. Press Step once to see the well vanish. Set Time to 14, then press Step until the first number in Bead (x, y) turns positive.',
        record: 'h at the fold, then t and h at the first positive reading',
        preset: { mode: 'sweep', t: 10.95 }
      },
      {
        title: 'Compare three stops',
        action: 'Move Time to the dotted guides at 1, 19 and 38. Check that tilt h is zero each time. Which well holds the ring on the upper curve?',
        record: 'Signs of x at t = 1, 19 and 38 when h = 0',
        preset: { mode: 'sweep', t: 19 }
      }
    ],
    bridge: 'With h = 0, dx/dt = x(a − x²). Positive velocity increases x and negative velocity decreases it. A root attracts when nearby motion points toward it on both sides. All positions that lead to the same well form its basin. When h changes, use the current x to decide which basin the bead occupies.'
  },
  model: 'The height is potential energy V = x⁴/4 − ax²/2 − hx + y²/2. The bead moves downhill without inertia, with dx/dt = ax − x³ + h and dy/dt = −y. During each fixed tilt, dV/dt = −(dx/dt)² − (dy/dt)². Changing the tilt can add energy.',
  prediction: {
    result: 'At x = −√3, the factor 3 − x² is zero. The initial velocities are dx/dt = 0 and dy/dt = −1, so only y changes before the tilt begins at t = 2.',
    prompt: 'The sweep starts at (−√3, 1) with a = 3 and h = 0. Which way will the bead move first?',
    options: ['Straight toward y = 0', 'Left toward more negative x', 'Right toward the other valley', 'It stays still']
  },
  controls: controls('sweep'), clock,
  create() {
    return {
      change,
      frame(s) {
        const d = experiment(s)
        const result = frame(d, section(s, d), guide(s, d))
        if (s.predicted === false) {
          result.caption = 'The ring marks B’s starting energy above the dark section at y = 0.'
          return result
        }
        const gap = fmt(d.y ** 2 / 2, 4)
        result.caption += gap === '0' ? ' Energy gap below 0.00005.' : ' Energy gap above the section is ' + gap + '.'
        if (d.roots.some(root => root.kind === 'fold')) result.caption += ' The diamond marks a minimum meeting the barrier.'
        return result
      }
    }
  },
  practice: [
    {
      kind: 'Measure',
      prompt: 'At a = 1 and h = 0, what is the horizontal distance between the two attracting positions?',
      method: 'Choose Change a at h = 0 and set Shape a to 1. On the upper curve, subtract the x of the left minimum from the x of the right minimum.',
      preset: { mode: 'shape', a: 1, start: -0.1, height: 0, t: 0 },
      answer: 2,
      hint: 'Use the two filled dots. The open dot marks the top of the barrier along x.',
      explanation: 'The roots of x(1 − x²) are −1, 0 and 1. Motion points toward the two outer roots, so the minima are (−1, 0) and (1, 0), a distance of 1 − (−1) = 2 apart.'
    },
    {
      kind: 'Explain',
      prompt: 'At a = 1 and h = 0, release the bead at (0.05, 0). Which motion and destination agree with the model?',
      method: 'Use Change a at h = 0 with Shape a = 1, Release x = 0.05 and Release y = 0. Move Time to 10 and compare the red trace with the sign of x(1 − x²).',
      preset: { mode: 'shape', a: 1, start: 0.05, height: 0, t: 0 },
      options: [
        'It returns to (0, 0) because the nearest root attracts.',
        'It approaches (1, 0) because x increases between 0 and 1.',
        'It approaches (−1, 0) because the cubic term pulls it left.'
      ],
      answer: 1,
      hint: 'What signs do x and 1 − x² have when 0 < x < 1?',
      explanation: 'Both factors are positive. The bead moves right and slows as it nears x = 1. A nudge to the left of zero reverses the initial direction.'
    },
    {
      kind: 'Predict',
      prompt: 'At a = 1 and h = 0, give any release point on the boundary separating the two basins, with −1.5 ≤ y ≤ 1.5. Enter (x, y) as decimals.',
      method: 'In Change a at h = 0, set Shape a and Release y to 1. Try Release x = −0.05, 0 and 0.05, moving Time to 10 each run. Which release ends between the wells?',
      preset: { mode: 'shape', a: 1, start: -0.05, height: 1, t: 0 },
      placeholder: '(x, y)', valid: coordinatePair, check: boundary, exampleAnswer: '(0, 1)',
      hint: 'The rule for dx/dt contains no y. Look for a point that stays at the same x while y decays.',
      explanation: 'At x = 0 the horizontal velocity remains zero while y tends to zero. Every point (0, y) in range lies on the boundary. A small change in x on either side sends the bead to a different well.'
    },
    {
      kind: 'Explain',
      prompt: 'In the a = 3 sweep, h is zero at t = 1, 19 and 38. Which sequence of signs for x and which reason fit your observations?',
      method: 'Choose Sweep and reverse at a = 3. Check the red trace at the three dotted guides. At each return to h = 0, use x(3 − x²) to predict the destination.',
      preset: { mode: 'sweep', t: 38 },
      options: [
        'Negative, negative, negative. Zero tilt restores the original position.',
        'Negative, positive, positive. The first crossing removes the left well forever.',
        'Negative, positive, negative. Each return to zero tilt keeps the bead in its current basin.'
      ],
      answer: 2, hint: 'Follow the red line across each change in tilt. Does the position reset when the surface changes?',
      explanation: 'At t = 1, 19 and 38 the x readings are about −1.732, 1.732 and −1.732. Both wells exist at h = 0. The bead keeps its position as h changes and approaches the minimum on its side of zero.'
    }
  ],
  transfer: [
    {
      kind: 'Predict',
      prompt: 'With a = 6.25 and h = 0, release the bead at (−0.1, 1). What signed x does it approach?',
      method: 'Work on paper beyond the Shape a range. Find the roots of x(a − x²) and use the sign of the velocity at release to choose a well.',
      answer: -2.5, hint: 'The nonzero roots satisfy x² = a. Can changing y move the bead across the boundary?',
      explanation: 'The wells are at x = ±√6.25 = ±2.5. The initial x is negative and a − x² is positive, so the bead moves left toward −2.5. Its motion in y cannot change that choice.'
    },
    {
      kind: 'Calculate',
      prompt: 'At a = 4 and h = 0 the bead starts at (−2, 1). How much energy V has it lost at exactly t = ln 2?',
      method: 'Calculate on paper because Time advances by 0.05 and skips ln 2. Check dx/dt at release. Use y(t) = y(0)e⁻ᵗ. At t = ln 2, the factor e⁻ᵗ is 1/2. Compare the energy term y²/2 at the two times.',
      answer: 0.375, hint: 'Since 4x − x³ vanishes at −2, only the gap above the section changes. Subtract its final value from its initial value.',
      explanation: 'The bead stays at x = −2 and y falls from 1 to 1/2. The loss is 1²/2 − (1/2)²/2 = 3/8. The nearest clock time, 0.70, is slightly later and gives a larger loss of about 0.3767.'
    }
  ]
}
