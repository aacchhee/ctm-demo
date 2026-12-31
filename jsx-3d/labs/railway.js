const TURN = 2 * Math.PI;
const RADIUS = 2;
const HALF_WIDTH = 0.69;
const RAIL_WIDTH = 0.25;
const INK = "#153044";
const TEAL = "#00796f";
const ORANGE = "#c64828";
const PURPLE = "#7345b3";
const REFERENCE = "#5b7788";

export function ribbonPoint(u, v, twists) {
    const halfTwist = twists * u / 2;
    const radial = RADIUS + v * Math.cos(halfTwist);
    return [radial * Math.cos(u), radial * Math.sin(u), v * Math.sin(halfTwist)];
}

export function transportedNormal(u, twists) {
    const halfTwist = twists * u / 2;
    return [
        -Math.sin(halfTwist) * Math.cos(u),
        -Math.sin(halfTwist) * Math.sin(u),
        Math.cos(halfTwist)
    ];
}

function coordinatePath(v, twists) {
    return Array.from({ length: 121 }, (_, i) => ribbonPoint(i * TURN / 120, v, twists));
}

function buildRibbon(twists) {
    const sleepers = [];
    for (let i = 0; i < 40; i++) {
        const u = i * TURN / 40;
        sleepers.push(ribbonPoint(u, -0.34, twists), ribbonPoint(u, 0.34, twists), null);
    }
    // The parameters after x, y and z tell where each point lies on the ribbon.
    const ends = [-HALF_WIDTH, HALF_WIDTH].map(v =>
        coordinatePath(v, twists).map((point, i) => [...point, i * TURN / 120, v]));
    const edges = twists ? [[...ends[0], ...ends[1]]] : ends;
    return {
        surface: {
            parents: [
                (u, v) => ribbonPoint(u, v, twists)[0],
                (u, v) => ribbonPoint(u, v, twists)[1],
                (u, v) => ribbonPoint(u, v, twists)[2],
                [0, TURN], [-HALF_WIDTH, HALF_WIDTH]
            ],
            attrs: {
                resolution: [60, 12],
                colorMap: "#8dc7c5",
                fillOpacity: 0.86,
                seam: { u: twists ? "flip" : "periodic", v: "none" },
                wire: { visible: false },
                wireframe: { strokeColor: "#5b9599", strokeWidth: 0.8, lines: 16 }
            },
            key: `railway-${twists}`
        },
        lines: [
            ...edges.map(points => ({ points, color: TEAL, width: 2, edgeOf: 0 })),
            { points: sleepers, color: "#578388", width: 0.9 },
            { points: coordinatePath(-RAIL_WIDTH, twists), color: INK, width: 1.55 },
            { points: coordinatePath(RAIL_WIDTH, twists), color: INK, width: 1.55 }
        ]
    };
}

const RIBBONS = [buildRibbon(0), buildRibbon(1)];

function cartAt(u, twists) {
    const centre = ribbonPoint(u, 0, twists);
    const tangent = [-Math.sin(u), Math.cos(u), 0];
    const across = ribbonPoint(u, 1, twists).map((coordinate, i) => coordinate - centre[i]);
    const normal = transportedNormal(u, twists);
    const position = (width, length, height) => centre.map((coordinate, i) =>
        coordinate + width * across[i] + length * tangent[i] + height * normal[i]);
    const wheels = [[-0.25, -0.16], [0.25, -0.16], [-0.25, 0.16], [0.25, 0.16]];
    const top = [[-0.26, -0.2], [0.26, -0.2], [0.26, 0.2], [-0.26, 0.2], [-0.26, -0.2]];
    return {
        lines: [
            { points: top.map(([x, y]) => position(x, y, 0.14)), color: INK, width: 3 },
            { points: [position(0, -0.2, 0.14), position(0, 0.2, 0.14)], color: INK, width: 3 }
        ],
        points: [
            ...wheels.map(([x, y]) => ({ xyz: position(x, y, 0.05), color: INK, size: 2.2 })),
            { xyz: ribbonPoint(u, RAIL_WIDTH, twists), color: PURPLE, size: 5 }
        ],
        marker: { from: position(0, 0, 0.13), to: position(0, 0, 0.96), color: ORANGE, width: 4 }
    };
}

const PLOT = { left: 54, right: 329, top: 110, bottom: 182 };
const lapsX = laps => PLOT.left + laps * (PLOT.right - PLOT.left) / 2;
const normalY = z => (PLOT.top + PLOT.bottom - z * (PLOT.bottom - PLOT.top)) / 2;
const CUT_X = 64;
const CUT_WIDTH = 252;
const cutY = v => 46 - 50 * v;

function splitRibbonMap(laps, twists, rail) {
    const trackLaps = laps % 1;
    const currentX = CUT_X + CUT_WIDTH * trackLaps;
    const top = cutY(HALF_WIDTH);
    const bottom = cutY(-HALF_WIDTH);
    const upper = cutY(RAIL_WIDTH);
    const lower = cutY(-RAIL_WIDTH);
    const dot = Math.cos(Math.PI * twists * laps);
    const grid = [1, 0, -1].map(z => `<line x1="${PLOT.left}" y1="${normalY(z)}" x2="${PLOT.right}" y2="${normalY(z)}"
        stroke="${z === 0 ? "#a6bcc2" : "#d3e2e5"}"/>`).join("");
    const steps = Math.max(1, Math.ceil(laps * 48));
    const history = Array.from({ length: steps + 1 }, (_, i) => {
        const at = laps * i / steps;
        return `${lapsX(at).toFixed(2)},${normalY(Math.cos(Math.PI * twists * at)).toFixed(2)}`;
    }).join(" ");
    return `<svg viewBox="0 0 360 225" role="img" aria-label="Cut ribbon with A above B on the left and ${twists ? "B above A" : "A above B"} on the right. The graph shows the dot product of the current and starting arrows against laps."
        style="font-family:system-ui,sans-serif;font-size:14px" fill="${INK}">
        <rect x="${CUT_X}" y="${top}" width="${CUT_WIDTH}" height="${bottom - top}" fill="#e7f3f2"/>
        <path d="M${CUT_X},${top}h${CUT_WIDTH}M${CUT_X},${bottom}h${CUT_WIDTH}" stroke="${TEAL}" stroke-width="1.3"/>
        <path d="M${CUT_X},${top}V${bottom}M${CUT_X + CUT_WIDTH},${top}V${bottom}" stroke="${INK}" stroke-dasharray="3 3"/>
        <path d="M${CUT_X},46h${CUT_WIDTH}" stroke="#6a9196" stroke-width="1.3"/>
        <path d="M${CUT_X},${upper}h${CUT_WIDTH}M${CUT_X},${lower}h${CUT_WIDTH}" stroke="${INK}" stroke-width="1.4"/>
        <path d="M${CUT_X},${upper}h${CUT_WIDTH * Math.min(laps, 1)}
            M${CUT_X},${lower}h${twists * CUT_WIDTH * Math.max(0, laps - 1)}" stroke="${PURPLE}" stroke-width="3"/>
        <circle cx="${currentX}" cy="46" r="4.5" fill="white" stroke="${ORANGE}" stroke-width="2"/>
        <circle data-rail="" cx="${currentX}" cy="${cutY(rail)}" r="5.5" fill="${PURPLE}" stroke="white" stroke-width="1.5"/>
        <g text-anchor="middle" font-size="12">
            <text x="43" y="${upper + 4}">+v</text><text x="337" y="${upper + 4}">+v</text>
            <text x="43" y="50">0</text><text x="337" y="50">0</text>
            <text x="43" y="${lower + 4}">−v</text><text x="337" y="${lower + 4}">−v</text>
        </g>
        <g text-anchor="middle" font-weight="600">
            <text x="50" y="${top + 4}">A</text><text x="50" y="${bottom + 4}">B</text>
            <text x="330" y="${top + 4}">${twists ? "B" : "A"}</text>
            <text x="330" y="${bottom + 4}">${twists ? "A" : "B"}</text>
        </g>
        <text x="${PLOT.left}" y="98" font-weight="600">Normal · starting normal</text>
        <rect x="${PLOT.left}" y="${PLOT.top}" width="${PLOT.right - PLOT.left}" height="${PLOT.bottom - PLOT.top}" fill="#f3f9fa" stroke="#a5bec4"/>
        ${grid}
        <line x1="${lapsX(1)}" y1="${PLOT.top}" x2="${lapsX(1)}" y2="${PLOT.bottom}" stroke="#d3e2e5"/>
        <polyline points="${history}" fill="none" stroke="${ORANGE}" stroke-width="2.5"/>
        <circle cx="${lapsX(laps)}" cy="${normalY(dot)}" r="5.5" fill="${ORANGE}" stroke="white" stroke-width="1.7"/>
        <g text-anchor="end">
            <text x="46" y="${normalY(1) + 4}">+1</text>
            <text x="46" y="${normalY(0) + 4}">0</text>
            <text x="46" y="${normalY(-1) + 4}">−1</text>
        </g>
        <g text-anchor="middle">
            <text x="${lapsX(0)}" y="200">0</text>
            <text x="${lapsX(1)}" y="200">1</text>
            <text x="${lapsX(2)}" y="200">2</text>
            <text x="${lapsX(1)}" y="220" font-weight="600">Laps</text>
        </g>
    </svg>`;
}

function trackAngle(laps) {
    if (laps === 0) return "0 rad";
    return `${laps === 0.5 ? "" : Number((2 * laps).toFixed(2))}π rad`;
}

const START_MARKER = { from: [RADIUS, 0, 0], to: [RADIUS, 0, 1.02], color: REFERENCE, width: 2.5 };

export default {
    id: "railway",
    title: "One-Sided Railway",
    question: "Does returning to the same point on a track restore an upright marker?",
    lesson: {
        start: {
            purpose: "How does a twist turn the cart’s arrow?",
            action: "Drag Distance around track to 0.75 laps. Match the arrow’s tilt to the dot on the lower graph.",
            preset: {ribbon: "mobius", t: 0},
            metric: "Normal · starting normal",
            stops: [
                {t: 0, label: "0 laps", notice: "The arrow points straight up and the dot starts at the top of the graph."},
                {t: 0.25, label: "0.25 laps", notice: "The arrow still points partly up, so the dot is above the zero line."},
                {t: 0.75, label: "0.75 laps", notice: "The arrow now points partly down and the dot has dropped below zero."}
            ],
            example: [
                "At a quarter lap on the twisted track the graph reads about +0.707. The graph measures how much the orange arrow points up.",
                "The track twists through 180° in one lap. A quarter of that is 180° ÷ 4 = 45° from upright.",
                "For an arrow of length 1, the upward part is cos(45°) ≈ 0.707. That is the dot product with the upright arrow."
            ]
        },
        given: "A cart follows the centre of a ribbon with one half twist (Möbius strip) or none (ring). Its orange arrow starts upright and stays perpendicular to the ribbon.",
        find: "Use the seam and the graph to find the first lap when the cart returns to its start with the arrow upright on each track.",
        read: "The gray arrow marks the starting direction in 3D. On the cut ribbon, v is signed distance from the centreline, positive above it. Follow the purple rail dot beside the cart. The graph plots laps horizontally and the arrows’ dot product vertically. Read +1 for aligned, 0 for perpendicular and −1 for opposite.",
        steps: [
            {
                title: "Read a half lap",
                action: "Choose Möbius strip and move to 0.50 laps. Compare the orange arrow with the fixed gray arrow. Read the orange dot on the lower graph.",
                record: "Arrow direction and dot product at 0.50 laps",
                preset: {ribbon: "mobius", t: 0.5}
            },
            {
                title: "Cross the seam twice",
                action: "Keep the Möbius strip. Stop at 1 lap, then 2 laps. Match A to A on the flat ribbon and follow the purple dot across the join.",
                record: "At each stop, which rail (+v or −v) holds the dot? Where is the cart and what does the lower graph read?",
                preset: {ribbon: "mobius", t: 1}
            },
            {
                title: "Remove the twist",
                action: "Change Track to Ring. At 1 lap check the purple dot and the arrows. Move back to 0.50 laps and forward to 2 laps to compare the graph.",
                record: "Rail sign at 1 lap and dot products at all three stops",
                preset: {ribbon: "ring", t: 1}
            }
        ],
        bridge: "For L laps the track angle is u = 2πL radians. With k evenly distributed half twists the arrow turns through ku/2 from upright in the vertical plane across the track. Its dot product with the starting arrow is cos(kπL). Check whole laps for the cart’s return and +1 for the arrow’s return."
    },
    model: "A normal is an arrow perpendicular to the surface. Use arrows of length 1 so their dot product equals the cosine of the angle between them. At the seam, a point on the centreline has v = 0 whichever way the ends join. Follow a point away from the centre to detect a reversal.",
    prediction: {
        result: "At one lap on the Möbius strip the graph reaches −1. The cart is back at the seam with the orange marker pointing down, opposite the gray arrow.",
        prompt: "The marker starts upright on the Möbius track. Which way will it point after exactly one lap?",
        options: ["Upward", "Downward", "Horizontally"]
    },
    controls: [
        {
            key: "ribbon", label: "Track",
            options: [
                { label: "Möbius strip · one half twist", value: "mobius" },
                { label: "Ring · no twist", value: "ring" }
            ],
            value: "mobius"
        }
    ],
    clock: { max: 2, step: 0.01, speed: 0.17, unit: "laps", label: "Distance around track" },
    create() {
        return {
            change(s, key) {
                if (key === "ribbon") s.t = 0;
            },
            frame(s) {
                const twists = s.ribbon === "mobius" ? 1 : 0;
                const u = s.t * TURN;
                const cart = cartAt(u, twists);
                const dot = transportedNormal(u, twists)[2];
                const ribbon = RIBBONS[twists];
                // Unroll each lap onto the same cut. A half twist reverses
                // the cross-track coordinate at every seam crossing.
                const rail = twists && Math.floor(s.t) % 2 ? -RAIL_WIDTH : RAIL_WIDTH;
                return {
                    scene: {
                        box: [[-3.15, 3.15], [-3.15, 3.15], [-1.15, 1.15]],
                        aspect: [1, 1, 0.37],
                        camera: [0.72, 0.53],
                        axes: false,
                        floor: false,
                        round: true,
                        surfaces: [ribbon.surface],
                        lines: [...ribbon.lines, ...cart.lines],
                        points: cart.points,
                        arrows: s.t > 0 ? [START_MARKER, cart.marker] : [cart.marker]
                    },
                    metrics: [
                        ["Laps travelled", s.t.toFixed(2)],
                        ["Normal · starting normal", (Math.abs(dot) < 0.0005 ? 0 : dot).toFixed(3)],
                        ["Track angle u", trackAngle(s.t)]
                    ],
                    graphic: splitRibbonMap(s.t, twists, rail),
                    caption: `The orange circle follows the centreline. The purple dot is on the ${rail > 0 ? "+v" : "−v"} rail of the cut ribbon. Match letters across the seam.`,
                    note: "Select a lap on the lower graph to move the cart. Aligned arrows overlap at the seam. Changing Track resets the distance to zero."
                };
            },
            interact(s, x, y) {
                if (x < PLOT.left || x > PLOT.right || y < PLOT.top || y > PLOT.bottom) return;
                s.t = Math.round(200 * (x - PLOT.left) / (PLOT.right - PLOT.left)) / 100;
            }
        };
    },
    practice: [
        {
            kind: "Explain",
            prompt: "On the Möbius strip, when does the cart first return to the seam and when does it first return there with the arrow upright?",
            method: "At 1 and 2 laps compare the orange circle on the cut with the graph. A point at the seam establishes position, while +1 establishes alignment.",
            preset: {ribbon: "mobius", t: 2},
            options: [
                "Both at 1 lap because the cart is back on the centreline at the seam.",
                "Both at 2 laps because the purple dot must return to its starting rail.",
                "The cart at 1 lap and the upright arrow at 2 laps because the first return has a negative dot product."
            ],
            answer: 2,
            hint: "The centreline has v = 0 on both sides of the seam. Check the graph at the first crossing.",
            explanation: "At 1 lap the cart has reached the seam but the dot product is −1. At 2 laps it reaches the seam again with dot product +1, so both position and orientation match the start."
        },
        {
            kind: "Measure",
            prompt: "On the Möbius strip at exactly 0.50 laps, what angle separates the orange and gray arrows?",
            method: "Set Distance around track to 0.50 laps. Use the graph to identify the angle in degrees, then rotate the 3D view to check.",
            preset: {ribbon: "mobius", t: 0.5},
            unit: "°",
            answer: 90,
            hint: "A dot product of zero means the arrows form a right angle.",
            explanation: "The graph reaches 0 at half a lap. The moving arrow is horizontal and the initial arrow is vertical, giving a 90° angle. In radians, cos(π/2) = 0."
        }
    ],
    transfer: [
        {
            kind: "Predict",
            prompt: "Two new tracks have two and three half twists respectively. The rail dot starts at +v and the arrow points up. After one lap, which prediction fits both tracks?",
            method: "Work on paper. Sketch the ribbon ends and count how often each extra half twist swaps the edges and reverses the normal.",
            options: [
                "Both return at −v with the arrow down because both tracks are twisted.",
                "Two give +v and up, three give −v and down because pairs of reversals cancel.",
                "Two give −v and down, three give +v and up because only an odd number restores the start."
            ],
            answer: 1,
            hint: "Apply one reversal at a time to the signed rail position and the arrow.",
            explanation: "Two half twists give two reversals, so +v returns to +v and the arrow points up. Three give one extra reversal, taking +v to −v with the arrow down. The dot products are cos(2π) = +1 and cos(3π) = −1."
        },
        {
            kind: "Calculate",
            prompt: "On a track with three evenly spaced half twists, what is the dot product with the initial upright arrow after 2/9 of a lap?",
            method: "Work on paper. Substitute the twist count k and lap fraction L into cos(kπL) in radians. The result has no units.",
            answer: -0.5,
            tolerance: 0.001,
            hint: "Multiply the lap fraction by 3 before multiplying by π. Is the angle larger than π/2?",
            explanation: "The angle is 3π × 2/9 = 2π/3 radians, or 120°. The dot product is cos(2π/3) = −1/2. The arrow is already below horizontal."
        }
    ]
};
