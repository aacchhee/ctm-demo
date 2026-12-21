import { inDisk } from './answers.js';

// The experiment and the map response always share this terrain. The changed
// terrain is a separate, fixed transfer problem.
const domain = [-1.5, 1.5];
export const height = (x, y, c = 1) => (x * x - c) ** 2 + y * y;

// Trace the positive-y arc of the right basin, then use the two symmetries.
// Sampling in a cosine variable concentrates points near the vertical turns.
// At contact the common endpoint is exactly (0, 0), regardless of mesh size.
export function shoreline(w) {
    const r = Math.sqrt(w);
    const inner = Math.sqrt(Math.max(0, 1 - r));
    const outer = Math.sqrt(1 + r);
    if (!w) return [[[-1, 0, 0]], [[1, 0, 0]]];
    const right = Array.from({ length: 49 }, (_, i) => {
        const x = inner + (outer - inner) * (1 - Math.cos(Math.PI * i / 48)) / 2;
        const y = i === 48 || (i === 0 && w <= 1) ? 0 : Math.sqrt(Math.max(0, w - height(x, 0)));
        return [x, y, w];
    });
    const left = right.map(([x, y]) => [-x, y, w]).reverse();
    const upper = w > 1 ? [left.concat(right.slice(1))] : [left, right];
    return upper.map(arc => arc.concat(arc.slice().reverse().map(([x, y]) => [x, -y, w])));
}

function parsePoint(raw, keepText = false) {
    if (typeof raw !== 'string') return null;
    let text = raw.trim();
    if (text.startsWith('(') && text.endsWith(')')) text = text.slice(1, -1);
    const pair = text.split(',').map(n => n.trim().replace('−', '-'));
    if (pair.length !== 2 || !pair.every(n => /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(n))) return null;
    const values = pair.map(Number);
    return values.every(n => Number.isFinite(n) && Math.abs(n) <= 1.5) ? (keepText ? pair : values) : null;
}

const X = x => 150 + 68 * x;
const Y = y => 114 - 68 * y;
const path = loops => loops.map(loop =>
    'M' + loop.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ') + 'Z'
).join('');

const levels = [
    [1.44, '#ebdfc1'], [1.2, '#dce1be'], [0.8, '#cce1bd'],
    [0.55, '#b4d9b5'], [0.3, '#99cdb0'], [0.1, '#79bda5']
];
const bands = levels.map(([level, color], i) => `
    <path d="${path(shoreline(level))}" fill="${color}" stroke="#477460" stroke-width=".8"/>
    <rect x="271" y="${36 + 21 * i}" width="17" height="15" fill="${color}" stroke="#477460"/>
    <text x="296" y="${48 + 21 * i}">${level.toFixed(2)}</text>`).join('');
const grid = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map(v => `
    <path d="M48 ${Y(v)}h204 M${X(v)} 12v204" stroke="#153044" opacity="${v === 0 ? 0.54 : 0.25}"/>
    <text x="${X(v)}" y="233" text-anchor="middle">${v}</text>
    <text x="39" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('');

function map(loops, p) {
    return `<svg viewBox="0 0 360 246" role="img" aria-label="Contour map with the current shoreline and water level. Select a point on the map or enter coordinates in the pass question." font-family="system-ui,sans-serif" font-size="13" fill="#153044">
      <rect x="48" y="12" width="204" height="204" fill="#faf0da"/>
      <text x="271" y="24" font-weight="600">Height</text>
      ${bands}
      <path d="${path(loops)}" fill="#8acbff" fill-opacity=".87" stroke="#154e9a" stroke-width="2.4"/>
      ${grid}
      <text x="12" y="19" font-weight="600">y</text><text x="270" y="233" font-weight="600">x</text>
      <rect x="271" y="173" width="17" height="12" fill="#8acbff" stroke="#154e9a" stroke-width="2"/>
      <text x="296" y="184">Water</text>
      <circle cx="279" cy="205" r="5" fill="#c64828"/><text x="296" y="210">Mark P</text>
      ${p ? `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5.5" fill="#c64828" stroke="white" stroke-width="2"/>` : ''}
      <rect data-map="" x="48" y="12" width="204" height="204" fill="transparent" stroke="#153044" cursor="crosshair"/>
    </svg>`;
}

export default {
    id: 'flood',
    title: 'Flood the Pass',
    question: 'Two pools rise at the same rate. Where will their shorelines first touch?',
    intro: 'Mark your predicted meeting point on the contour map. Raise the water and compare the outlines at 0.9, 1 and 1.1.',
    model: 'H(x, y) = (x² − 1)² + y² on −1.5 ≤ x, y ≤ 1.5. All quantities are dimensionless. Both pools cover H ≤ w at the same imposed water level w. This model ignores flow.',
    prediction: {
        result: 'The pools first touch on the ridge between the basins. Compare the shoreline just before and just after the two loops meet.',
        prompt: 'Where do you expect the pools to meet first as the water rises?',
        options: ['At the bottom of one basin', 'On the ridge between the basins', 'At the edge of the map']
    },
    controls: [],
    clock: { max: 1.44, step: 0.01, speed: 0.12, label: 'Water level w', unit: '' },
    create() {
        let mark = null;
        return {
            change(s, key) {
                if (key === 'reset') mark = null;
            },
            point() {
                return mark ? mark.join(', ') : '';
            },
            setPoint(s, raw) {
                mark = parsePoint(raw);
            },
            interact(s, x, y) {
                if (x < 48 || x > 252 || y < 12 || y > 216) return;
                mark = [(x - 150) / 68, (114 - y) / 68].map(n => Number(n.toFixed(3)));
            },
            frame(s) {
                const w = s.t;
                const loops = shoreline(w);
                const position = mark ? '(' + mark.join(', ') + ')' : 'Unmarked';
                const gap = 2 * Math.sqrt(Math.max(0, 1 - Math.sqrt(w)));
                return {
                    scene: {
                        box: [domain, domain, [0, 4]], axes: ['x', 'y', 'H'], aspect: [1, 1, 0.72],
                        camera: [-0.32, 0.86], occlusion: true,
                        surfaces: [{
                            key: 'terrain',
                            parents: [(x, y) => height(x, y), domain, domain],
                            attrs: {
                                resolution: 60, wire: { visible: true, lines: 18, strength: 0.18 },
                                colorMap: (x, y, z) => {
                                    const f = Math.min(1, z / 1.65);
                                    return [95 + 150 * f, 185 + 39 * f, 155 + 37 * f];
                                }
                            }
                        }, {
                            key: 'water-' + w,
                            parents: [() => w, domain, domain],
                            attrs: { resolution: 2, colorMap: '#329beb', fillOpacity: 0.72, lighting: false, wire: { visible: false } }
                        }],
                        lines: loops.map(points => ({ points, color: '#154e9a', width: 3 })),
                        points: mark ? [{ xyz: [...mark, height(...mark)], color: '#c64828', size: 5, label: 'P' }] : []
                    },
                    metrics: [['Water level w', w.toFixed(2)], ['Mark P', position]],
                    graphic: map(loops, mark),
                    caption: `P is ${mark ? 'at ' + position : 'unmarked'}. ` +
                        (w === 0 ? 'Water starts at the two basin bottoms.' :
                            gap > 0 ? `The gap between the pools along y = 0 is ${gap.toFixed(2)}.` :
                                'Water covers the path between the basin bottoms along y = 0.'),
                    note: 'The plane shows the water level. The solid blue outlines trace the shoreline.'
                };
            }
        };
    },
    practice: [
        {
            response: 'point',
            prompt: 'For H = (x² − 1)² + y², mark the first point of contact on the map or enter x, y. Marks within 0.08 of the pass count.',
            placeholder: 'x, y',
            check(raw) {
                const pair = parsePoint(raw, true);
                return pair !== null && inDisk(pair, 0.08);
            },
            hint(raw) {
                const p = parsePoint(raw);
                if (!p) return 'Enter two numbers from −1.5 to 1.5 separated by a comma, or click the map.';
                return Math.hypot(Math.abs(p[0]) - 1, p[1]) <= 0.1
                    ? 'You found the bottom of a lake. What is the lowest point on the ridge between the lakes?'
                    : 'Look halfway between the two basins and search along that ridge for its lowest point.';
            },
            explanation: 'The pass is at (0, 0). Moving away from it along y raises the terrain, while small moves along x lead downhill toward the pools.'
        },
        {
            prompt: 'For H = (x² − 1)² + y², what is the exact water level at first contact? Use the true pass even if your mark is slightly off.',
            answer: 1, tolerance: 0.01,
            hint: 'Evaluate the terrain at the pass. The height at either basin bottom is the starting level.',
            explanation: 'At the pass, H(0, 0) = (0² − 1)² + 0² = 1. Since the flooded set includes the shoreline, contact counts at equality.'
        },
        {
            prompt: 'Why does solving ∇H = 0 alone leave several possible answers?',
            options: ['Only points along the shoreline have zero gradient.', 'A horizontal tangent makes every direction downhill.', 'The basin bottoms and the pass all have horizontal tangents.'],
            answer: 2,
            hint: 'Compare a flat spot at a valley bottom with one at a mountain pass.',
            explanation: 'The gradient (4x(x² − 1), 2y) vanishes at (±1, 0) and (0, 0). Only the saddle is downhill toward both basins.'
        }
    ],
    transfer: [
        {
            prompt: 'Change the terrain to H = (x² − 0.8)² + y² on the same square. At what water level do the pools first meet?',
            answer: 0.64, tolerance: 0.01,
            hint: 'The minima move toward each other. Use symmetry to locate the new pass and evaluate the changed expression there.',
            explanation: 'The pass stays at (0, 0). Its height is (−0.8)² = 0.64. The new minima are at (±√0.8, 0).'
        },
        {
            prompt: 'For H = (x² − c)² + y² with 0 < c ≤ 1, why must every continuous path between the minima reach at least c²?',
            options: ['Both endpoints have height c².', 'The path must cross x = 0, where H = c² + y².', 'Every path must touch the boundary of the square.'],
            answer: 1,
            hint: 'The x coordinates of the endpoints have opposite signs. What intermediate value is unavoidable?',
            explanation: 'A continuous path from x = −√c to x = √c crosses x = 0. At every such crossing the extra y² term is nonnegative.'
        },
        {
            prompt: 'For the same H = (x² − c)² + y², which path shows that the level c² is sufficient for contact?',
            options: ['Follow y = 0 from x = −√c to √c.', 'Follow x = 0 from y = −√c to √c.', 'Go from one minimum to the other via (0, 1).'],
            answer: 0,
            hint: 'Check both endpoints and bound the maximum height along the entire path.',
            explanation: 'On that horizontal segment 0 ≤ x² ≤ c, so H = (c − x²)² ≤ c² throughout. This path attains the lower bound.'
        }
    ]
};
