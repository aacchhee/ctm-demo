// A small, closed answer grammar. No general-purpose expression evaluator.
// Compare decimal and fractional answers as exact ratios, including both endpoints.
function ratio(text) {
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,3}))?$/.exec(text);
    if (!m || !(m[2] || m[3])) return null;
    const exp = Number(m[4] || 0) - (m[3] || '').length;
    const n = BigInt(m[1] + m[2] + (m[3] || ''));
    return exp >= 0 ? [n * 10n ** BigInt(exp), 1n] : [n, 10n ** BigInt(-exp)];
}

const maxLength = 120;
const abs = n => n < 0n ? -n : n;

// Keep the original decimal precision for grading, including points right
// on a boundary. The comma separates coordinates, so use dots for decimals.
export function coordinatePair(raw) {
    if (typeof raw !== 'string') return null;
    let text = raw.trim().toLowerCase().replaceAll('−', '-');
    if (text.length > maxLength) return null;
    if (text.startsWith('(') && text.endsWith(')')) text = text.slice(1, -1);
    const pair = text.split(',').map(s => s.trim());
    return pair.length === 2 && pair.every(s => ratio(s) && Number.isFinite(Number(s))) ? pair : null;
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

// Exact ratios for rational arithmetic. Only π and functions need floating
// point. Bound both exponents and intermediates before another power can run.
const limit = 10n ** 1200n;
const pi = ratio(String(Math.PI));
function requireValid(ok) {
    if (!ok) throw new SyntaxError('Unsupported number or operation');
}

function real([n, d]) {
    const x = Number(n) / Number(d);
    requireValid(Number.isFinite(x) && (x !== 0 || n === 0n));
    return x;
}

function approximate(x) {
    requireValid(Number.isFinite(x));
    return ratio(String(x));
}

function combine(a, op, b) {
    const [x, y] = a, [u, v] = b;
    if (op === '^') {
        const power = u / v;
        requireValid(u % v === 0n && abs(power) <= 16n && (power > 0n || x !== 0n));
        return power < 0n ? [y ** -power, x ** -power] : [x ** power, y ** power];
    }
    if (op === '+') return [x * v + y * u, y * v];
    if (op === '-') return [x * v - y * u, y * v];
    // Carry the same ratio for π through products so common factors
    // cancel before a comparison, e.g. the ratio of two sphere volumes.
    if (op === '*') return [x * u, y * v];
    requireValid(u !== 0n);
    return [x * v, y * u];
}

function applyFunction(name, arg) {
    const x = real(arg);
    if (name === 'sqrt' || name === '√') return approximate(Math.sqrt(x));
    // A quarter-turn can give an exact zero even when Math.cos returns a
    // small rounding residual. Do not widen the tolerance around zero.
    const quarters = x / (Math.PI / 2);
    if (Number.isSafeInteger(quarters)) {
        const i = (quarters % 4 + 4) % 4;
        return approximate(name === 'cos' ? [1, 0, -1, 0][i] : [0, 1, 0, -1][i]);
    }
    return approximate(name === 'cos' ? Math.cos(x) : Math.sin(x));
}

const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
function parse(text) {
    if (!text || text.length > maxLength) return null;
    // Tokenize before ignoring spaces so that "1 2" cannot become "12".
    const tokens = text.toLowerCase().replaceAll('−', '-').replaceAll(',', '.')
        .replaceAll('×', '*').replaceAll('÷', '/').replaceAll('π', 'pi')
        .match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|pi|sqrt|cos|sin|\S/g);
    let i = 0;
    function atom() {
        const token = tokens[i++];
        if (token === '+') return expression(3);
        if (token === '-') return combine([-1n, 1n], '*', expression(3));
        if (token === 'pi') return pi;
        if (token === '√') return applyFunction(token, atom());
        if (token === '(' || token === 'sqrt' || token === 'cos' || token === 'sin') {
            if (token !== '(') requireValid(tokens[i++] === '(');
            const arg = expression(1);
            requireValid(tokens[i++] === ')');
            return token === '(' ? arg : applyFunction(token, arg);
        }
        const value = ratio(token);
        requireValid(value);
        return value;
    }
    function expression(min) {
        let value = atom();
        while (i < tokens.length) {
            const coefficient = ['pi','√','sin','cos','sqrt'].includes(tokens[i]) && /\d/.test(tokens[i - 1]);
            const op = coefficient ? '*' : tokens[i];
            const rank = coefficient ? 3 : precedence[op];
            if (!rank || rank < min) break;
            if (!coefficient) i++;
            const rhs = expression(op === '^' ? rank : rank + 1);
            value = combine(value, op, rhs);
            requireValid(abs(value[0]) < limit && abs(value[1]) < limit);
        }
        return value;
    }
    try {
        const value = expression(1);
        if (i !== tokens.length) return null;
        return value;
    } catch (err) {
        if (err instanceof SyntaxError) return null;
        throw err;
    }
}

function numericGrade(text, answer, tolerance = 0) {
    const value = parse(text);
    if (!value) return 'format';
    const [x, y] = value;
    // An authored JS multiple such as 3*Math.PI has already been
    // rounded. Compare the exact coefficient without expanding tolerance.
    const k = Math.round(answer / Math.PI);
    if (Number.isSafeInteger(k) && k * Math.PI === answer && x*pi[1] === BigInt(k)*pi[0]*y) return 'correct';
    const [n, d] = ratio(String(answer));
    const [r, t] = ratio(String(tolerance));
    return abs(x * d - y * n) * t <= r * d * abs(y) ? 'correct' : 'wrong';
}

export function numeric(raw, answer, tolerance = 0) {
    return numericGrade(String(raw).trim(), answer, tolerance) === 'correct';
}

export function grade(question, raw) {
    const text = String(raw ?? '').trim();
    if (!text) return 'missing';
    if (text.length > maxLength || (question.valid && !question.valid(text))) return 'format';
    if (!question.options && !question.check) return numericGrade(text, question.answer, question.tolerance);
    const correct = question.check ? question.check(text) : text === String(question.answer);
    return correct ? 'correct' : 'wrong';
}
