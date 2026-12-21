const names = { A: 'Sphere', B: 'Cylinder', C: 'Cone' };
const layerCount = 12;
const ink = '#153044';
const teal = '#00796f';
const orange = '#c64828';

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
    if (z > -r) {
        for (const layer of layers) {
            if (trace.length) trace.push(null);
            trace.push(...ring(Math.sqrt(layer.area / Math.PI), layer.z));
        }
    }
    return {
        box: [span, span, [-r, r]], axes: ['x', 'y', 'z'], aspect: [1, 1, r / side],
        camera: [-0.97, 0.48],
        surfaces,
        lines: [
            { points: [[0, 0, -r], [0, 0, r]], color: ink, width: 1.5, dash: true },
            { points: frame, color: '#2562b9', width: 1.5 },
            { points: trace, color: teal, width: 1.4 },
            { points: radius ? ring(radius, z) : [], color: orange, width: 3 },
            { points: [[0, 0, z], [radius, 0, z]], color: ink, width: 2.5 }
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
    const bars = scan.layers.map(layer => `
        <rect x="${x(layer.z) - barWidth / 2}" width="${barWidth}" y="${y(layer.area)}" height="${162 - y(layer.area)}"
              fill="#bce5de" stroke="#fff" stroke-width="1"/>`).join('');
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
            <text x="65" y="181">r = ${radius.toFixed(2)} cm</text>
        </g>
        <text x="${chartLeft}" y="23" font-weight="600">Slice area (cm²)</text>
        <path d="M155 45h188 M155 103.5h188 M249 45v117" stroke="#c2d8db" fill="none"/>
        <text x="148" y="49" text-anchor="end">${maxArea.toFixed(1)}</text>
        <text x="148" y="166" text-anchor="end">0</text>
        ${bars}
        <path d="M155 45v117h188" stroke="${ink}" fill="none"/>
        ${reveal ? `<polyline points="${profile(r)}" stroke="${teal}" stroke-width="2" stroke-dasharray="5 4" fill="none"/>` : ''}
        <polyline points="${profile(z)}" stroke="${teal}" stroke-width="2.5" fill="none"/>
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
    intro: 'Scan each sample from bottom to top or drag along the area graph. Guess its shape before revealing the solid, then compare the estimated masses.',
    model: 'Each solid has maximum radius R and spans −R ≤ z ≤ R in cm, with the z-axis through its centre. A slice of radius r has area A = πr². For uniform density ρ, mass is ρ∫A(z) dz in grams.',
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
    clock: { max: s => 2 * s.radius, step: 0.01, speed: 0.5, label: 'Distance from base', unit: 'cm' },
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
                        ['Slice radius', radius.toFixed(2) + ' cm'],
                        ['Slice area', area(sample, r, z).toFixed(2) + ' cm²'],
                        [last ? 'Estimated total mass' : 'Est. mass scanned', scan.mass.toFixed(2) + ' g']
                    ],
                    graphic: graphic(sample, r, z, radius, scan, reveal),
                    caption: `${label} spans z = −${r} to ${r} cm. The slice at z = ${z.toFixed(2)} cm has area ${area(sample, r, z).toFixed(2)} cm². ` +
                        (last ? 'The scan covers the whole solid.' : `${Math.round(50 * t / r)}% of the height has been scanned.`),
                    note: 'Each ring and bar uses the midpoint area of one of 12 equal layers in the scanned region. Multiply their summed area by layer thickness and density to estimate mass.'
                };
            }
        };
    },
    practice: [
        {
            prompt: 'A sample extends from z = −2 to 2 cm. Its slice radii at z = −2, 0 and 2 are 2, 1 and 0 cm respectively. Which upright solid fits?',
            options: ['Sphere', 'Right circular cone', 'Right circular cylinder'], answer: 1,
            hint: 'Compare the two ends. Does the radius stay constant, taper in one direction or shrink toward both ends?',
            explanation: 'The radius decreases linearly from the circular base to a point at the top, as it does in a cone.'
        },
        {
            prompt: 'A sphere of radius 2 cm is centred at the origin. What is the area of its slice at z = 1 cm?',
            unit: 'cm²', answer: 3 * Math.PI, tolerance: 0.01,
            hint: 'In a vertical cross-section, the slice radius r and the height z form the legs of a right triangle with hypotenuse R.',
            explanation: 'Since r² + z² = R², the slice area is π(R² − z²) within the sphere. At z = 1 cm this gives 3π cm².'
        },
        {
            prompt: 'A sphere has radius 2 cm and uniform density 1.5 g/cm³. Integrate its slice areas from z = −2 to 2. What is its exact mass to the nearest 0.01 g?',
            unit: 'g', answer: 16 * Math.PI, tolerance: 0.01,
            hint: 'Integrate π(4 − z²) across both halves, then multiply the volume by density. The scanner uses approximate layers.',
            explanation: 'The volume is π[4z − z³/3] from −2 to 2, or 32π/3 cm³. Multiplying by 1.5 g/cm³ gives 16π g, about 50.27 g.'
        }
    ],
    transfer: [
        {
            prompt: 'A sphere’s radius increases from 2 cm to 3 cm at unchanged uniform density. What is the ratio of new mass to old mass?',
            answer: 27 / 8, tolerance: 0.001,
            hint: 'Both the slice areas and the thickness of corresponding layers change. Which factor accounts for the thickness?',
            explanation: 'Each area scales by (3/2)² and each layer thickness by 3/2. The mass ratio is (3/2)³ = 27/8.'
        },
        {
            prompt: 'A cylinder and a cone have the same base radius, height and uniform density. Why does the cone have one third of the cylinder’s mass?',
            options: ['Radius decreases linearly, so the mean area is half the base area.', 'The cone has a smaller density near its tip.', 'At fractional height u the area scales as (1 − u)², whose integral from 0 to 1 is 1/3.'],
            answer: 2,
            hint: 'Area depends on the square of the radius. Average the area over the height.',
            explanation: 'At height u measured as a fraction of the total height, the cone radius is R(1 − u). Integrating the area ratio (1 − u)² gives 1/3. The density cancels.'
        }
    ]
};
