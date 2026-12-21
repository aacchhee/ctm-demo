import { coordinatePair, inDisk } from './answers.js';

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

function mapPoint(raw) {
    const pair = coordinatePair(raw);
    return pair?.every(n => Math.abs(Number(n)) <= 1.5) ? pair : null;
}

function crossing(w) {
    if (w === 0) return { caption: 'Water starts at the two basin bottoms.' };
    if (w === 1) return { caption: 'The two shorelines touch at one point. The passage has zero width.' };
    // Below contact solve H(x, 0) = w for the two inner shores. Above
    // contact solve H(0, y) = w for the sides of the channel.
    const x = w < 1 ? Math.sqrt(1 - Math.sqrt(w)) : 0;
    const y = w > 1 ? Math.sqrt(w - 1) : 0;
    return {
        span: `<line x1="${X(-x)}" y1="${Y(-y)}" x2="${X(x)}" y2="${Y(y)}" stroke="#391d67" stroke-width="2" stroke-dasharray="4 2"/>`,
        caption: w < 1 ? `The dry gap between the pools along y = 0 is ${(2 * x).toFixed(2)} wide.`
            : `Water covers the path between the basin bottoms. The open channel at x = 0 is ${(2 * y).toFixed(2)} wide along y.`
    };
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

function map(loops, p, starts, span = '') {
    const bottoms = starts.map(({ xyz: [x, y] }) =>
        `<circle cx="${X(x)}" cy="${Y(y)}" r="3.5" fill="#154e9a"/>`
    ).join('');
    return `<svg viewBox="0 0 360 246" role="img" aria-label="Contour map with the current shoreline and water level. Select a point on the map or enter coordinates in the pass question." font-family="system-ui,sans-serif" font-size="13" fill="#153044">
      <rect x="48" y="12" width="204" height="204" fill="#faf0da"/>
      <text x="271" y="24" font-weight="600">Height</text>
      ${bands}
      <path d="${path(loops)}" fill="#8acbff" fill-opacity=".87" stroke="#154e9a" stroke-width="2.4"/>
      ${grid}
      ${bottoms}
      ${span}
      <text x="12" y="19" font-weight="600">y</text><text x="270" y="233" font-weight="600">x</text>
      <rect x="271" y="173" width="17" height="12" fill="#8acbff" stroke="#154e9a" stroke-width="2"/>
      <text x="296" y="184">Water</text>
      <circle cx="279" cy="205" r="5" fill="none" stroke="#c64828" stroke-width="2.5"/><text x="296" y="210">Mark P</text>
      ${p ? `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="none" stroke="#c64828" stroke-width="2.5"/>` : ''}
      <rect data-map="" x="48" y="12" width="204" height="204" fill="transparent" stroke="#153044" cursor="crosshair"/>
    </svg>`;
}

export default {
    id: 'flood',
    title: 'Flood the Pass',
    question: 'Two pools rise at the same rate. Where will their shorelines first touch?',
    lesson: {
        start: {
            purpose: 'How do two separate pools become one lake?',
            action: 'Drag Water level from 0.25 to 1.25. Watch the water rise in 3D and follow the dry gap between the blue pools on the map.',
            preset: { t: 0.25 },
            metric: 'Water level w',
            stops: [
                { t: 0.25, label: 'Level 0.25', notice: 'A wide strip of dry ground separates the two blue pools.' },
                { t: 0.75, label: 'Level 0.75', notice: 'The dashed line across the dry strip has grown shorter.' },
                { t: 1.25, label: 'Level 1.25', notice: 'Water fills the gap and the dashed line now spans the channel from top to bottom.' }
            ],
            example: [
                'At water level 0.25, find the top edge of the right pool on the map. Read x = 1 across and y = 0.5 up.',
                'Put those coordinates into the ground height rule. H = (1² − 1)² + 0.5² = 0.25.',
                'The ground here is exactly as high as the water, so the point lies on the shoreline.'
            ]
        },
        given: 'The terrain has height H = (x² − 1)² + y² in a dimensionless model. Both pools rise to the same level w and cover every point with H ≤ w, including the shoreline.',
        find: 'Use the changing shoreline to locate first contact, then calculate the exact level and show why no lower level works.',
        read: 'In 3D the water plane cuts the terrain at height H = w. The map looks straight down, with x across and y up in steps of 0.5. Its dark blue lines trace the same cut. Light blue fills H ≤ w. The other bands show fixed ground heights.',
        steps: [
            {
                title: 'Measure the dry gap',
                action: 'Set Water level w to 0.90. Find the horizontal dashed line through y = 0 on the map. Read its length below the map.',
                record: 'Gap width along y = 0 at w = 0.90',
                preset: { t: 0.9 }
            },
            {
                title: 'Locate the crossing',
                action: 'Raise Water level w to 1.00. Tap the map where the gap closes. Find the same mark P on the 3D terrain.',
                record: 'Coordinates of P and what the outlines do there',
                preset: { t: 1 }
            },
            {
                title: 'Check the width',
                action: 'Raise Water level w to 1.10. Find the vertical dashed line at x = 0. Read the width of the channel below the map.',
                record: 'Width along x = 0 at w = 1.10',
                preset: { t: 1.1 }
            }
        ],
        bridge: 'Any continuous path from the left pool to the right crosses x = 0. Find the smallest H on that line. To show this level works, check that the straight path between the bottoms never climbs higher.'
    },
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
                mark = mapPoint(raw)?.map(Number) ?? null;
            },
            interact(s, x, y) {
                if (x < 48 || x > 252 || y < 12 || y > 216) return;
                mark = [(x - 150) / 68, (114 - y) / 68].map(n => Number(n.toFixed(3)));
            },
            frame(s) {
                const w = s.t;
                const loops = shoreline(w);
                const starts = w === 0 ? loops.map(([xyz]) => ({ xyz, color: '#154e9a', size: 3 })) : [];
                const { caption, span } = crossing(w);
                const position = mark ? '(' + mark.join(', ') + ')' : 'Unmarked';
                return {
                    scene: {
                        box: [domain, domain, [0, 4]], axes: ['x', 'y', 'H'], aspect: [1, 1, 0.72],
                        camera: [-0.32, 0.86],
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
                        points: mark ? [...starts, { xyz: [...mark, height(...mark)], color: '#c64828', size: 5, label: 'P' }] : starts
                    },
                    metrics: [['Water level w', w.toFixed(2)], ['Mark P', position]],
                    graphic: map(loops, mark, starts, span),
                    caption: caption + (mark ? ` P is at ${position}.` : ''),
                    note: 'Tap the map to set P on both plots. Once practice is open, a new mark fills the first answer.'
                };
            }
        };
    },
    practice: [
        {
            kind: 'Measure',
            response: 'point',
            prompt: 'For H = (x² − 1)² + y², where do the two pools first touch? Mark the map or enter x, y within 0.08 of the pass.',
            method: 'Move Water level w through 0.90, 1.00 and 1.10. Follow the inner edges of the blue loops. Tapping the map fills this answer and each new tap replaces it.',
            preset: { t: 0.9 },
            placeholder: 'x, y',
            exampleAnswer: '0, 0',
            valid: mapPoint,
            check(raw) {
                const pair = mapPoint(raw);
                return pair !== null && inDisk(pair, 0.08);
            },
            hint(raw) {
                const p = mapPoint(raw);
                if (!p) return 'Trace the shrinking gap along y = 0. Tap the map there or enter two numbers from −1.5 to 1.5 separated by a comma.';
                return Math.hypot(Math.abs(p[0]) - 1, p[1]) <= 0.1
                    ? 'You found the bottom of a lake. What is the lowest point on the ridge between the lakes?'
                    : 'Follow the gap along y = 0 until its ends coincide. Read x across and y up.';
            },
            explanation: 'The inner edges meet at (0, 0). On the line x = 0 the only term that changes is y², so the lowest crossing is at y = 0.'
        },
        {
            kind: 'Calculate',
            prompt: 'For H = (x² − 1)² + y², what is the exact water level at first contact? Use the true pass even if your mark is slightly off.',
            method: 'Minimize H on x = 0 by setting the squared y term to zero. Substitute those exact coordinates, then compare the map one step below and above that level.',
            answer: 1,
            hint: 'A dry gap means the level is too low. A channel of positive width means it is too high. At first contact w equals the pass height.',
            explanation: 'H(0, y) = 1 + y² is at least 1. Along y = 0 from x = −1 to 1, the height (1 − x²)² never exceeds 1. So w = 1 connects the bottoms at a single point on the ridge.'
        },
        {
            kind: 'Explain',
            prompt: 'The basin bottoms and the pass all have zero gradient. For H = (x² − 1)² + y², which changes show that (0, 0) is a pass?',
            method: 'The gradient ∇H = (4x(x² − 1), 2y) lists the slopes along x and y. Compare H at (0.1, 0) and (0, 0.1) with H at the origin.',
            options: ['Both steps reach higher ground.', 'Both steps stay level because both slopes vanish at the origin.', 'The x step reaches lower ground and the y step reaches higher ground.'],
            answer: 2,
            hint: 'Zero slope describes the tangent at one point. Evaluate the actual heights after taking each step.',
            explanation: 'H(0.1, 0) = 0.9801 and H(0, 0.1) = 1.01. From height 1 the ground falls toward either basin and rises along the ridge. This is a saddle.'
        }
    ],
    transfer: [
        {
            kind: 'Predict',
            prompt: 'A different terrain on the same square has H = (x² − 0.8)² + (y − 0.5)². At what exact level w do its pools first meet?',
            method: 'Work on paper. The map stays fixed. Find the new bottoms by making both squares zero, then minimize H on the line between the basins where x = 0.',
            answer: 0.64,
            hint: 'The pass has moved in the y direction. Which y makes (y − 0.5)² vanish?',
            explanation: 'The bottoms move to (±√0.8, 0.5). Every crossing of x = 0 has H ≥ 0.8² = 0.64. The segment joining the bottoms reaches that maximum at (0, 0.5), so w = 0.64 works.'
        },
        {
            kind: 'Explain',
            prompt: 'For H = (x² − c)² + (y − 0.5)² with 0 < c ≤ 1, why must every continuous path between (−√c, 0.5) and (√c, 0.5) reach at least c²?',
            method: 'On paper sketch a curved path. The intermediate value theorem says each continuous coordinate takes every value between its endpoints.',
            options: ['Every path must pass through the midpoint (0, 0.5).', 'Every path crosses x = 0, where H = c² + (y − 0.5)².', 'A path that reaches c² along the straight segment forces every other path to reach the same maximum.'],
            answer: 1,
            hint: 'Can a detour avoid the midpoint? Can it avoid the entire vertical line through that point?',
            explanation: 'The x coordinate changes sign, so it must equal zero somewhere. Whatever y is at that crossing, (y − 0.5)² ≥ 0. Even a detour must climb to at least c².'
        },
        {
            kind: 'Explain',
            prompt: 'For H = (x² − c)² + (y − 0.5)² with 0 < c ≤ 1, which argument proves that w = c² connects (−√c, 0.5) and (√c, 0.5)?',
            method: 'On paper check the height at each crossing of x = 0. Then bound H along the entire route you choose.',
            options: [
                'On the segment at y = 0.5, we have 0 ≤ x² ≤ c, so (c − x²)² never exceeds c².',
                'The segment at y = 0.5 joins points of equal height, so H is constant all the way across.',
                'Take a detour through (0, 0). The first square there equals c², so water covers the crossing.'
            ],
            answer: 0,
            hint: 'Knowing the endpoint heights alone leaves the middle unchecked. At x = 0 remember to include both squares.',
            explanation: 'At y = 0.5 the second square vanishes. Between the bottoms, 0 ≤ x² ≤ c, so H = (c − x²)² ≤ c² throughout. The detour reaches c² + 0.25. The straight route attains the lowest possible maximum.'
        }
    ]
};
