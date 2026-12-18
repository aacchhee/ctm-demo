#!/usr/bin/env python3
"""Verify the source pins, installation boundary and trusted producer inventory."""
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


bootstrap = load('bootstrap', ROOT / '.github/scripts/bootstrap-variants.py')
builder = load('builder', ROOT / '.github/scripts/build-variants-tooling.py')
RECORD = '.github/variants-tooling/package.json'
NOTICE = '.github/variants-tooling/py-exercise-NOTICE.txt'


class Installation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.receipt = (ROOT / RECORD).read_bytes()
        cls.refs, cls.inventory = bootstrap.read_inventory(ROOT, cls.receipt)
        # CI runs the bootstrap first. Standalone tests can also start from a
        # clean checkout, without installing anything into the course.
        if (ROOT / bootstrap.RECEIPT).is_file():
            cls.files = {name: (ROOT / name).read_bytes() for name in cls.inventory}
        else:
            cls.files = bootstrap.reconstruct(cls.refs, cls.inventory)
        bootstrap.verify(cls.inventory, cls.files)

    def fixture(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        (root / RECORD).parent.mkdir(parents=True)
        for name in (RECORD, NOTICE, '.github/merged-package-refs.json', 'quarto-extensions.yml', 'LICENSE'):
            shutil.copy2(ROOT / name, root / name)
        return root

    def test_complete_producer_closure(self):
        inventory = json.loads((ROOT / '.github/ctm-variants-producer.json').read_text())
        self.assertEqual(len(inventory), len(set(inventory)))
        required = {p.relative_to(ROOT).as_posix() for p in (ROOT / '.github/scripts').glob('*.py')}
        required |= {'.github/workflows/' + name for name in
                     ('variants.yml', 'variants-preview.yml', 'variants-decide.yml')}
        required |= {'.github/' + name for name in
                     ('ctm-variants.json', 'ctm-variants-producer.json', 'ctm-variants-requirements.txt',
                      'merged-package-refs.json')}
        required.update([RECORD, NOTICE, 'quarto-extensions.yml'])
        self.assertEqual(set(inventory), required)
        self.assertFalse((ROOT / '.github/variants-tooling/package.tar.gz').exists())

    def test_python_notice_must_match_the_package(self):
        root = self.fixture()
        (root / NOTICE).write_bytes(b'changed')
        with patch.object(bootstrap, 'fetch_tree', return_value=None), patch.object(
                bootstrap, 'read_blob', return_value=b''):
            name = bootstrap.LICENSES + 'py-exercise-NOTICE.txt'
            files = bootstrap.reconstruct(self.refs, {name: self.inventory[name]}, root)
            with self.assertRaisesRegex(ValueError, 'digest mismatch'):
                bootstrap.verify({name: self.inventory[name]}, {name: files[name]})

    def test_pins_and_paths_fail_before_fetch(self):
        for fault in ('student', 'source', 'owner', 'dirty', 'override', 'path', 'digest'):
            with self.subTest(fault=fault):
                root = self.fixture()
                record = json.loads(self.receipt)
                repo = record['repositories']['ctm-libs']
                if fault == 'student':
                    (root / 'quarto-extensions.yml').write_text('ref: main\n')
                elif fault == 'source':
                    repo['commit'] = 'f' * 40
                elif fault == 'owner':
                    repo['repository'] = 'example/ctm-libs'
                elif fault == 'dirty':
                    repo['dirty_files'] = ['changed.lua']
                elif fault == 'override':
                    repo['ref_override'] = True
                elif fault == 'path':
                    record['extension_sha256']['ctm-libs']['../../outside'] = '0' * 64
                else:
                    record['extension_sha256']['ctm-libs']['x.lua'] = 'bad'
                (root / RECORD).write_text(json.dumps(record))
                with patch.object(bootstrap, 'reconstruct') as fetch, self.assertRaises(ValueError):
                    bootstrap.materialize(root)
                fetch.assert_not_called()
                self.assertFalse((root / '_extensions').exists())

    def test_corruption_or_destination_conflict_never_partially_installs(self):
        for fault in ('member', 'missing', 'extra', 'native receipt', 'symlink', 'existing', 'file parent'):
            with self.subTest(fault=fault):
                root = self.fixture()
                data = self.files.copy()
                last = list(data)[-1]
                path = root / last
                if fault == 'member':
                    data[last] += b'changed'
                elif fault == 'missing':
                    del data[last]
                elif fault == 'extra':
                    data['unlisted.py'] = b''
                elif fault == 'native receipt':
                    data[bootstrap.NATIVE + 'native.json'] = b'{}'
                elif fault == 'symlink':
                    (root / 'outside').mkdir()
                    (root / '_extensions').symlink_to(root / 'outside', target_is_directory=True)
                elif fault == 'existing':
                    path.parent.mkdir(parents=True)
                    path.write_bytes(b'keep me')
                else:
                    path.parent.parent.mkdir(parents=True)
                    path.parent.write_bytes(b'keep me')
                with patch.object(bootstrap, 'reconstruct', return_value=data), self.assertRaises(ValueError):
                    bootstrap.materialize(root)
                self.assertFalse((root / next(iter(self.files))).exists())
                self.assertFalse((root / bootstrap.RECEIPT).exists())
                if fault == 'existing':
                    self.assertEqual(path.read_bytes(), b'keep me')

    def test_real_files_round_trip_and_native_validation(self):
        root = self.fixture()
        with patch.object(bootstrap, 'reconstruct', return_value=self.files.copy()):
            for _ in range(2):
                self.assertEqual(bootstrap.materialize(root), len(self.files) + 1)
        self.assertEqual((root / 'LICENSE').read_bytes(), (ROOT / 'LICENSE').read_bytes())
        self.assertEqual((root / bootstrap.RECEIPT).read_bytes(), self.receipt)
        for name, data in self.files.items():
            self.assertEqual((root / name).read_bytes(), data)
        adapter = load('adapter', root / '_extensions/math-exercise/question-variants.py')
        native = root / bootstrap.NATIVE
        self.assertEqual(adapter._verify_native(native), native.resolve())
        bot = native / 'ctm_variants/github_bot.py'
        bot.write_bytes(bot.read_bytes() + b'\n# unrecorded change\n')
        with self.assertRaisesRegex(ValueError, 'source differs from its manifest'):
            adapter._verify_native(native)

    def test_refresh_requires_clean_package_and_reproducible_sources(self):
        root = self.fixture()
        package = root / 'package'
        for name, data in self.files.items():
            path = package / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        (package / 'resolved-repos.json').write_bytes(self.receipt)
        with patch.object(builder.bootstrap, 'reconstruct', return_value={}):
            with self.assertRaises(ValueError):
                builder.build(package, root)
        with patch.object(builder.bootstrap, 'reconstruct', return_value=self.files):
            self.assertEqual(builder.build(package, root), len(self.files))
            path.write_bytes(b'changed')
            with self.assertRaises(ValueError):
                builder.build(package, root)
        self.assertEqual((root / RECORD).read_bytes(), self.receipt)


if __name__ == '__main__':
    unittest.main()
