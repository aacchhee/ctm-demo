import { numeric } from './answers.js';

const names = { A: 'Sphere', B: 'Cylinder', C: 'Cone' };
const layerCount = 12;
const focusIndex = 3;
const violet = '#743a99';
const ink = '#153044';
const teal = '#00796f';
const orange = '#c64828';
const azimuth = -0.97;

export function sliceRadius(sample, r, z) {
    if (z < -r || z > r) return 0;
    if (sample === 'A') return Math.sqrt(Math.max(0, r * r - z * z));
    if (sample === 'B') return r;
    return (r - z) / 2;
}

export function area(sample, r, z) {
    return Math.PI * sliceRadius(sample, r, z) ** 2;
}

// The measured region extends from the base (z = −R) through depth d.
// Every drawn bar is the area used in the mass estimate for that layer.
export function scanLayers(sample, r, d, density) {
    const dz = d / layerCount;
    const layers = Array.from({ length: layerCount }, (_, i) => {
        const z = -r + (i + 0.5) * dz;
        return { z, area: area(sample, r, z) };
    });
    const mass = density * dz * layers.reduce((sum, layer) => sum + layer.area, 0);
    return { layers, mass, dz };
}

function layerNote({ layers, dz }) {
    if (!dz) return 'Move Distance from base to build 12 equal layers. Each ring and bar uses the area halfway through a layer.';
    const { area, z } = layers[focusIndex];
    return `The purple ring and outlined bar show layer ${focusIndex + 1}. Its midpoint at z ≈ ${z.toFixed(3)} cm gives ${area.toFixed(2)} cm². ` +
        `With width d/12 ≈ ${+dz.toFixed(5)} cm, this layer contributes about ${(area * dz).toFixed(3)} cm³. The scanner uses unrounded values.`;
}

function ring(radius, z) {
    return Array.from({ length: 49 }, (_, i) => {
        const u = 2 * Math.PI * i / 48;
        return [radius * Math.cos(u), radius * Math.sin(u), z];
    });
}

function disk(radius, z, key, color, opacity) {
    return {
        key,
        parents: [
            (u, v) => v * Math.cos(u), (u, v) => v * Math.sin(u), () => z,
            [0, 2 * Math.PI], [0, radius]
        ],
        attrs: { colorMap: color, fillOpacity: opacity, resolution: [48, 2], wire: { visible: false } }
    };
}

function specimen(sample, r) {
    const sphere = sample === 'A';
    const z = (u, v) => sphere ? r * Math.sin(v) : v;
    const radius = v => sphere ? r * Math.cos(v) : sliceRadius(sample, r, v);
    const key = sample + '-' + r;
    const surfaces = [{
        key,
        parents: [
            (u, v) => radius(v) * Math.cos(u), (u, v) => radius(v) * Math.sin(u), z,
            [0, 2 * Math.PI], sphere ? [-Math.PI / 2, Math.PI / 2] : [-r, r]
        ],
        attrs: {
            colorMap: '#3ab5a1', fillOpacity: 0.38, resolution: [48, 32],
            seam: { u: 'periodic', v: 'none' }, wire: { visible: true, lines: 12, strength: 0.2 }
        }
    }];
    if (!sphere) surfaces.push(disk(r, -r, 'base-' + key, '#3ab5a1', 0.3));
    if (sample === 'B') surfaces.push(disk(r, r, 'top-' + key, '#3ab5a1', 0.3));
    return surfaces;
}

function scene(sample, r, z, radius, layers, reveal) {
    const side = 1.12 * r;
    const span = [-side, side];
    const frame = [[-side, -side, z], [side, -side, z], [side, side, z], [-side, side, z], [-side, -side, z]];
    const surfaces = reveal ? specimen(sample, r) : [];
    surfaces.push({
        key: 'scanner-' + r + '-' + z,
        parents: [() => z, span, span],
        attrs: { colorMap: '#7cb5fc', resolution: 2, fillOpacity: 0.22, wire: { visible: false } }
    });
    if (radius > 0) surfaces.push(disk(radius, z, 'slice-' + radius + '-' + z, '#ef9c52', 0.88));
    const trace = [];
    const focus = z > -r ? layers[focusIndex] : null;
    if (z > -r) {
        for (const layer of layers) {
            if (layer === focus) continue;
            if (trace.length) trace.push(null);
            trace.push(...ring(Math.sqrt(layer.area / Math.PI), layer.z));
        }
    }
    // Pick a radius parallel to the screen in the initial view. This keeps
    // the right angle visible and matches the radius drawn in the top view.
    const section = [[0, 0, z], [radius * Math.cos(azimuth), radius * Math.sin(azimuth), z]];
    const triangle = reveal && sample === 'A' && z !== 0 && radius > 0;
    return {
        box: [span, span, [-r, r]], axes: ['x', 'y', 'z'], aspect: [1, 1, r / side],
        camera: [azimuth, 0.48],
        surfaces,
        lines: [
            { points: [[0, 0, -r], [0, 0, r]], color: ink, width: 1.5, dash: true },
            { points: frame, color: '#2562b9', width: 1.5 },
            { points: trace, color: teal, width: 1.4 },
            { points: focus ? ring(Math.sqrt(focus.area / Math.PI), focus.z) : [], color: violet, width: 3 },
            // The rim and the radius lie in the slice, so the slice cannot cover them.
            { points: radius ? ring(radius, z) : [], color: orange, width: 3, cover: false },
            { points: triangle ? [[0, 0, 0], ...section, [0, 0, 0]] : [], color: ink, width: 2.5 },
            { points: section, color: ink, width: 2.5, cover: false }
        ],
        points: [{ xyz: [0, 0, z], color: ink, size: 3 }]
    };
}

const chartLeft = 155;
const chartWidth = 188;

// The prediction gives three known measurements. Keep the specimen and
// the rest of the area profile hidden until the learner starts scanning.
function preview() {
    const observations = [-1, 0, 1].map(z => ({ z, area: area('A', 2, z) }));
    const disks = observations.map(({ z, area }, i) => `
        <g transform="translate(${60 + 120 * i} 102)">
            <circle r="51" fill="#f4f9ff" stroke="#2562b9" stroke-dasharray="4 4"/>
            <circle r="${51 * Math.sqrt(area / Math.PI) / 2}" fill="${z ? '#bce5de' : '#fbd0a8'}"
                    stroke="${z ? teal : orange}" stroke-width="2.5"/>
            <text y="78">z = ${z} cm</text>
        </g>`).join('');
    return {
        scene: scene('A', 2, 0, 2, observations.filter(o => o.z !== 0), false),
        graphic: `<svg viewBox="0 0 360 215" role="img" aria-label="Top views of three measured slices of sample A" font-family="system-ui,sans-serif" font-size="14" fill="${ink}" text-anchor="middle">
            <text x="180" y="25" font-weight="600">Three circular slices</text>
            ${disks}
        </svg>`,
        caption: 'Sample A spans −2 to 2 cm. The two outer slices have equal area. The middle slice is larger.',
        metrics: []
    };
}

function graphic(sample, r, z, radius, scan, reveal) {
    const x = height => chartLeft + chartWidth * (1 + height / r) / 2;
    const maxArea = Math.PI * r ** 2;
    const y = a => 162 - 117 * a / maxArea;
    const barWidth = chartWidth * scan.dz / (2 * r);
    const focus = scan.dz ? scan.layers[focusIndex] : null;
    const bars = scan.layers.map(layer => `
        <rect x="${x(layer.z) - barWidth / 2}" width="${barWidth}" y="${y(layer.area)}" height="${162 - y(layer.area)}"
              fill="#bce5de" stroke="${layer === focus ? violet : '#fff'}" stroke-width="${layer === focus ? 2.5 : 1}"/>`).join('');
    const profile = end => Array.from({ length: 65 }, (_, i) => {
        const h = -r + (end + r) * i / 64;
        return x(h).toFixed(2) + ',' + y(area(sample, r, h)).toFixed(2);
    }).join(' ');
    const size = 52 * radius / r;
    return `<svg viewBox="0 0 360 215" role="img" aria-label="Top view of current circular section and graph of slice area against height. Drag along the graph or use the scanner control." font-family="system-ui,sans-serif" font-size="13" fill="${ink}">
        <g text-anchor="middle">
            <text x="65" y="23" font-weight="600">Top view</text>
            <circle cx="65" cy="101" r="52" fill="#f4f9ff" stroke="#2562b9" stroke-dasharray="4 4"/>
            <circle cx="65" cy="101" r="${size}" fill="#fbd0a8" stroke="${orange}" stroke-width="2.5"/>
            <path d="M65 101h${size}" stroke="${ink}" stroke-width="2"/>
            <circle cx="65" cy="101" r="2.7" fill="${ink}"/>
            <text x="65" y="181">r = ${radius.toFixed(3)} cm</text>
        </g>
        <text x="${chartLeft}" y="23" font-weight="600">Slice area (cm²)</text>
        ${focus ? `<text x="343" y="23" text-anchor="end" fill="${violet}" font-weight="600">Layer ${focusIndex + 1}</text>` : ''}
        <path d="M155 45h188 M155 103.5h188 M249 45v117" stroke="#c2d8db" fill="none"/>
        <text x="148" y="49" text-anchor="end">${maxArea.toFixed(2)}</text>
        <text x="148" y="166" text-anchor="end">0</text>
        ${bars}
        <path d="M155 45v117h188" stroke="${ink}" fill="none"/>
        ${reveal ? `<polyline points="${profile(r)}" stroke="${teal}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>` : ''}
        <polyline points="${profile(z)}" stroke="${teal}" stroke-width="2.5" fill="none"/>
        ${focus ? `<circle cx="${x(focus.z)}" cy="${y(focus.area)}" r="3.5" fill="${violet}" stroke="#fff" stroke-width="1"/>` : ''}
        <path d="M${x(z)} 45v117" stroke="${orange}" stroke-width="2"/>
        <circle cx="${x(z)}" cy="${y(area(sample, r, z))}" r="4" fill="${orange}" stroke="#fff" stroke-width="1.5"/>
        <g text-anchor="middle">
            <text x="155" y="181">−${r}</text><text x="249" y="181">0</text><text x="343" y="181">${r}</text>
            <text x="249" y="204">Height z (cm)</text>
        </g>
        <rect x="155" y="37" width="188" height="148" fill="transparent" cursor="ew-resize"/>
    </svg>`;
}

export default {
    id: 'scan',
    title: 'Mystery Scan',
    question: 'Can you identify a solid and weigh it using only circular slices?',
    lesson: {
        start: {
            purpose: 'Where is the hidden object widest?',
            action: 'Drag Distance from base to 3 cm. Watch the orange slice and the dot on the area graph.',
            preset: { sample: 'A', radius: 2, density: 1, display: 'scan', t: 1 },
            metric: 'Slice area',
            stops: [
                { t: 1, label: '1 cm', notice: 'Below the middle, the orange circle fits inside the dashed rim in Top view.' },
                { t: 2, label: '2 cm', notice: 'At the middle the circle fills the rim and the dot reaches its highest point.' },
                { t: 3, label: '3 cm', notice: 'Above the middle, the slice has the same area as at 1 cm.' }
            ],
            example: [
                'In the 3 cm scan from the last step, the purple bar shows an area of 5.84 cm² halfway through layer 4.',
                'The 12 layers are each 3 ÷ 12 = 0.25 cm thick. Multiply area by thickness to estimate the volume of layer 4 as 5.84 × 0.25 = 1.46 cm³.',
                'At 2 grams per cubic centimetre, this layer weighs about 2.92 g. The scanner adds estimates like this for all 12 layers.'
            ]
        },
        given: 'Each upright solid is a sphere, cylinder or cone with maximum radius R, height 2R and uniform density ρ. Sample A starts with R = 2 cm and ρ = 1 g/cm³.',
        find: 'Use circular slices to identify the shape, then compare a 12-layer mass estimate with the mass in grams from the area integral.',
        read: 'Move Distance from base d or drag along the chart. Match the orange disk in 3D to its top view and the orange dot. Read height z = d − R across (cm) and area up (cm²). Each ring and bar uses one layer’s midpoint. Reveal solid adds the dashed curve ahead. Both scales change with R.',
        steps: [
            {
                title: 'Find the centre slice',
                action: 'Use a smaller Sample A with radius 1.5 cm and density 2 g/cm³. In Slices only, move Distance from base to 1.5 cm. Read the height and area at the orange dot.',
                record: 'Height z (cm) and central area (cm²)',
                preset: { sample: 'A', radius: 1.5, density: 2, display: 'scan', t: 1.5 }
            },
            {
                title: 'Trace a radius',
                action: 'Choose Reveal solid and move to 2.5 cm. Follow the dark triangle from the sphere centre up to the slice, out to its rim and back.',
                record: 'Height z (cm) and how much area the slice lost since the centre (cm²)',
                preset: { sample: 'A', radius: 1.5, density: 2, display: 'solid', t: 2.5 }
            },
            {
                title: 'Weigh the full stack',
                action: 'Return to Slices only and move to 3 cm. Read Estimated total mass. Match the purple ring to the outlined bar to see one layer of that total.',
                record: 'Top area (cm²) and mass estimate (g). After the worked example, compare the estimate with the integral.',
                preset: { sample: 'A', radius: 1.5, density: 2, display: 'scan', t: 3 }
            }
        ],
        bridge: 'The triangle has legs r and |z| and hypotenuse R, so r² = R² − z². Each bar estimates volume as midpoint area πr² times thickness d/12. Integrating the curve gives whole-sphere mass ρπ[R²z − z³/3] from −R to R. For R = 1.5 cm and ρ = 2 g/cm³, subtract the bottom value −2.25 from the top value 2.25, then multiply by 2π.'
    },
    model: 'The solid spans −R ≤ z ≤ R in cm, with z = 0 halfway up. Each disk of radius r has area A(z) = πr². The scanner splits the scanned distance into 12 equal layers and multiplies their estimated total volume by density ρ. In the limit of thin layers the exact mass is ρ∫A(z) dz, in grams.',
    prediction: {
        result: 'Sample A is a sphere. Equal slices above and below the centre rule out the cone. The changing area rules out the cylinder.',
        prompt: 'Sample A has equal slice areas 1 cm above and below its middle. Both are smaller than the middle slice. Which upright solid fits?',
        options: ['A right circular cone', 'A right circular cylinder', 'A sphere']
    },
    controls: [
        {
            key: 'sample', label: 'Specimen', value: 'A',
            options: ['A', 'B', 'C'].map(value => ({ label: 'Sample ' + value, value }))
        },
        { key: 'radius', label: 'Maximum radius R', min: 1, max: 4, step: 0.5, value: 2, unit: 'cm' },
        { key: 'density', label: 'Density ρ', min: 0.5, max: 5, step: 0.1, value: 1, unit: 'g/cm³' },
        {
            key: 'display', label: 'View', value: 'scan',
            options: [{ label: 'Slices only', value: 'scan' }, { label: 'Reveal solid', value: 'solid' }]
        }
    ],
    clock: { max: s => 2 * s.radius, step: 0.01, speed: 0.5, label: 'Distance from base d = z + R', unit: 'cm' },
    create() {
        return {
            change(s, key, previous) {
                if (key === 'sample') {
                    s.t = 0;
                    s.display = 'scan';
                }
                if (key === 'radius') s.t = Number((previous.t * s.radius / previous.radius).toFixed(2));
            },
            interact(s, x, y) {
                if (x < chartLeft || x > chartLeft + chartWidth || y < 37 || y > 185) return;
                s.t = Number((2 * s.radius * (x - chartLeft) / chartWidth).toFixed(2));
            },
            frame(s) {
                if (s.predicted === false) return preview();
                const { sample, radius: r, density, t } = s;
                const reveal = s.display === 'solid';
                const z = t - r;
                const radius = sliceRadius(sample, r, z);
                const scan = scanLayers(sample, r, t, density);
                const last = t === 2 * r;
                const label = reveal ? names[sample] : 'Sample ' + sample;
                return {
                    scene: scene(sample, r, z, radius, scan.layers, reveal),
                    metrics: [
                        ['Height z', z.toFixed(2) + ' cm'],
                        ['Slice radius', radius.toFixed(3) + ' cm'],
                        ['Slice area', area(sample, r, z).toFixed(2) + ' cm²'],
                        [last ? 'Estimated total mass' : 'Est. mass scanned', scan.mass.toFixed(2) + ' g']
                    ],
                    graphic: graphic(sample, r, z, radius, scan, reveal),
                    caption: `${label} spans z = −${r} to ${r} cm. At d = ${t.toFixed(2)} cm, z = ${z.toFixed(2)} cm and the slice area is ${area(sample, r, z).toFixed(2)} cm². ` +
                        (last ? 'The scan covers the whole solid.' : `${+(50 * t / r).toFixed(1)}% of the height has been scanned.`),
                    note: layerNote(scan)
                };
            }
        };
    },
    practice: [
        {
            kind: 'Read',
            prompt: 'Which shape and change in slice size fit Sample C at R = 2 cm?',
            method: 'Choose Sample C and Slices only. Before revealing the solid, record Slice radius and Slice area at Distance from base 0, 2 and 4 cm. These are the base, middle and top.',
            preset: { sample: 'C', radius: 2, display: 'scan', t: 0 },
            options: ['Sphere with equal ends and a wider middle', 'Cone with half the base radius at the middle', 'Cylinder with constant radius', 'Cone with half the base area at the middle'],
            answer: 1,
            hint: 'Compare the two ends first. How does the middle radius compare with the base radius?',
            explanation: 'The three radii are 2, 1 and 0 cm. Only the cone tapers this way. Halfway up, the radius has halved and the area has fallen from 4π to π cm².'
        },
        {
            kind: 'Calculate',
            prompt: 'For the sphere in Sample A with R = 2 cm, how much area does the slice lose from z = 0 to z = 1 cm? Enter a positive difference.',
            method: 'Use π(R² − z²) at both heights and subtract. Check against Slice area at Distance from base d = z + R, first 2 cm then 3 cm.',
            preset: { sample: 'A', radius: 2, display: 'solid', t: 2 },
            unit: 'cm²', answer: Math.PI, tolerance: 0.01,
            hint: 'The smaller disk has r² = 2² − 1². Subtract its area from the centre area and round only at the end.',
            explanation: 'At the centre the area is 4π cm². One centimetre higher it is 3π cm². The loss is π cm², about 3.14 cm². The rounded readings give 12.57 − 9.42 = 3.15 cm².'
        },
        {
            kind: 'Calculate',
            prompt: 'What mass does the integral give for the sphere in Sample A at R = 2 cm and ρ = 1.5 g/cm³? Enter the exact value or round to the nearest 0.01 g.',
            method: 'Set Distance from base to 4 cm and record the 12-bar estimate separately. For the curve, evaluate 1.5π[4z − z³/3] from −2 to 2. Decide whether the estimate is high or low.',
            preset: { sample: 'A', radius: 2, density: 1.5, display: 'scan', t: 4 },
            unit: 'g', answer: 16 * Math.PI, tolerance: 0.005,
            hint(raw) {
                return numeric(raw, 50.44, 0.005)
                    ? 'That is the estimate from 12 midpoint bars. For the curve, subtract the value of 4z − z³/3 at −2 from its value at 2, then multiply by 1.5π.'
                    : 'The lower endpoint gives a negative value. Subtract it to include both halves, multiply by 1.5π and round only at the end.';
            },
            explanation: 'Volume = π[16/3 − (−16/3)] = 32π/3 cm³. At 1.5 g/cm³ the mass is 16π g ≈ 50.27 g. The 50.44 g estimate is about 0.17 g high. The curve bends down, so the midpoint area exceeds the average area in each layer.'
        }
    ],
    transfer: [
        {
            kind: 'Predict',
            prompt: 'Two spheres of the same uniform density have radii 4 cm and 6 cm. What is the exact ratio of the larger mass to the smaller mass?',
            method: 'On paper, sketch both spheres with the same number of layers. Write the scale factors for corresponding disk areas and layer thicknesses before combining them.',
            answer: 27 / 8,
            hint: 'At the same fraction of the height, each disk radius grows by 6/4. How do its area and the distance between disks change?',
            explanation: 'Areas scale by (6/4)² and thickness by 6/4. The density cancels, so the mass ratio is (3/2)³ = 27/8. To check the scaling, compare full scans at R = 2 and 3 cm with the same density.'
        },
        {
            kind: 'Explain',
            prompt: 'A cone and cylinder have the same base radius, height and uniform density. What are the cone-to-cylinder ratios of slice area halfway up and total mass?',
            method: 'On paper, let u run from 0 at the base to 1 at the top. The cone radius is R(1 − u). Divide the disk areas at u = 1/2, then integrate their ratio from 0 to 1.',
            options: ['Area 1/2 and mass 1/3', 'Area 1/4 and mass 1/2', 'Area 1/4 and mass 1/3', 'Area 1/2 and mass 1/2'],
            answer: 2,
            hint: 'Square the radius ratio to get the area ratio. To integrate it, expand the square and use the antiderivative u³/3 for u².',
            explanation: 'At u = 1/2 the cone has half the radius and one quarter of the area. The cylinder area is constant, so the mass ratio is the mean of (1 − u)². Evaluating u − u² + u³/3 from 0 to 1 gives 1/3.'
        }
    ]
};
