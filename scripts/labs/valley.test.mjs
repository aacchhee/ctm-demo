import test from 'node:test'
import assert from 'node:assert/strict'
import valley from '../../_jsx-3d/labs/valley.js'
import { energy, relax, experiment, sweep } from '../../_jsx-3d/labs/bead.js'
import { grade } from '../../_jsx-3d/labs/answers.js'

test('The off-axis bead falls vertically from a zero-tilt minimum', () => {
  const x0 = -Math.sqrt(3)
  for (const t of [0, 0.182, 1, 4.25, 10]) {
    const [x, y] = relax(x0, 1, 3, 0, t)
    assert.equal(x, x0)
    assert.equal(y, Math.exp(-t))
    assert.ok(Math.abs(energy(x, y, 3, 0) + 2.25 - Math.exp(-2 * t) / 2) < 1e-14)
  }
})

test('Origin, nudge and exact nonzero logistic solution for a = 1, h = 0', () => {
  assert.deepEqual(relax(0, 0, 1, 0, 10), [0, 0])
  for (const sign of [-1, 1]) {
    for (const t of [0.123, 1.5, 2.5, 10]) {
      const [x] = relax(sign * 0.1, 1, 1, 0, t)
      const exact = sign / Math.sqrt(1 + 99 * Math.exp(-2 * t))
      assert.ok(Math.abs(x - exact) < 1e-9)
    }
  }
})

test('Energy decreases in each fixed potential, including steepest releases and folds', () => {
  for (const a of [-1, 0, 1, 3, 4]) {
    for (const h of a === 3 ? [-2.4, -2.1, -2, -1.9, 0, 1.9, 2, 2.1, 2.4] : [0]) {
      for (const initial of [-2.1, -1, -0.25, 0, 1.05, 2.1]) {
        let prior = Infinity
        relax(initial, 1.5, a, h, 10, (t, x, y) => {
          const current = energy(x, y, a, h)
          assert.ok(current <= prior + 1e-13)
          prior = current
        })
      }
    }
  }
})

test('A sweep preserves position at tilt changes, reverses, and rewinds deterministically', () => {
  const at = t => experiment({ mode: 'sweep', t })
  const initial = at(0)
  const last = at(38)
  for (const [t, h] of sweep.slice(1)) {
    const left = at(t - 1e-8)
    const right = at(t)
    assert.ok(Math.hypot(left.x - right.x, left.y - right.y) < 1e-7)
    assert.equal(right.h, h)
    assert.equal(right.path.length, 1)
  }
  assert.ok(at(10.99).x < -1 && at(11.5).x < 0 && at(16.9).x > 2)
  assert.ok(at(28.99).x > 1 && at(29.5).x > 0 && at(34.9).x < -2)
  assert.equal(at(19).h, initial.h)
  assert.ok(Math.abs(at(19).x - Math.sqrt(3)) < 2e-6)
  assert.ok(Math.abs(last.x + Math.sqrt(3)) < 1e-7)
  assert.deepEqual(at(38).history, last.history)
})

test('The plotted bead, surface and every trail point share the active hold energy', () => {
  const ui = valley.create()
  for (const t of [0, 1.8, 5, 9.5, 14.5, 27, 32.6, 38]) {
    const s = { mode: 'sweep', t }
    const { scene, graphic } = ui.frame(s)
    const d = experiment(s)
    assert.doesNotMatch(graphic, /NaN|undefined|Infinity/)
    assert.deepEqual(scene.points[0].xyz, [d.x, d.y, energy(d.x, d.y, d.a, d.h)])
    assert.deepEqual(scene.lines[1].points.at(-1), scene.points[0].xyz)
    for (const [x, y, z] of scene.lines[1].points) assert.equal(z, scene.surfaces[0].parents[0](x, y))
  }
})

test('Boundary check admits the whole vertical segment and rejects malformed or out-of-range points', () => {
  const q = valley.practice[1]
  for (const raw of ['0, 0', '−0, −1.5', '0.0,1.5', '+0,.5']) assert.equal(grade(q, raw), 'correct')
  for (const raw of [',', '0,', '1,0', '0, 1.5000000000000001', '0, -1.501', '0.001, 0', '0,0,0', '0,NaN']) {
    assert.equal(grade(q, raw), 'wrong')
  }
  assert.equal(grade(q, ' '), 'missing')
  assert.equal(grade(valley.transfer[0], 'sqrt(4)'), 'correct')
  assert.equal(grade(valley.transfer[1], '3/8'), 'correct')
})
