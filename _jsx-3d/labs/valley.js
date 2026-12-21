import { controls, clock, change, experiment, guide, frame, sweep,
  ink, red, violet, fmt, label, line, symbol, curve, samples } from './bead.js'
import { numeric } from './answers.js'

function section(s, d) {
  const { radius, range: [low, high], roots, potential, x, y, history } = d
  const X = u => 192 + 145 * u / radius
  const V = v => 126 - 98 * (v - low) / (high - low)
  const T = t => 47 + 290 * t / clock.max(s)
  const Y = z => 209 - 14 * z
  const stages = s.mode === 'sweep' ? sweep : [[0, d.h]]
  const steps = stages.flatMap(([t, h], i) => [[T(t), Y(h)], [T(stages[i + 1]?.[0] ?? clock.max(s)), Y(h)]])
  let html = `<svg viewBox="0 0 360 266" role="img" aria-label="Cross-section of potential at y = 0 with bead energy, and position and tilt over time" font-family="system-ui, sans-serif" font-size="12">
    ${label(47, 15, 'V(x, 0)', 'start')}
    ${symbol(141, 11, 'bead')}${label(153, 15, 'Bead energy', 'start')}
    ${symbol(245, 11, 'stable')}${label(255, 15, 'Minimum', 'start')}`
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
  for (const t of [0, clock.max(s) / 2, clock.max(s)]) html += label(T(t), 259, t)
  html += label(352, 259, 't') + curve(steps, violet, true) + line(T(s.t), 175, T(s.t), 243, ink)
  html += curve(history.map(([t, u]) => [T(t), Y(u)]), red) + symbol(T(s.t), Y(x), 'bead')
  return html + '</svg>'
}

function boundary(raw) {
  const parts = raw.replaceAll('−', '-').split(',').map(v => v.trim())
  return parts.length === 2 && parts.every(v => /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v))
    && numeric(parts[0], 0) && numeric(parts[1], 0, 1.5)
}

export default {
  id: 'valley',
  title: 'Split the Valley',
  question: 'Can a tilt make a bead jump to the other valley? Will it jump back at the same tilt?',
  intro: 'Play the sweep. Watch y until t = 2, then watch x as the tilt changes. Compare where the bead settles at zero tilt before and after each jump.',
  model: 'An overdamped bead B moves on V = x⁴/4 − ax²/2 − hx + y²/2. All quantities are dimensionless. During each hold, dx/dt = ax − x³ + h, dy/dt = −y and dV/dt = −|∇V|². Changing the tilt can add energy.',
  prediction: {
        result: 'The bead starts directly above the left minimum. Its x velocity is zero, so only y changes until the tilt begins. Compare the holds with h = 0 before and after the jump.',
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
        if (s.mode === 'sweep' && s.t > 0 && s.t < sweep[1][0]) {
          result.note = 'At x = −√3 the horizontal force vanishes. Only y changes until the first tilt at t = 2.'
        }
        const gap = fmt(d.y ** 2 / 2, 4)
        result.caption += gap === '0' ? ' The ring is on the section to four decimal places.' :
          ' The ring sits ' + gap + ' energy units above the section.'
        result.caption += ' In this hold x started at ' + fmt(d.path[0][0], 3) + ' and is now ' + fmt(d.x, 3) + '.'
        if (d.roots.some(root => root.kind === 'fold')) result.caption += ' The diamond marks a minimum meeting the barrier.'
        return result
      }
    }
  },
  practice: [
    {
      prompt: 'For a = 1 and h = 0 the two stable positions are (−b, 0) and (b, 0). What is b > 0?',
      answer: 1,
      hint: 'Factor x − x³. Check whether nearby points move toward or away from each root.',
      explanation: 'The roots are −1, 0 and 1. At ±1 the slope of the horizontal force is −2, so the minima are (−1, 0) and (1, 0).'
    },
    {
      prompt: 'At a = 1 and h = 0 give any point on the boundary between the two basins. Enter x, y in decimal form with −1.5 ≤ y ≤ 1.5.',
      placeholder: 'x, y', check: boundary,
      hint: 'The horizontal motion is independent of y. Which x separates leftward from rightward flow near the origin?',
      explanation: 'All points with x = 0 stay on that line as y decays to zero. On either side the bead settles in a different valley.'
    },
    {
      prompt: 'At a = 1 and h = 0, give the bead at the origin a tiny displacement to the right. Where does it settle?',
      options: ['At the origin', 'At (1, 0)', 'At (−1, 0)'], answer: 1,
      hint: 'Find the sign of x(1 − x²) for 0 < x < 1.',
      explanation: 'Positive horizontal flow carries the bead toward x = 1. At the origin the energy rises along y but falls along x.'
    },
    {
      prompt: 'With a = 3 the bead has settled in the right well at h = 2.1. Reset only h to 0. Where will the bead settle, and why?',
      options: ['At −√3 because the tilt is back to zero', 'At 0 because the wells are equally deep', 'At √3 because the bead is in the right basin'],
      answer: 2, hint: 'Restoring the old surface leaves the current position unchanged. Which side of x = 0 is the bead on?',
      explanation: 'At zero tilt both minima exist. For x > 0 the flow approaches √3. To switch back by slow tilting, the right minimum must meet the barrier at h = −2.'
    }
  ],
  transfer: [
    {
      prompt: 'Set a = 4 and h = 0. The new minima are (−b, 0) and (b, 0). Find b > 0.',
      answer: 2, hint: 'At a nonzero equilibrium divide ax − x³ = 0 by x.',
      explanation: 'The two nonzero roots satisfy x² = 4. The slope 4 − 3x² is negative there, giving stable positions (−2, 0) and (2, 0).'
    },
    {
      prompt: 'At a = 4 and h = 0 the bead starts at (−2, 1). By how much has V fallen after time ln 2?',
      answer: 0.375, tolerance: 0.001, hint: 'The x coordinate stays fixed. Use y(t) = y(0)e⁻ᵗ and compare y²/2 at both times.',
      explanation: 'As y falls from 1 to 1/2, the y contribution falls from 1/2 to 1/8. The energy loss is 3/8.'
    }
  ]
}
