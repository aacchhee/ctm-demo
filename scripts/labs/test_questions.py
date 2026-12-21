"""Check both STACK import formats without starting a CAS or browser."""
import unittest
from pathlib import Path
from ctm_native import fixed_questions
from xml.etree import ElementTree as ET

from questions import ASSET, CASES, OUTPUT, exports


class Questions(unittest.TestCase):
    def test_exports_match_author_source(self):
        generated = dict(exports())
        self.assertEqual(set(generated), set(OUTPUT.rglob('*.xml')))
        for path, xml in generated.items():
            self.assertEqual(path.read_bytes(), xml.encode(), str(path))

    def test_only_moodle_replaces_the_script(self):
        for slug in CASES:
            base = OUTPUT / (slug + '.xml')
            native, moodle = base.read_text(), (base.parent / 'moodle' / base.name).read_text()
            self.assertNotIn('overridejs', native)
            self.assertEqual(moodle.count('overridejs'), 1)
            self.assertEqual(moodle.replace(f' overridejs="{ASSET}"', ''), native)

    def test_fixed_questions_only(self):
        page = Path(__file__).with_name('ctm_native.qmd').read_text()
        self.assertNotIn('#| variants:', page)
        for slug in CASES:
            q = ET.parse(OUTPUT / (slug + '.xml')).find('question')
            self.assertNotRegex(q.findtext('questionvariables/text'), r'(?i)rand|seed')
            self.assertFalse(q.findall('deployedseed'))
        card = ('<div class="stack-toolbar" hidden=""><button>Try another version</button></div>'
                '<script type="application/json" class="ctm-stack-data">'
                '{"id":"test","variants":[{}],"backend":{"question":{"native":{"compiled":'
                '{"variables":{"random":false}}}}}}</script>')
        self.assertNotIn('stack-toolbar', fixed_questions(card, ['test']))
        for invalid in [card.replace('false', 'true'), card.replace('[{}]', '[{},{}]'), card + card]:
            with self.assertRaises(ValueError):
                fixed_questions(invalid, ['test'])

    def test_grading_and_review(self):
        for slug in CASES:
            with self.subTest(question=slug):
                q = ET.parse(OUTPUT / (slug + '.xml')).find('question')
                self.assertEqual(q.get('type'), 'stack')
                self.assertEqual(q.findtext('idnumber'), slug)
                self.assertEqual(q.findtext('prt/node/answertest'), 'AlgEquiv')
                self.assertEqual(q.findtext('prt/node/sans'), 'ans1')
                self.assertEqual(q.findtext('input/tans'), q.findtext('prt/node/tans'))
                self.assertEqual([t.text for t in q.findall('qtest/expected/expectedanswernote')],
                                 ['prt1-1-T', 'prt1-1-F', 'prt1-1-T', 'NULL'])
                self.assertTrue(q.findtext('questionnote/text'))
                self.assertNotEqual(q.findtext('generalfeedback/text'), q.findtext('prt/node/truefeedback/text'))
                text = q.findtext('questiontext/text')
                self.assertIn('input-ref-ans1="ans1Ref"', text)
                self.assertIn("range.disabled = field.hasAttribute('readonly') || field.disabled", text)
                self.assertIn('<div>Answer [[input:ans1]] [[validation:ans1]]</div>', text)
                self.assertIn('JXG.GL3D.createSurfaceView', text)


if __name__ == '__main__':
    unittest.main()
