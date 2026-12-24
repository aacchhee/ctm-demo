"""Generate matching XML exports from a common question and board source."""
import argparse
from pathlib import Path

from stack_xml import question

SOURCE = Path(__file__).resolve().parent / 'stack'
OUTPUT = SOURCE.parents[2] / '_jsx-3d/stack'
ASSET = 'https://aacchhee.github.io/ctm-demo/jsx-3d/stack/jsxgraph-3d.js'
# A question for an exact value needs slider steps that skip the answer.
ESTIMATE = '<p>The slider only gives an estimate. Enter the exact value here.</p>'
CASES = {
    'flood': dict(
        name='Flood the pass', label='Water level w', limit=6, step=0.3, entry=ESTIMATE,
        prompt='<p>On the terrain H(x,y) = (x² − 2)² + y², both lakes rise to the same level w. '
               'When do they first touch? Find the smallest w for which a flooded path connects the two minima. '
               'Use the blue plane to explore the contour, then give the exact level.</p>',
        variables='parval:2; ta:parval^2;',
        feedback='<p>Every connecting path crosses x = 0, where H = 4 + y². Along y = 0 between the minima, '
                 'H never exceeds 4. The lakes touch at the saddle (0, 0) when w = 4.</p>',
        hint='<p>Look at the ridge x = 0. What is the smallest height anywhere along that line?</p>',
        review='<p>At the critical height 4, the shoreline satisfies y² = x²(4 − x²). Near the origin it follows '
               'the two crossing directions y = 2x and y = −2x. Just below that level there is a dry gap.</p>',
        right=4, wrong=2, equivalent='2^2'),
    'fold': dict(
        name='The last stable tilt', label='Tilt h', limit=3, step=0.3, entry=ESTIMATE,
        prompt='<p>An overdamped bead moves downhill on V(x,y) = x⁴/4 − 3x²/2 − hx + y²/2. '
               'As h increases from zero, at what exact tilt does the left minimum meet the barrier? '
               'Use the dark cross-section at y = 0 to estimate the threshold.</p>',
        variables='parval:3; ta:2*(parval/3)^(3/2);',
        feedback='<p>The stationary points satisfy x³ − 3x − h = 0. At the merger 3x² − 3 = 0 as well. '
                 'The left root is x = −1, giving h = 2. At this tilt a bead approaching from the left '
                 'takes infinite time to reach the stationary point.</p>',
        hint='<p>Find where the slope and the second derivative along the dark curve both vanish. Use the negative x.</p>',
        review='<p>At h = 2 the slope along the profile factors as (x + 1)²(x − 2). The double root at −1 '
               'is a flat point where the slope keeps its sign. The minimum at 2 survives.</p>',
        right=2, wrong=1, equivalent='6/3'),
    'waves': dict(
        name='Find a wave node', label='Buoy x (m)', limit=3, step=0.1,
        entry='<p>Enter your answer here or use the graph.</p>',
        prompt='<p>Two in-phase sources at (−3, 0) and (3, 0) metres emit waves of equal amplitude 1 cm '
               'and wavelength 4 m. The surface shows the resulting amplitude, without spreading or reflections. '
               'Move the buoy along y = 0. At what smallest positive x, in metres, does it remain still?</p>',
        variables='parval:4; ta:parval/4;',
        feedback='<p>For 0 ≤ x ≤ 3 the distances differ by 2x. Cancellation first occurs at half a wavelength, '
                 'so 2x = 2 and x = 1 m. The amplitude is zero throughout the cycle.</p>',
        hint='<p>Compare the two distances to the buoy. The first node occurs when one wave travels half a wavelength further.</p>',
        review='<p>At x = 1 the buoy is 4 m from one source and 2 m from the other. '
               'The extra 2 m shifts the wave by half a cycle, so every crest meets a trough.</p>',
        right=1, wrong=2, equivalent='3-2')
}


def exports():
    template = (SOURCE / 'board.js').read_text()
    for slug, data in CASES.items():
        args = data.copy()
        scene = (SOURCE / (slug + '.js')).read_text()
        code = (template.replace('MAXIMUM', str(args.pop('limit'))).replace('STEP', str(args.pop('step')))
                .replace('LABEL', args.pop('label')).replace('    // SCENE', scene.rstrip()))
        if '[[' in code or ']]' in code:
            raise ValueError('Separate adjacent JS brackets from CASText delimiters')
        for prefix, override in [('', None), ('moodle', ASSET)]:
            yield OUTPUT / prefix / (slug + '.xml'), question(
                slug=slug, answer='ta', override=override, code=code, **args)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    check = parser.parse_args().check
    for path, xml in exports():
        if check:
            if path.read_bytes() != xml.encode():
                raise SystemExit('Regenerate ' + str(path) + ' with scripts/labs/questions.py')
        else:
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(xml.encode())
