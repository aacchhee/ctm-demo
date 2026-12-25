#!/usr/bin/env python3
"""Tests for scripts/build-jsx-3d.py without network, Quarto or a browser.

Pin drift reported by --local and enforced by --require-pins, site replacement,
the --browser gate and its workflow step, and the check for spec blocks without fallback.

Run: python3 -I scripts/test-build-jsx-3d.py   (BUILD_SCRIPT / WORKFLOW override the files under test)
"""
from hashlib import sha256
import errno
import importlib.util
import io
import json
import os
from pathlib import Path
import re
import contextlib
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

try:
    import yaml
except ImportError:
    yaml = None

C = Path(__file__).resolve().parents[1]
SCRIPT = Path(os.environ.get('BUILD_SCRIPT', C / 'scripts/build-jsx-3d.py'))
WORKFLOW = Path(os.environ.get('WORKFLOW', C / '.github/workflows/jsx-3d.yml'))


def load():
    spec = importlib.util.spec_from_file_location('build_jsx_3d', SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def git(cwd, *args):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()


def repo(path, files):
    path.mkdir(parents=True)
    git(path, 'init', '--quiet')
    for name, text in files.items():
        (path / name).parent.mkdir(parents=True, exist_ok=True)
        (path / name).write_text(text)
    git(path, 'add', '.')
    git(path, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--quiet', '-m', 'x')
    return git(path, 'rev-parse', 'HEAD')


class Siblings(unittest.TestCase):
    """Two sibling repos and a built distrib that match fake pins exactly."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        base = Path(self.tmp.name)
        self.core = base / 'jsxgraph'
        self.ext = base / 'jsxgraph-quarto'
        jrev = repo(self.core, {'Makefile': 'surface:\n', 'distrib/jsxgraph-surface.js': 'bundle\n'})
        self.runtime = {'commit': jrev, 'sha256': {
            'jsxgraph-surface.js': sha256(b'bundle\n').hexdigest()}}
        qrev = repo(self.ext, {'surface-runtime.json': json.dumps(self.runtime)})
        self.build = load()
        self.build.pins = {'jsxgraph': jrev, 'jsxgraph-quarto': qrev}
        self.sources = {'jsxgraph': self.core, 'jsxgraph-quarto': self.ext}

    def drift(self):
        return self.build.pin_drift(self.core, self.sources, self.runtime)


class PinDrift(Siblings):
    def test_matching_pins_have_no_drift(self):
        self.assertEqual(self.drift(), [])

    def test_stale_pins_json_is_reported(self):
        self.build.pins['jsxgraph-quarto'] = '0' * 40
        [line] = self.drift()
        self.assertIn('_jsx-3d/pins.json names jsxgraph-quarto ' + '0' * 40, line)

    def test_runtime_commit_and_stale_bundle_hash_are_reported(self):
        # The SITE-1 state: surface-runtime.json names an old commit and hashes no build makes.
        self.runtime['commit'] = '3' * 40
        (self.core / 'distrib/jsxgraph-surface.js').write_text('rebuilt\n')
        drift = self.drift()
        self.assertTrue(any('surface-runtime.json names jsxgraph ' + '3' * 40 in d for d in drift), drift)
        built = sha256(b'rebuilt\n').hexdigest()
        self.assertTrue(any('jsxgraph-surface.js' in d and built in d for d in drift), drift)
        self.assertTrue(any('uncommitted changes to 1 tracked files' in d for d in drift), drift)

    def test_untracked_files_are_not_drift(self):
        (self.core / 'NOTES.md').write_text('x')
        self.assertEqual(self.drift(), [])

    def test_warning_is_loud_and_lists_each_line(self):
        err = io.StringIO()
        with contextlib.redirect_stderr(err):
            self.build.warn_drift(['first mismatch', 'second mismatch'])
        self.assertIn('WARNING', err.getvalue())
        self.assertIn('  - first mismatch\n  - second mismatch', err.getvalue())


class LocalAssemble(Siblings):
    """--local --require-pins stops before staging or rendering; plain --local records the drift."""

    def setUp(self):
        super().setUp()
        (self.core / 'node_modules').mkdir()
        self.build.root = Path(self.tmp.name) / 'ctm-demo'
        self.calls = []
        self.build.run = lambda cwd, *cmd, env=None: self.calls.append(cmd)

    def test_require_pins_fails_on_drift_before_render(self):
        self.build.pins['jsxgraph'] = 'f' * 40
        work = Path(self.tmp.name) / 'work'
        work.mkdir()
        with self.assertRaises(SystemExit) as raised:
            self.build.assemble(work, True, require_pins=True)
        self.assertIn('does not match the pins', str(raised.exception))
        self.assertIn('f' * 40, str(raised.exception))
        self.assertIn(('make', 'surface', 'scene'), self.calls)
        self.assertFalse([c for c in self.calls if 'quarto' in c or 'scripts/sync-surface.py' in c], self.calls)

    def test_require_pins_passes_when_pins_match(self):
        work = Path(self.tmp.name) / 'work'
        work.mkdir()
        # It gets past the pin check; the fake trees then lack the pages, which is fine here.
        with self.assertRaises(Exception) as raised:
            self.build.assemble(work, True, require_pins=True)
        self.assertNotIsInstance(raised.exception, SystemExit)
        self.assertTrue([c for c in self.calls if 'scripts/sync-surface.py' in c], self.calls)


class ReplaceSite(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.build = load()
        self.build.pages = Path(temp.name)
        self.dest = self.build.pages / '_site'
        self.dest.mkdir()
        (self.dest / 'old.html').write_text('old site')

        def assemble(work, local, require_pins, browser):
            output = work / 'lesson' / '_site'
            output.mkdir(parents=True)
            (output / 'index.html').write_text('new site')
            return output, []

        self.build.assemble = assemble

    def test_rebuild_with_system_temp_on_another_filesystem(self):
        rename = Path.rename

        def same_filesystem(source, target):
            # Emulate a separate device regardless of where the test actually runs.
            if source.is_relative_to(self.build.pages) != target.is_relative_to(self.build.pages):
                raise OSError(errno.EXDEV, 'Invalid cross-device link', source, None, target)
            return rename(source, target)

        with patch.object(Path, 'rename', same_filesystem), contextlib.redirect_stdout(io.StringIO()):
            self.build.build_site(True, False, False)

        self.assertEqual((self.dest / 'index.html').read_text(), 'new site')
        self.assertFalse((self.dest / 'old.html').exists())
        self.assertEqual(list(self.build.pages.iterdir()), [self.dest])

    def test_failed_install_keeps_the_previous_site(self):
        rename = Path.rename

        def fail_install(source, target):
            if source.name == '_site' and target == self.dest:
                raise OSError(errno.EACCES, 'Cannot install new site')
            return rename(source, target)

        with patch.object(Path, 'rename', fail_install), self.assertRaisesRegex(OSError, 'Cannot install'):
            self.build.build_site(True, False, False)

        self.assertEqual((self.dest / 'old.html').read_text(), 'old site')
        self.assertFalse((self.dest / 'index.html').exists())
        self.assertEqual(list(self.build.pages.iterdir()), [self.dest])


class StackRuntime(unittest.TestCase):
    def test_override_is_one_pinned_core_followed_by_gl3d(self):
        build = load()
        with tempfile.TemporaryDirectory() as tmp:
            distrib = Path(tmp)
            (distrib / 'jsxgraphcore.js').write_bytes(b'core')
            gl = distrib / 'jsxgraph-gl3d.js'
            gl.write_bytes(b'gl')
            data = b'core\n;\ngl'
            pins = {'jsxgraph-gl3d.js': sha256(b'gl').hexdigest(),
                    'jsxgraph-3d.js': sha256(data).hexdigest()}
            self.assertEqual(build.stack_bundle(distrib, pins), (data, []))
            gl.write_bytes(b'changed')
            _, drift = build.stack_bundle(distrib, pins)
            self.assertEqual(len(drift), 2)
            self.assertIn('jsxgraph-gl3d.js', drift[0])
            self.assertIn('jsxgraph-3d.js', drift[1])


class Cli(unittest.TestCase):
    def cli(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), *args], capture_output=True, text=True)

    def test_require_pins_needs_local(self):
        out = self.cli('--require-pins')
        self.assertEqual(out.returncode, 2)
        self.assertIn('--require-pins needs --local', out.stderr)

    def test_help_lists_browser_and_require_pins(self):
        out = self.cli('--help').stdout
        self.assertIn('--browser', out)
        self.assertIn('--require-pins', out)


class BrowserGate(unittest.TestCase):
    def test_linked_uses_the_same_default_headless_browser_as_node(self):
        build = load()
        calls = []
        build.run = lambda cwd, *cmd, env=None: calls.append((cwd, cmd, env or {}))
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ):
            os.environ.pop('CHROMIUM', None)
            core = Path(tmp)
            package = core / 'node_modules/playwright'
            package.mkdir(parents=True)
            (package / 'index.js').write_text("""
                exports.chromium = {
                    executablePath: () => '/full/chrome',
                    launchServer: async () => ({
                        process: () => ({spawnfile: '/headless/chrome-headless-shell'}),
                        close: async () => require('node:fs').writeFileSync('closed', 'yes')
                    })
                };
            """)
            build.browser_tests(core, Path('/ext'))
            self.assertEqual(calls[-1][2]['CHROMIUM'], '/headless/chrome-headless-shell')
            self.assertEqual((core / 'closed').read_text(), 'yes')

    def test_browser_tests_require_playwright_and_run_linked(self):
        build = load()
        calls = []
        build.run = lambda cwd, *cmd, env=None: calls.append((cwd, cmd, env or {}))
        core, ext = Path('/core'), Path('/ext')
        old = os.environ.get('CHROMIUM')
        os.environ['CHROMIUM'] = '/opt/chrome'
        try:
            build.browser_tests(core, ext)
        finally:
            if old is None:
                del os.environ['CHROMIUM']
            else:
                os.environ['CHROMIUM'] = old
        cwd, cmd, env = calls[0]
        self.assertEqual(cwd, core)
        self.assertEqual(cmd[:2], ('node', '--test'))
        self.assertIn('extensions/surface/test/browser/*.browser.js', cmd)
        self.assertEqual(env.get('JXG_REQUIRE_BROWSER'), '1')
        rendered = [c[1][2] for c in calls if c[1][:2] == ('quarto', 'render')]
        self.assertEqual(rendered, [p + '.qmd' for p in
                                    ('surface', 'horizontal', 'clock', 'inline', 'scene3d', 'gallery')])
        cwd, cmd, env = calls[-1]
        self.assertEqual((cwd, cmd[1:]), (ext, ('tests/linked.py',)))
        self.assertEqual(env.get('CHROMIUM'), '/opt/chrome')

    @unittest.skipIf(yaml is None, 'PyYAML is not installed')
    def test_workflow_runs_browser_gate_before_publish(self):
        jobs = yaml.safe_load(WORKFLOW.read_text())['jobs']
        steps = jobs['build']['steps']
        runs = [s.get('run', '') for s in steps]
        build = next(i for i, r in enumerate(runs) if 'scripts/build-jsx-3d.py' in r)
        self.assertIn('--browser', runs[build].split())
        install = next(i for i, r in enumerate(runs) if 'playwright' in r and 'install' in r)
        self.assertLess(install, build)
        self.assertIn('--with-deps chromium', runs[install])
        self.assertIn('NODE_PATH=', runs[install])
        self.assertIn('pip', runs[install])
        self.assertEqual(jobs['publish']['needs'], 'build')



class LessonMath(unittest.TestCase):
    def test_mathml_source_is_hidden_even_without_native_semantics(self):
        # Older webviews can display both branches of a MathML <semantics>.
        css = (C / '_jsx-3d/style.css').read_text()
        self.assertRegex(css, r'math\s+annotation\s*\{\s*display:\s*none\b')

    def test_optimization_requires_typeset_subscripts(self):
        build = load()
        # These used to be literal underscores in the lesson paragraph.
        with self.assertRaisesRegex(ValueError, 'optimize'):
            build.check_math('optimize', '<p>D = f_xx f_yy − f_xy²</p>')
        build.check_math('optimize', '<math><msub><mi>f</mi><mi>xy</mi></msub></math>')

    def test_typeset_equations_work_with_no_external_renderer(self):
        build = load()
        with self.assertRaisesRegex(ValueError, 'signals'):
            build.check_math('signals', r'<p>\(I=10e^{-t}\sin t\)</p>')
        # The annotation may still include the original TeX for copying.
        build.check_math('signals', '<math><semantics><msup><mi>e</mi><mi>t</mi></msup>'
                         '<annotation encoding="application/x-tex">e^{t}</annotation></semantics></math>')

    def test_one_rendered_formula_does_not_mask_other_unrendered_formulas(self):
        build = load()
        equation = '<math><msub><mi>f</mi><mi>x</mi></msub></math>'
        for raw in ('f_xx', 'e^(-x²)', '$D_u f$', r'\(x^2\)', r'\frac{1}{2}'):
            with self.subTest(raw=raw), self.assertRaisesRegex(ValueError, 'optimize'):
                build.check_math('optimize', f'<p>{equation} and {raw}</p>')
        build.check_math('optimize', f'<p>{equation} or <code>$f_x$</code></p>')


class SpecFallback(unittest.TestCase):
    def test_generic_spec_text_is_rejected_and_authored_text_is_not(self):
        build = load()
        generic = ('<div class="jsxgraph-scene" data-linked="{}"></div>'
                   '<noscript>An interactive 3D figure with 2 objects (graph, level curves).</noscript>')
        norwegian = '<noscript>En interaktiv 3D-figur med 1 objekt (graf).</noscript>'
        authored = '<noscript>The saddle z = x² − y² with seven level curves on the floor.</noscript>'
        self.assertTrue(re.search(build.GENERIC_FALLBACK, generic))
        self.assertTrue(re.search(build.GENERIC_FALLBACK, norwegian))
        self.assertFalse(re.search(build.GENERIC_FALLBACK, authored))


if __name__ == '__main__':
    unittest.main(verbosity=2)
