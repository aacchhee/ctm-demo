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

test('The negative-x fold attracts only from the left, and a finite hold past it can delay escape', () => {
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
})

function load(preset = {}, predicted = true) {
  const ui = bifurcation.create()
  const defaults = Object.fromEntries(bifurcation.controls.map(c => [c.key, c.value]))
  const s = { ...defaults, t: 0, predicted, ...preset, origin: [0, 0] }
  ui.change(s, 'preset', { ...s })
  return ui.frame(s)
}

test('The first view has zero tilt and leaves the merger coordinates and flow for exploration', () => {
  const opening = load({}, false)
  assert.equal(opening.metrics[0][1], '3, 0')
  assert.equal(opening.metrics[1][1], '(−1.1, 0)')
  assert.doesNotMatch(opening.caption, /\(fold\)|approaches|asymptotic/)
  assert.doesNotMatch(bifurcation.prediction.prompt + bifurcation.prediction.result, /h = 2|x = −1\b|\(2 − x\)/)
  assert.match(bifurcation.lesson.bridge, /f′.*a − 3x²/)
  assert.match(bifurcation.lesson.bridge, /finite time/)
})

test('The slice and arrows use the graph axes, including the reflected fold and the mode switch', () => {
  const { read, steps } = bifurcation.lesson
  assert.match(read, /horizontal.*vertical/)
  assert.match(read, /negative x.*below/)
  assert.match(read, /solid.*dashed/i)
  for (const [h, count] of [[1.9, 3], [2, 2], [2.1, 1]]) {
    const frame = load({ h })
    assert.equal(frame.caption.match(/\((stable|unstable|fold)\)/g).length, count)
    assert.ok(frame.graphic.includes('h = ' + h))
    for (const text of ['↑ larger x', 'Left well', 'Right well']) assert.ok(frame.graphic.includes(text))
  }
  assert.match(load({ h: 2 }).caption, /up.*increasing x/i)
  assert.match(load({ h: -2 }).caption, /down.*decreasing x/i)
  const shape = load({ mode: 'shape', a: 0 })
  assert.match(shape.graphic, /a = 0/)
  assert.doesNotMatch(shape.graphic, /Left well|Right well|Fold/)
  assert.match(shape.note, /horizontal.*a/)
  const frames = steps.map(step => load(step.preset))
  assert.equal(frames[0].metrics[0][1], '3, 0')
  assert.equal(frames[1].metrics[0][1], '3, 1.9')
  assert.equal(frames[2].metrics[0][1], '3, 2.1')
  assert.equal(load({ h: 2, t: 10 }).metrics[1][1], '(−1.025, 0)')
  assert.equal(load({ h: 2.1, t: 10 }).metrics[1][1], '(2.011, 0)')
})

test('The merger is graded as one ordered pair before reasoning about stability and exact releases', () => {
  const [merger, stability, remaining, escape] = bifurcation.practice
  assert.match(merger.prompt, /\(h, x\)/)
  for (const raw of ['(2, −1)', '2,-1', merger.exampleAnswer]) assert.equal(grade(merger, raw), 'correct')
  for (const raw of ['(−1,2)', '(-2,1)', '(2,1)']) assert.equal(grade(merger, raw), 'wrong')
  assert.equal(grade(merger, '−1'), 'format')
  assert.equal(load(stability.preset).metrics[0][1], '0, 0')
  assert.match(stability.options[stability.answer], /both sides/)
  assert.match(remaining.options[remaining.answer], /2.*positive.*negative/)
  assert.equal(load(escape.preset).metrics[1][1], '(−1, 0)')
  assert.equal(load(escape.preset).metrics[3][1], '0')
  assert.equal(load({ ...escape.preset, h: 2.1 }).metrics[3][1], '0.1')
  assert.match(escape.options[escape.answer], /zero.*positive/i)
})

test('The reversed fold uses a shape unavailable during a tilt and the other model is explicit', () => {
  const [position, tilt, quadratic] = bifurcation.transfer
  for (const question of bifurcation.transfer) assert.match(question.method, /on paper/i)
  assert.match(position.prompt, /a = 27/)
  assert.match(tilt.prompt, /a = 27/)
  assert.equal(grade(position, '3'), 'correct')
  assert.equal(grade(position, '2'), 'wrong')
  assert.equal(grade(position, '1'), 'wrong')
  assert.equal(grade(tilt, '−54'), 'correct')
  assert.equal(grade(tilt, '54'), 'wrong')
  assert.equal(grade(tilt, '−2'), 'wrong')
  assert.deepEqual(equilibria(27, tilt.answer).at(-1), { x: position.answer, kind: 'fold' })
  assert.match(quadratic.prompt, /dz\/dt/)
  assert.equal(grade(quadratic, '1'), 'correct')
})

test('A preset with a nonzero time starts at the specified release after a carried hand tilt', () => {
  const ui = bifurcation.create()
  const previous = { mode: 'hold', h: 2, release: 'approaching', t: 10 }
  const s = { ...previous, h: 2.1 }
  ui.change(s, 'h', previous)
  assert.ok(s.origin[0] < -1)
  Object.assign(s, { release: 'exact', h: 2, t: 6.25 })
  ui.change(s, 'preset', previous)
  assert.equal(s.t, 6.25)
  assert.equal(experiment(s).x, -1)
  assert.equal(experiment(s).y, 0)
})
