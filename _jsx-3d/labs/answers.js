// A small, closed answer grammar. No general-purpose expression evaluator.
// Compare decimal and fractional answers as exact ratios, including both endpoints.
function ratio(text) {
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,3}))?$/.exec(text);
    if (!m || !(m[2] || m[3])) return null;
    const exp = Number(m[4] || 0) - (m[3] || '').length;
    const n = BigInt(m[1] + m[2] + (m[3] || ''));
    return exp >= 0 ? [n * 10n ** BigInt(exp), 1n] : [n, 10n ** BigInt(-exp)];
}

function term(text) {
    const decimal = ratio(text);
    if (decimal) return decimal;
    const pi = /^([+-]?(?:\d+(?:\.\d*)?)?)\*?(?:pi|π)$/.exec(text);
    if (pi && text[0] !== '*') {
        const factor = pi[1] === '-' ? -1 : Number(pi[1] || 1);
        if (Number.isFinite(factor)) return ratio(String(factor * Math.PI));
    }
    const root = /^(?:sqrt\((\d+(?:\.\d*)?)\)|√(\d+(?:\.\d*)?))$/.exec(text);
    return root ? ratio(String(Math.sqrt(Number(root[1] || root[2])))) : null;
}

// The map uses an inclusive disk. Work with squared decimal distances to
// avoid rounding away small displacements just beyond the circle.
export function inDisk(pair, radius) {
    const x = ratio(pair[0].toLowerCase());
    const y = ratio(pair[1].toLowerCase());
    if (!x || !y) return false;
    const [n, d] = ratio(String(radius));
    return (x[0]*y[1]*d)**2n + (y[0]*x[1]*d)**2n <= (n*x[1]*y[1])**2n;
}

export function numeric(raw, answer, tolerance = 0) {
    const text = String(raw).trim().toLowerCase().replaceAll('−', '-').replace(',', '.');
    if (!text || text.length > 80) return false;
    const parts = text.split(/\s*\/\s*/);
    if (parts.length > 2) return false;
    const a = term(parts[0]);
    const b = term(parts[1] ?? '1');
    if (!a || !b || !b[0]) return false;
    const [n, d] = ratio(String(answer));
    const [r, t] = ratio(String(tolerance));
    const x = a[0] * b[1];
    const y = a[1] * b[0];
    const abs = v => v < 0n ? -v : v;
    return abs(x * d - y * n) * t <= r * d * abs(y);
}

export function grade(question, raw) {
    const text = String(raw ?? '').trim();
    if (!text) return 'missing';
    if (text.length > 120) return 'wrong';
    const correct = question.check ? question.check(text)
        : question.options ? text === String(question.answer)
        : numeric(text, question.answer, question.tolerance);
    return correct ? 'correct' : 'wrong';
}
