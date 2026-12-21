import base64
import hashlib
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import github_review as review


class ProposalTest(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.directory = Path(temp.name) / 'build'
        self.directory.mkdir()
        self.page = review.TITLE.encode()
        (self.directory / 'review.md').write_bytes(self.page)
        self.base, self.head = 'a' * 40, 'b' * 40
        self.event = dict(ref='refs/heads/main', deleted=False, after=self.base,
                          repository=dict(full_name='owner/course'))
        self.ref = None
        self.writes = []

    def api(self, method, path, data=None):
        if method == 'POST':
            self.writes.append(path)
            return {'/git/trees': dict(sha='c' * 40), '/git/commits': dict(sha=self.head),
                    '/git/refs': {}, '/pulls': dict(html_url='review link')}[path]
        self.assertEqual(method, 'GET')
        blob = hashlib.sha1(f'blob {len(self.page)}\0'.encode() + self.page).hexdigest()
        return {
            '/git/ref/heads/main': dict(object=dict(sha=self.base)),
            '/git/ref/heads/' + review.branch(self.base): self.ref,
            '/pulls?state=open&base=main&head=owner:' + review.branch(self.base): [],
            '/git/commits/' + self.base: dict(tree=dict(sha='d' * 40)),
            '/commits/' + self.head: dict(parents=[dict(sha=self.base)], files=[
                dict(filename=review.PREVIEW, status='added', sha=blob)]),
            '/git/blobs/' + blob: dict(content=base64.b64encode(self.page)),
        }[path]

    def test_new_review(self):
        self.assertEqual(review.propose(self.api, self.event, self.directory), 'review link')
        self.assertEqual(self.writes, ['/git/trees', '/git/commits', '/git/refs', '/pulls'])

    def test_retry(self):
        self.ref = dict(object=dict(sha=self.head))
        self.assertEqual(review.propose(self.api, self.event, self.directory), 'review link')
        self.assertEqual(self.writes, ['/pulls'])

    def test_changed_page_is_left_alone(self):
        self.ref = dict(object=dict(sha=self.head))
        self.page += b'changed'
        with self.assertRaisesRegex(ValueError, 'differs'):
            review.propose(self.api, self.event, self.directory)
        self.assertEqual(self.writes, [])

    @patch('github_review.http.client.HTTPSConnection')
    def test_forbidden(self, connection):
        response = connection.return_value.getresponse.return_value
        response.status = 403
        response.getheader.return_value = None

        def api(method, path, data=None):
            if path == '/pulls':
                return review.rest(method, path, data)
            return self.api(method, path, data)

        with patch.dict(os.environ, GITHUB_REPOSITORY='owner/course', GITHUB_TOKEN='test'):
            link = review.propose(api, self.event, self.directory)
            self.assertEqual(link, f'https://github.com/owner/course/blob/{self.head}/{review.PREVIEW}')
            heading, page, warning, site = review.review_summary(link).split('\n\n')
            self.assertEqual(heading, '## Publication is on hold')
            self.assertIn(link, page)
            self.assertIn('403', warning)
            self.assertIn('stays online', site)
            with self.assertRaisesRegex(ValueError, '403'):
                review.rest('POST', '/git/refs')
            response.getheader.return_value = '0'
            with self.assertRaisesRegex(ValueError, '403'):
                review.rest('POST', '/pulls')

    def test_pull_request_summary(self):
        link = 'https://github.com/owner/course/pull/42'
        summary = review.review_summary(link)
        self.assertIn(f'[Open the pull request]({link})', summary)
        self.assertNotIn('403', summary)
