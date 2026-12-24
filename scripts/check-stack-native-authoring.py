"""Check the explicit nonstudent STACK render; this grants no approvals."""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path

EXPECTED = {'stack-triangles': 24, 'stack-values': 25, 'stack-angle': 25, 'stack-tangent': 25}


class Exercises(HTMLParser):
    def __init__(self):
        super().__init__()
        self.records = {}
        self.ids = set()
        self.frames = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        if tag == 'iframe' and attrs.get('id'):
            self.frames[attrs['id']] = attrs
        if 'data-variants' in attrs:
            label = attrs['data-label']
            assert label not in self.records, label
            self.records[label] = json.loads(attrs['data-variants'])


def verify_rows(label, rows, decisions, *, approval='required'):
    """A saved decision applies only to the same ID and content hash."""
    approved = 0
    for row in rows:
        decision = decisions.get(row['id'])
        if decision is None or row['hash'] != decision['hash']:
            # A changed candidate keeps its locator but loses its student number.
            assert row['state'] == ('new' if decision is None else 'changed'), label
            assert row['n'] is None and row['proposal'] and row['status'] == 'undecided', label
        else:
            assert row['state'] == 'current', label
            assert row['n'] == decision['n'] and not row['proposal'], label
            assert row['status'] == decision['status'], label
            if row['status'] == 'approved' and (approval == 'agent' or 'agent' not in decision):
                approved += 1
    return approved


def verify_page(path):
    parser = Exercises()
    parser.feed(path.read_text(encoding='utf-8'))
    assert set(parser.records) == set(EXPECTED)
    approved_total = 0
    pending = []
    for label, count in EXPECTED.items():
        data = parser.records[label]
        assert data['native'] is True and data['renderMode'] == 'review', label
        rows = data['variants']
        assert len(rows) == count, (label, len(rows))
        assert len({row['id'] for row in rows}) == count, label
        manifest = json.loads((Path('_variants') / (label + '.yml')).read_text(encoding='utf-8'))
        decisions = {row['id']: row for row in manifest['decisions']}
        approved = verify_rows(label, rows, decisions, approval=data['approval'])
        approved_total += approved
        if not approved:
            pending.append(label)
        assert all('{@' not in row['question'] and '{#' not in row['question'] for row in rows), label
        assert label + '-question' in parser.ids, label
        assert label + '-board' in parser.frames, label
    print(f'Explicit review render: {sum(EXPECTED.values())} distinct candidates, '
          f'{approved_total} current approvals under the page policy, four question contexts and board iframes.')
    if pending:
        print('Awaiting approval for ' + ', '.join(pending))
    return pending


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('page', type=Path)
    parser.add_argument('--github-output', type=Path)
    args = parser.parse_args()
    pending = verify_page(args.page)
    if args.github_output:
        with args.github_output.open('a', encoding='utf-8') as output:
            print('pending=' + ('true' if pending else 'false'), file=output)
