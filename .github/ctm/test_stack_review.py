"""Rendered review rows must never borrow approval from stale content."""
from pathlib import Path
import runpy
import unittest


ROOT = Path(__file__).resolve().parents[2]
verify_rows = runpy.run_path(str(ROOT / 'scripts/check-stack-native-authoring.py'))['verify_rows']


class StackReviewTest(unittest.TestCase):
    def setUp(self):
        self.decision = dict(id='a', hash='old', n=1, status='approved')
        self.current = dict(self.decision, state='current', proposal=False)
        self.changed = dict(id='a', hash='edited', n=None, state='changed',
                            proposal=True, status='undecided')

    def count(self, *rows, approval='required'):
        return verify_rows('stack-triangles', rows, {'a': self.decision}, approval=approval)

    def test_changed_has_no_approval(self):
        self.assertEqual(self.count(self.changed), 0)

    def test_changed_cannot_keep_number_or_status(self):
        for edit in [dict(n=1), dict(proposal=False), dict(status='approved'), dict(state='current')]:
            with self.subTest(edit=edit), self.assertRaises(AssertionError):
                self.count(dict(self.changed, **edit))

    def test_unchanged_and_new(self):
        new = dict(self.changed, id='b', state='new')
        self.assertEqual(self.count(self.current, new), 1)
        with self.assertRaises(AssertionError):
            self.count(dict(self.changed, hash='old'))

    def test_agent_approval_does_not_count_as_teacher_approval(self):
        self.decision.update(agent='test', by='agent')
        self.assertEqual(self.count(self.current), 0)

    def test_agent_policy_accepts_current_teacher_and_agent_approvals(self):
        self.assertEqual(self.count(self.current, approval='agent'), 1)
        self.decision.update(agent='test', by='agent')
        self.assertEqual(self.count(self.current, approval='agent'), 1)

    def test_agent_policy_excludes_stale_new_and_rejected_variants(self):
        self.decision.update(agent='test', by='agent')
        new = dict(self.changed, id='b', state='new')
        self.assertEqual(self.count(self.changed, new, approval='agent'), 0)
        self.decision['status'] = 'rejected'
        rejected = dict(self.current, status='rejected')
        self.assertEqual(self.count(rejected, approval='agent'), 0)
