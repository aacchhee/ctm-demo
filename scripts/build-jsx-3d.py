"""Build only the surface site, using the two immutable fork revisions.

Default (CI): fetch the exact commits in _jsx-3d/pins.json, run npm ci,
make core surface scene, the plugin and extension tests, the strict staging with
its hash check, and the Quarto render. Every page check below applies.

--local (development only, never in CI): build from the sibling working trees
../jsxgraph and ../jsxgraph-quarto as they are, including uncommitted files.
The trees are copied (git ls-files -co --exclude-standard, plus distrib/),
node_modules is symlinked instead of npm ci, the staging runs with --dev and
the site_libs copies are checked against the locally built distrib files
instead of the pins. build.json then records "local": true. A local build
also compares itself with the pins: when pins.json does not name the sibling
HEADs, a sibling has uncommitted changes to tracked files, or the built bundles
differ from surface-runtime.json, it prints a warning that lists each mismatch
and records the list as "drift" in build.json. --require-pins makes that an error.

--browser (CI passes it): also run the JSXGraph browser suite with
JXG_REQUIRE_BROWSER=1, so a missing Playwright fails instead of skipping, and
render the Quarto extension's example pages and run its tests/linked.py. Needs
Node Playwright with Chromium (NODE_PATH) and Python Playwright. tests/linked.py
uses $CHROMIUM, else the default headless Chromium launched by Node Playwright.
"""
import argparse
from hashlib import sha256
from html import unescape
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
pages = root / '_jsx-3d'
pins = json.loads((pages / 'pins.json').read_text())

# data-linked hosts per page. Inline pages have no iframes; index and question are eager frames.
COUNTS = {'index': 1, 'lessons': 5, 'question': 1, 'signals': 2, 'plot3d': 2,
          'gallery': 7, 'optimize': 2, 'authoring': 0, 'maintainers': 0}
LABS = ('pendulums', 'valley', 'bifurcation', 'springs', 'flood', 'waves', 'scan', 'knot', 'railway')
COUNTS.update({'stack': 0, 'cube': 0, 'compare': 0, 'walkthrough': 0, 'labs': 0, **{'lab-' + name: 0 for name in LABS}})
INLINE = {'lessons', 'signals', 'plot3d', 'gallery', 'optimize'}
# One window per scene, in page order, each shared through the page address.
WINDOWS = {'gallery': ['mobius', 'intersect', 'vectors', 'wave', 'coordinates', 'planes', 'frenet'],
           'optimize': ['critical', 'lagrange']}
PLAIN = ('.html', '.css', '.json')
# The text linked.lua writes for a block with spec but no fallback (it also warns at render time).
GENERIC_FALLBACK = r'<noscript>\s*(?:An interactive 3D figure with |En interaktiv 3D-figur med )'
# The extension pages tests/linked.py expects to be rendered (see its docstring).
LINKED_PAGES = ('surface', 'horizontal', 'clock', 'inline', 'scene3d', 'gallery')


def run(cwd, *cmd, env=None):
    print('+', *cmd, flush=True)
    subprocess.run(cmd, cwd=cwd, check=True, env=env)


def digest(path):
    return sha256(Path(path).read_bytes()).hexdigest()


def checkout(parent, name):
    ref = pins[name]
    if not re.fullmatch('[a-f0-9]{40}', ref):
        raise ValueError(f'Expected immutable {name} commit')
    path = parent / name
    run(parent, 'git', 'init', '--quiet', name)
    run(path, 'git', 'fetch', '--quiet', '--depth=1', f'https://github.com/aacchhee/{name}.git', ref)
    run(path, 'git', 'checkout', '--quiet', '--detach', ref)
    if subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=path, text=True).strip() != ref:
        raise ValueError(f'Unexpected revision for {name}')
    return path


def copy_tree(source, parent, extra=()):
    """Copy a working tree (tracked and untracked, not ignored files) plus `extra` directories."""
    path = parent / source.name
    listed = subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard', '-z'], cwd=source)
    for name in filter(None, listed.decode().split('\0')):
        file = source / name
        if file.is_file():      # skips files deleted in the working tree
            (path / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(file, path / name)
    for name in extra:
        shutil.copytree(source / name, path / name, dirs_exist_ok=True)
    return path


def head(path):
    return subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=path, text=True).strip()


def pin_drift(core, sources, runtime):
    """Why the strict build of the pins would not reproduce this local build, one line per mismatch."""
    drift = []
    for name, path in sources.items():
        if head(path) != pins[name]:
            drift.append(f'_jsx-3d/pins.json names {name} {pins[name]}, but ../{name} is at {head(path)}')
        changed = subprocess.check_output(['git', 'status', '--porcelain', '--untracked-files=no'],
                                          cwd=path, text=True).splitlines()
        if changed:
            drift.append(f'../{name} has uncommitted changes to {len(changed)} tracked files')
    if runtime['commit'] != pins['jsxgraph']:
        drift.append(f"surface-runtime.json names jsxgraph {runtime['commit']}, "
                     f"but pins.json names {pins['jsxgraph']}")
    for name, value in runtime['sha256'].items():
        built = digest(core / 'distrib' / name)
        if built != value:
            drift.append(f'surface-runtime.json records {name} as {value}, but this build made {built}')
    return drift


def warn_drift(drift):
    print('\nWARNING: this local build is not what the pins build. The strict build (CI) would '
          'fail or differ:', *('  - ' + line for line in drift),
          'Commit, update surface-runtime.json and _jsx-3d/pins.json as the maintainer guide '
          'describes, then build without --local.\n', sep='\n', file=sys.stderr, flush=True)


def headless_chromium(core):
    """Resolve the actual default browser without assuming a particular Playwright cache layout."""
    # chromium.executablePath() points at full Chrome even when launch() uses
    # chrome-headless-shell. The two composite SwiftShader frames differently.
    return subprocess.check_output(['node', '-e', """
        require('playwright').chromium.launchServer({headless: true}).then(async server => {
            try {
                console.log(server.process().spawnfile);
            } finally {
                await server.close();
            }
        });
    """], cwd=core, text=True).strip()


def browser_tests(core, ext):
    """The JSXGraph browser suite, then the extension's rendered pages through tests/linked.py."""
    run(core, 'node', '--test', '--test-concurrency=1', 'extensions/surface/test/browser/*.browser.js',
        env=dict(os.environ, JXG_REQUIRE_BROWSER='1'))
    for page in LINKED_PAGES:
        run(ext, 'quarto', 'render', page + '.qmd')
    chromium = os.environ.get('CHROMIUM') or headless_chromium(core)
    print('Linked tests using', chromium, flush=True)
    run(ext, sys.executable, 'tests/linked.py', env=dict(os.environ, CHROMIUM=chromium))


def stack_bundle(distrib, expected):
    # Moodle replaces its core with overridejs, so it needs both scripts in order.
    gl = (distrib / 'jsxgraph-gl3d.js').read_bytes()
    combined = (distrib / 'jsxgraphcore.js').read_bytes() + b'\n;\n' + gl
    drift = []
    for filename, content in [('jsxgraph-gl3d.js', gl), ('jsxgraph-3d.js', combined)]:
        actual = sha256(content).hexdigest()
        if actual != expected[filename]:
            drift.append(f'pins.json records {filename} as {expected[filename]}, but this build made {actual}')
    return combined, drift


def stage_stack(core, site, strict, drift):
    run(root, sys.executable, '-B', 'scripts/labs/test_questions.py')
    combined, mismatch = stack_bundle(core / 'distrib', pins['stack'])
    if strict and mismatch:
        raise ValueError('\n'.join(mismatch))
    drift.extend(mismatch)
    out = site / 'stack'
    for src in sorted((pages / 'stack').rglob('*.xml')):
        dest = out / src.relative_to(pages / 'stack')
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dest)
    bundle = out / 'jsxgraph-3d.js'
    bundle.write_bytes(combined)
    run(root, sys.executable, 'scripts/labs/ctm_native.py', str(site), str(bundle))
    landing = (site / 'stack.html').read_text()
    practice = (out / 'index.html').read_text()
    for slug in ('flood', 'fold', 'waves'):
        if f'stack/index.html#{slug}' not in landing or f'id="{slug}"' not in practice:
            raise ValueError('Missing STACK practice link for ' + slug)
        for prefix in ('', 'moodle/'):
            filename = prefix + slug + '.xml'
            if ('stack/' + filename not in landing or filename not in practice
                    or digest(out / filename) != digest(pages / 'stack' / filename)):
                raise ValueError('Missing or changed STACK export ' + filename)
    return {f.relative_to(out).as_posix(): digest(f) for f in
            [bundle, out / 'build.json', *sorted(out.rglob('*.xml'))]}


def assemble(work, local, require_pins=False, browser=False):
    drift = []
    if local:
        source = {name: root.parent / name for name in ('jsxgraph', 'jsxgraph-quarto')}
        core = copy_tree(source['jsxgraph'], work, extra=['distrib'])
        ext = copy_tree(source['jsxgraph-quarto'], work)
        (core / 'node_modules').symlink_to(source['jsxgraph'] / 'node_modules')
        revisions = {name: head(path) for name, path in source.items()}
    else:
        core = checkout(work, 'jsxgraph')
        ext = checkout(work, 'jsxgraph-quarto')
        revisions = {name: pins[name] for name in ('jsxgraph', 'jsxgraph-quarto')}
    runtime = json.loads((ext / 'surface-runtime.json').read_text())
    if not local and runtime['commit'] != pins['jsxgraph']:
        raise ValueError('The extension must be tested against the selected JSXGraph commit.')
    if not local:
        run(core, 'npm', 'ci', '--no-audit', '--no-fund')
    run(core, 'make', 'core')
    run(core, 'make', 'surface', 'scene')
    run(core, 'node', '--test', 'extensions/surface/test/*.test.js')
    if local:
        drift = pin_drift(core, source, runtime)
        if drift and require_pins:
            raise SystemExit('The local build does not match the pins:\n  ' + '\n  '.join(drift))
        if drift:
            warn_drift(drift)
        run(ext, 'python3', 'scripts/sync-surface.py', '--dev')
    else:
        run(ext, 'python3', 'scripts/sync-surface.py')
        run(ext, 'python3', 'scripts/sync-surface.py', '--check')
    run(ext, 'node', '--test', 'tests/board-layout.test.mjs', 'tests/graph-editor.test.mjs')
    # The digests the site must serve: the pins, or in local mode what this build produced.
    expected = {name: digest(core / 'distrib' / name) if local else value
                for name, value in runtime['sha256'].items()}
    lesson = work / 'lesson'
    lesson.mkdir()
    for pattern in ('*.qmd', '*.yml', '*.svg', '*.css'):
        for file in pages.glob(pattern):
            shutil.copy2(file, lesson)
    # Link the maintainer guide to the source behind this specific build.
    comparison = lesson / 'compare.qmd'
    comparison.write_text(comparison.read_text().replace('JSXGRAPH_REV', revisions['jsxgraph']))
    guide = lesson / 'maintainers.qmd'
    guide.write_text(guide.read_text().replace('JSXGRAPH_REV', revisions['jsxgraph'])
                     .replace('QUARTO_REV', revisions['jsxgraph-quarto']).replace('DEMO_REV', head(root)))
    shutil.copytree(ext / '_extensions/jsxgraph', lesson / '_extensions/jsxgraph')
    (lesson / 'examples').mkdir()
    for name in ('parent.lua', 'parent.js'):
        shutil.copy2(ext / 'examples' / name, lesson / 'examples')
    run(root, 'node', '--test', '--test-isolation=none', 'scripts/labs/*.test.mjs')
    run(root, 'node', 'scripts/labs/pages.mjs', str(lesson))
    run(lesson, 'quarto', 'render')
    site = lesson / '_site'
    assets = site / 'labs'
    assets.mkdir(exist_ok=True)
    for file in (pages / 'labs').iterdir():
        if file.suffix in {'.js', '.css'}:
            shutil.copy2(file, assets / file.name)
    licenses = site / 'licenses'
    licenses.mkdir(exist_ok=True)
    for file in ['LICENSE.MIT', 'LICENSE.LGPL', 'COPYRIGHT']:
        shutil.copy2(core / file, licenses / (file + '.txt'))
    shutil.copy2(ext / 'LICENSE', licenses / 'extension.txt')
    # Preserve the plain demo's original relative URLs: its pages load ../../distrib/<bundle>.
    plain = site / 'extensions/surface'
    plain.mkdir(parents=True)
    for file in (core / 'extensions/surface').iterdir():
        if file.is_file() and file.suffix in PLAIN:
            shutil.copy2(file, plain)
    (site / 'distrib').mkdir()
    for file, value in expected.items():
        shutil.copy2(core / 'distrib' / file, site / 'distrib')
        files = list((site / 'site_libs').rglob(file))
        if len(files) != 1 or digest(files[0]) != value or digest(site / 'distrib' / file) != value:
            raise ValueError(f'Failed runtime identity check: {file}')
    # The standalone View3D example uses the renderer without the scene
    # bundle. It has no site_libs copy. stage_stack checks its pinned hash.
    gl = 'jsxgraph-gl3d.js'
    shutil.copy2(core / 'distrib' / gl, site / 'distrib' / gl)
    stack = stage_stack(core, site, not local or require_pins, drift)
    if digest(site / 'distrib' / gl) != digest(core / 'distrib' / gl):
        raise ValueError('The standalone WebGL renderer differs from the STACK renderer')
    # The moving intersection loads the small scene API after standalone GL3D.
    scene = 'jsxgraph-scene.js'
    shutil.copy2(core / 'distrib' / scene, site / 'distrib' / scene)
    standalone = {name: digest(site / 'distrib' / name) for name in (gl, scene)}
    if standalone[scene] != pins[scene]:
        mismatch = f'pins.json records {scene} as {pins[scene]}, but this build made {standalone[scene]}'
        if not local or require_pins:
            raise ValueError(mismatch)
        drift.append(mismatch)
    record = dict(revisions, runtime=expected, standalone=standalone, stack=stack,
                  labs={f.name: digest(f) for f in sorted(assets.iterdir())},
                  quarto=subprocess.check_output(['quarto', '--version'], text=True).strip())
    if local:
        record['local'] = True
    if drift:
        record['drift'] = drift
    (site / 'build.json').write_text(json.dumps(record, indent=2) + '\n')
    check_pages(site, revisions)
    if browser:
        browser_tests(core, ext)
        for suite in ('browser.py', 'assessment.py', 'ctm_browser.py', 'interactive.py'):
            run(root, sys.executable, 'scripts/labs/' + suite, str(site),
                env=dict(os.environ, CHROMIUM=os.environ.get('CHROMIUM') or headless_chromium(core)))
    return site, drift


def hosts(html):
    """(tag, cfg) for every data-linked host, in page order."""
    found = []
    for match in re.finditer(r'<(div|iframe)\b[^>]*\bdata-linked="([^"]*)"', html):
        found.append((match.group(1), json.loads(unescape(match.group(2)))))
    return found


def text(fragment):
    return unescape(re.sub(r'<[^>]+>', ' ', fragment)).strip()


def check_windows(page, html, names):
    """One level-2 section per window: a heading, a task paragraph, one shared inline host, a fallback."""
    sections = re.findall(r'<section\b[^>]*class="level2[^"]*"[^>]*>(.*?)</section>', html, re.S)
    windows = [s for s in sections if 'data-linked=' in s]
    if len(windows) != len(names):
        raise ValueError(f'Expected one section per window on {page}')
    for body, name in zip(windows, names):
        found = hosts(body)
        if len(found) != 1 or found[0][1].get('scene') != name:
            raise ValueError(f'Expected the {name} window on {page}')
        tag, cfg = found[0]
        if tag != 'div' or cfg.get('mode') != 'inline' or not (cfg.get('share') or {}).get('key'):
            raise ValueError(f'Expected an inline shared {name} scene on {page}')
        if not re.search(r'<h2\b', body):
            raise ValueError(f'Missing heading for {name} on {page}')
        paragraphs = [text(p) for p in re.findall(r'<p\b[^>]*>(.*?)</p>', body.split('data-linked=')[0], re.S)]
        if not any(len(p) >= 40 for p in paragraphs):
            raise ValueError(f'Missing task paragraph for {name} on {page}')
        fallback = re.search(r'data-linked="[^"]*"[^>]*></div>\s*<noscript>(.*?)</noscript>', body, re.S)
        if not fallback or len(text(fallback.group(1))) < 40:
            raise ValueError(f'Missing fallback text for {name} on {page}')


def check_math(page, html):
    """Check rendered lesson equations without mistaking examples or TeX metadata for prose."""
    prose = re.sub(r'<(math|code|pre|script|noscript|style)\b[^>]*>.*?</\1>', '', html, flags=re.S)
    for paragraph in re.findall(r'<p\b[^>]*>(.*?)</p>', prose, re.S):
        if re.search(r'\\(?:\(|\[|frac\b|sqrt\b)|\$[^\s$][^$]*\$|\bf_[xy]{1,2}\b|\w\^[({\d]', text(paragraph)):
            raise ValueError(f'Unrendered mathematics in {page}')
    # Search inside MathML, since a TeX annotation or a plain underscore is
    # not sufficient evidence that a subscript or root was typeset.
    required = {
        'index': ('msub', 1), 'optimize': ('msub', 1), 'lessons': ('msqrt', 2),
        'gallery': ('mfrac', 1), 'plot3d': ('mfrac', 1), 'signals': ('msup', 1),
        'authoring': ('msup', 1), 'question': ('msup', 1),
    }
    if page in required:
        tag, minimum = required[page]
        equations = re.findall(r'<math\b.*?</math>', html, re.S)
        if sum(eq.count(f'<{tag}>') for eq in equations) < minimum:
            raise ValueError(f'Missing MathML {tag} in {page}')


def check_pages(site, revisions):
    for page, count in COUNTS.items():
        html = (site / (page + '.html')).read_text()
        loaders = re.findall(r'<script\b[^>]*src="[^"]*linked-loader\.js"', html)
        found = hosts(html)
        if html.count('data-linked=') != count or len(found) != count or len(loaders) != int(bool(count)):
            raise ValueError('Unexpected scene count on ' + page)
        if re.search(r'<(?:script|link)\b[^>]*(?:href|src)="(?:https?:)?//', html):
            raise ValueError('External page dependency on ' + page)
        check_math(page, html)
        if page in INLINE and ('<iframe' in html or any(tag != 'div' for tag, _ in found)):
            raise ValueError('Expected inline scenes without frames on ' + page)
        if page not in INLINE and any(tag != 'iframe' or cfg.get('mode') != 'eager' for tag, cfg in found):
            raise ValueError('Expected an eager assessed frame on ' + page)
        if page in WINDOWS:
            check_windows(page, html, WINDOWS[page])
        if re.search(GENERIC_FALLBACK, html):
            raise ValueError(f'A scene block with spec on {page} has no fallback="…": its text only lists '
                             'the object types')
    catalog = (site / 'labs.html').read_text()
    for lab in LABS:
        content = (site / f'lab-{lab}.html').read_text()
        if (content.count('<h1') != 1 or f'lab-{lab}.html' not in catalog
                or f'./labs/{lab}.js' not in content or not (site / 'labs' / f'{lab}.js').is_file()
                or 'distrib/jsxgraph-surface.js' not in content or '<noscript>' not in content):
            raise ValueError('Incomplete lab page ' + lab)
    guide_html = (site / 'maintainers.html').read_text()
    if not all(revision in guide_html for revision in revisions.values()):
        raise ValueError('Missing pinned source links in the maintainer guide')
    if not list((site / 'site_libs').rglob('parent.js')):
        raise ValueError('Missing local checker')
    scenes = json.loads(next((site / 'site_libs').rglob('scenes.json')).read_text())['scenes']
    missing = [name for names in WINDOWS.values() for name in names if name not in scenes]
    if missing or 'plot3d' not in scenes or 'parametric' not in scenes:
        raise ValueError('Missing scenes in scenes.json: ' + ', '.join(missing))


def build_site(local, require_pins, browser):
    dest = pages / '_site'
    # Keep both directory renames on the destination filesystem.
    with tempfile.TemporaryDirectory(prefix='.surface-', dir=pages) as tmp:
        work = Path(tmp)
        output, drift = assemble(work, local, require_pins, browser)
        previous = work / 'previous-build'
        try:
            if dest.exists():
                dest.rename(previous)
            output.rename(dest)
        finally:
            if previous.exists() and not dest.exists():
                previous.rename(dest)
        print('Built', dest, '(local working trees)' if local else '')
        if drift:
            warn_drift(drift)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--local', action='store_true',
                        help='build from ../jsxgraph and ../jsxgraph-quarto as they are (development only)')
    parser.add_argument('--require-pins', action='store_true',
                        help='with --local: fail unless the build matches pins.json and surface-runtime.json')
    parser.add_argument('--browser', action='store_true',
                        help='also run the browser suite and tests/linked.py (needs Playwright and Chromium)')
    args = parser.parse_args()
    if args.require_pins and not args.local:
        parser.error('--require-pins needs --local; the default build always checks the pins')
    build_site(args.local, args.require_pins, args.browser)
