// One dimensionless gradient flow for both bead experiments.
export const energy = (x, y, a, h) => x ** 4 / 4 - a * x * x / 2 - h * x + y * y / 2
export const force = (x, a, h) => (a - x * x) * x + h

export function equilibria(a, h) {
  const stable = x => ({ x, kind: 'stable' })
  const unstable = x => ({ x, kind: 'unstable' })
  // At the triple root the flow −x³ points inwards from both sides.
  if (h === 0) return a <= 0 ? [stable(0)] :
    [stable(-Math.sqrt(a)), unstable(0), stable(Math.sqrt(a))]

  const r = Math.sqrt(Math.max(a, 0) / 3)
  const critical = 2 * r ** 3
  if (Math.abs(Math.abs(h) - critical) <= 8 * Number.EPSILON * critical) {
    const x = -Math.sign(h) * r
    return [{ x, kind: 'fold' }, stable(-2 * x)].sort((p, q) => p.x - q.x)
  }
  if (Math.abs(h) < critical) {
    const angle = Math.acos(h / critical) / 3
    const root = i => 2 * r * Math.cos(angle + i * 2 * Math.PI / 3)
    return [stable(root(1)), unstable(root(-1)), stable(root(0))]
  }
  const u = Math.cbrt(Math.abs(h) / 2 + Math.sqrt((h / 2) ** 2 - (a / 3) ** 3))
  return [stable(Math.sign(h) * (u + a / (3 * u)))]
}

// A fixed RK4 grid, with at most one shorter step per hold. Never use the
// previous frame as an integration step. y has an exact solution.
export function relax(x, y, a, h, time, sample) {
  const f = z => force(z, a, h)
  for (let i = 0; i / 100 < time; i++) {
    if (i % 5 === 0) sample?.(i / 100, x, y * Math.exp(-i / 100))
    const dt = Math.min(0.01, time - i / 100)
    const k1 = f(x)
    const k2 = f(x + dt * k1 / 2)
    const k3 = f(x + dt * k2 / 2)
    const k4 = f(x + dt * k3)
    x += dt * (k1 + 2 * k2 + 2 * k3 + k4) / 6
  }
  y *= Math.exp(-time)
  sample?.(time, x, y)
  return [x, y]
}

const releases = {
  left: [-Math.sqrt(3), 1], approaching: [-1.1, 0], exact: [-1, 0],
  beyond: [-0.9, 0], centre: [0, 0], opposite: [1, 0], right: [Math.sqrt(3), 1]
}

// [start time, h]. Include holds at both folds and time to clear each
// bottleneck. A discontinuity in h never moves the bead instantaneously.
export const sweep = [[0, 0], [2, 1], [4, 1.9], [7, 2], [11, 2.1], [17, 0],
  [20, -1], [22, -1.9], [25, -2], [29, -2.1], [35, 0]]

export const clock = {
  label: 'Time', unit: '', step: 0.05, speed: 1,
  max: s => s.mode === 'sweep' ? 38 : 10
}

export function controls(mode) {
  return [
    { key: 'mode', label: 'Experiment', value: mode, options: [
      { value: 'shape', label: 'Change a at h = 0' },
      { value: 'hold', label: 'Tilt by hand at a = 3' },
      { value: 'sweep', label: 'Sweep and reverse at a = 3' }
    ] },
    { key: 'a', label: 'Shape a', min: -1, max: 4, step: 0.1, value: 1, when: s => s.mode === 'shape' },
    { key: 'start', label: 'Release x', min: -2, max: 2, step: 0.05, value: -0.1, when: s => s.mode === 'shape' },
    { key: 'height', label: 'Release y', min: -1.5, max: 1.5, step: 0.1, value: 1, when: s => s.mode === 'shape' },
    { key: 'release', label: 'Initial release', value: 'left', when: s => s.mode === 'hold',
      options: Object.entries(releases).map(([value, [x, y]]) => ({
        value, label: '(' + (value === 'left' ? '−√3' : value === 'right' ? '√3' : x) + ', ' + y + ')'
      })) },
    { key: 'h', label: 'Tilt h', min: -2.4, max: 2.4, step: 0.1, value: 0, when: s => s.mode === 'hold' }
  ]
}

export function change(s, key, previous) {
  if (key === 't' || key === 'review' || key === 'predicted') return
  if (key === 'preset') {
    // Keep the requested time and start this experiment from its named release.
    s.origin = undefined
    return
  }
  // The hand sweep is a sequence of holds. Each has its own rewindable clock.
  if (key === 'h') {
    const { x, y } = experiment(previous)
    s.origin = [x, y]
  } else {
    s.origin = undefined
    if (key === 'mode') {
      s.h = 0
      s.release = 'left'
    }
  }
  s.t = 0
}

export function experiment(s) {
  const shape = s.mode === 'shape'
  const a = shape ? s.a : 3
  const stages = s.mode === 'sweep' ? sweep : [[0, shape ? 0 : s.h]]
  let [x, y] = shape ? [s.start, s.height] :
    s.mode === 'sweep' ? releases.left : s.origin ?? releases[s.release]
  const history = []
  const path = []
  let h
  for (const [i, [start, tilt]] of stages.entries()) {
    if (start > s.t) break
    h = tilt
    const next = stages[i + 1]
    path.length = 0
    const duration = Math.min(s.t, next?.[0] ?? s.t) - start
    const end = relax(x, y, a, h, duration, (t, u, v) => {
      history.push([start + t, u])
      path.push([u, v, energy(u, v, a, h)])
    })
    x = end[0]
    y = end[1]
  }
  const roots = equilibria(a, h)
  const radius = shape ? Math.max(1.5, Math.sqrt(Math.max(a, 0)) + 0.45, Math.abs(s.start) + 0.15) : 2.4
  const potential = (u, v) => energy(u, v, a, h)
  const low = Math.min(...roots.map(root => potential(root.x, 0)))
  const high = Math.max(...[-radius, 0, radius].map(u => potential(u, 1.5)),
    ...roots.map(root => potential(root.x, 1.5)))
  const range = [Math.floor(4 * low) / 4 - 0.25, Math.ceil(4 * high) / 4 + 0.25]
  return { a, h, x, y, roots, history, path, radius, range, potential }
}

export const ink = '#153044', teal = '#00796f', red = '#c64828', violet = '#7345b3', grid = '#d3e2e5'
export const fmt = (x, n = 2) => String(Number(x.toFixed(n))).replace('-', '−')
export const line = (x, y, u, v, color = grid, dash = '') =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-dasharray="${dash || 'none'}"/>`
export const label = (x, y, text, anchor = 'middle', color = ink) =>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${text}</text>`
export const curve = (points, color, dashed = false) =>
  `<polyline points="${points.map(([x,y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ')}"
    fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-dasharray="${dashed ? '5 4' : 'none'}"/>`
export const samples = (min, max, fn) => Array.from({ length: 121 }, (_, i) => fn(min + (max - min) * i / 120))
export const symbol = (x, y, kind) => kind === 'fold'
  ? `<path d="M${x},${y - 6}l6,6 -6,6 -6,-6Z" fill="${violet}" stroke="white"/>`
  : kind === 'bead'
    ? `<circle cx="${x}" cy="${y}" r="6.5" fill="none" stroke="white" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6.5" fill="none" stroke="${red}" stroke-width="2.8"/>`
    : `<circle cx="${x}" cy="${y}" r="3.5" fill="${kind === 'stable' ? teal : 'white'}" stroke="${kind === 'stable' ? teal : ink}" stroke-width="1.8"/>`

export function frame(d, graphic, note) {
  const { a, h, x, y, path, roots, radius, range, potential } = d
  const description = roots.map(root => fmt(root.x, 3) + ' (' + root.kind + ')').join(', ')
  return {
    scene: {
      box: [[-radius, radius], [-1.5, 1.5], range], axes: ['x', 'y', 'V'], aspect: [1, 0.72, 0.72],
      surfaces: [{
        key: [a, h, radius].join('/'), parents: [potential, [-radius, radius], [-1.5, 1.5]],
        attrs: { resolution: 48, wire: { visible: true, lines: 16, strength: 0.22 },
          colorMap: (u, v, z) => {
            const k = (z - range[0]) / (range[1] - range[0])
            return [39 + 200 * k, 144 + 79 * k, 166 + 31 * k]
          } }
      }],
      lines: [
        { points: samples(-radius, radius, u => [u, 0, potential(u, 0)]), color: ink, width: 2.5 },
        { points: path, color: red, width: 4 }
      ],
      points: [{ xyz: [x, y, potential(x, y)], color: red, size: 6, label: 'B' }]
    },
    metrics: [['Shape a, tilt h', fmt(a) + ', ' + fmt(h)], ['Bead (x, y)', '(' + fmt(x, 3) + ', ' + fmt(y, 3) + ')'],
      ['Energy V', fmt(potential(x, y), 4)], ['Velocity dx/dt', fmt(force(x, a, h), 4)]],
    graphic,
    caption: 'At y = 0 the equilibrium x values are ' + description + '.',
    note
  }
}

export function guide(s, d) {
  if (s.mode === 'shape') return 'Tilt stays at zero. Changing Shape a, Release x or Release y starts a new run at Time 0.'
  if (s.mode === 'sweep') {
    const next = sweep.find(([time]) => time > s.t)
    if (!next) return 'Compare x at Time 1, 19 and 38. The tilt is zero at all three times.'
    return 'Shape stays at 3. The sweep holds h = ' + fmt(d.h) + ' until t = ' + next[0] + ', then changes h to ' + fmt(next[1]) + ' without moving the bead.'
  }
  return 'Changing Tilt h keeps the current position and restarts Time at 0. Changing Initial release starts a fresh run at the selected tilt.'
}
