import test from 'node:test'
import assert from 'node:assert/strict'
import bifurcation from '../../_jsx-3d/labs/bifurcation.js'
import { equilibria, experiment, force, relax } from '../../_jsx-3d/labs/bead.js'
import { grade } from '../../_jsx-3d/labs/answers.js'

test('Both folds and the triple root survive even where no sign change reveals a double root', () => {
  assert.deepEqual(equilibria(3, 2), [{ x: -1, kind: 'fold' }, { x: 2, kind: 'stable' }])
  assert.deepEqual(equilibria(3, -2), [{ x: -2, kind: 'stable' }, { x: 1, kind: 'fold' }])
  assert.deepEqual(equilibria(0, 0), [{ x: 0, kind: 'stable' }])
  assert.ok(force(-0.1, 0, 0) > 0 && force(0.1, 0, 0) < 0)
  assert.deepEqual(equilibria(4, 0).map(root => root.x), [-2, 0, 2])
})

test('Distinct equilibria are ordered and satisfy f = 0 with the correct stability', () => {
  for (const a of [-1, 0, 0.1, 1, 3, 4]) {
    for (const h of [-2.4, -2.0000001, -1.9999999, -1, 0, 0.4, 1.9999999, 2.0000001, 2.4]) {
      const roots = equilibria(a, h)
      assert.equal(roots.length, 4 * a ** 3 > 27 * h * h ? 3 : 1)
      for (const [i, { x, kind }] of roots.entries()) {
        if (i) assert.ok(x > roots[i - 1].x)
        assert.ok(Math.abs(force(x, a, h)) < 1e-12)
        assert.equal(kind, a > 3 * x * x ? 'unstable' : 'stable')
      }
    }
  }
})

test('The left fold attracts only from the left, and a finite hold past it can delay escape', () => {
  assert.equal(relax(-1, 0, 3, 2, 10)[0], -1)
  const [x] = relax(-1.1, 0, 3, 2, 10)
  assert.ok(x < -1 && x > -1.1)
  assert.ok(relax(-0.9, 0, 3, 2, 10)[0] > 1.99)
  assert.ok(relax(x, 0, 3, 2.1, 1)[0] < 0)
  assert.ok(relax(x, 0, 3, 2.1, 8)[0] > 2)
})

test('Hand changes preserve the bead, release and reset restart, and review leaves time alone', () => {
  const ui = bifurcation.create()
  const defaults = () => Object.fromEntries(bifurcation.controls.map(c => [c.key, c.value]))
  const s = defaults()
  const set = (key, value) => {
    const prior = { ...s }
    s[key] = value
    ui.change(s, key, prior)
  }
  ui.change(s, 'reset')
  const start = experiment(s)
  for (const h of [1, 1.9, 2, 2.1, 0, -1.9, -2, -2.1]) {
    const before = experiment(s)
    set('h', h)
    assert.equal(s.t, 0)
    assert.equal(experiment(s).x, before.x)
    assert.equal(experiment(s).y, before.y)
    set('t', 9)
    if (h === 2) assert.ok(experiment(s).x < -1)
    if (h === 0) assert.ok(experiment(s).x > 1.73)
    if (h === -2) assert.ok(experiment(s).x > 1)
    if (h === -2.1) assert.ok(experiment(s).x < -2)
  }
  set('review', true)
  assert.equal(s.t, 9)
  set('release', 'exact')
  assert.equal(experiment(s).x, -1)
  Object.assign(s, defaults())
  ui.change(s, 'reset')
  assert.deepEqual(experiment(s).path, start.path)
  set('mode', 'shape')
  set('a', 0)
  assert.match(ui.frame(s).caption, /triple root/)
  set('mode', 'hold')
  assert.equal(s.h, 0)
  assert.equal(s.release, 'left')
  assert.deepEqual(experiment(s).path[0].slice(0, 2), [-Math.sqrt(3), 1])
})

test('Diagram includes direction, stable and unstable labels and the current fold', () => {
  const ui = bifurcation.create()
  for (const h of [-2.4, -2, -1.9, 0, 1.9, 2, 2.4]) {
    const { graphic, caption } = ui.frame({ mode: 'hold', h, t: 0, release: 'left' })
    assert.doesNotMatch(graphic, /NaN|undefined|Infinity/)
    for (const text of ['Flow', 'Stable', 'Unstable', 'Fold']) assert.ok(graphic.includes(text))
    assert.equal(caption.includes('(fold)'), Math.abs(h) === 2)
  }
  assert.equal(grade(bifurcation.practice[0], '−1'), 'correct')
  assert.equal(grade(bifurcation.transfer[1], '-2'), 'correct')
  assert.equal(grade(bifurcation.transfer[1], '2'), 'wrong')
})
