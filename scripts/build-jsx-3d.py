"""Build only the surface site, using the two immutable fork revisions.

Default (CI): fetch the exact commits in _jsx-3d/pins.json, run npm ci,
make core surface, the plugin and extension tests, the strict staging with
its hash check, and the Quarto render. Every page check below applies.

--local (development only, never in CI): build from the sibling working trees
../jsxgraph and ../jsxgraph-quarto as they are, including uncommitted files.
The trees are copied (git ls-files -co --exclude-standard, plus distrib/),
node_modules is symlinked instead of npm ci, the staging runs with --dev and
the site_libs copies are checked against the locally built distrib files
instead of the pins. build.json then records "local": true.
"""
import argparse
from hashlib import sha256
from html import unescape
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
pages = root / '_jsx-3d'
pins = json.loads((pages / 'pins.json').read_text())

# data-linked hosts per page. Inline pages have no iframes; index and question are eager frames.
COUNTS = {'index': 1, 'lessons': 5, 'question': 1, 'signals': 2, 'plot3d': 2,
          'gallery': 7, 'optimize': 2, 'authoring': 0, 'maintainers': 0}
INLINE = {'lessons', 'signals', 'plot3d', 'gallery', 'optimize'}
# One window per scene, in page order, each shared through the page address.
WINDOWS = {'gallery': ['mobius', 'intersect', 'vectors', 'wave', 'coordinates', 'planes', 'frenet'],
           'optimize': ['critical', 'lagrange']}
PLAIN = ('.html', '.css', '.json')


def run(cwd, *cmd):
    print('+', *cmd, flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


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


def assemble(work, local):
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
    run(core, 'make', 'surface')
    run(core, 'node', '--test', 'extensions/surface/test/*.test.js')
    if local:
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
    guide = lesson / 'maintainers.qmd'
    guide.write_text(guide.read_text().replace('JSXGRAPH_REV', revisions['jsxgraph'])
                     .replace('QUARTO_REV', revisions['jsxgraph-quarto']))
    shutil.copytree(ext / '_extensions/jsxgraph', lesson / '_extensions/jsxgraph')
    (lesson / 'examples').mkdir()
    for name in ('parent.lua', 'parent.js'):
        shutil.copy2(ext / 'examples' / name, lesson / 'examples')
    run(lesson, 'quarto', 'render')
    site = lesson / '_site'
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
    record = dict(revisions, runtime=expected,
                  quarto=subprocess.check_output(['quarto', '--version'], text=True).strip())
    if local:
        record['local'] = True
    (site / 'build.json').write_text(json.dumps(record, indent=2) + '\n')
    check_pages(site, revisions)
    return site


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


def check_pages(site, revisions):
    for page, count in COUNTS.items():
        html = (site / (page + '.html')).read_text()
        loaders = re.findall(r'<script\b[^>]*src="[^"]*linked-loader\.js"', html)
        found = hosts(html)
        if html.count('data-linked=') != count or len(found) != count or len(loaders) != int(bool(count)):
            raise ValueError('Unexpected scene count on ' + page)
        if re.search(r'<(?:script|link)\b[^>]*(?:href|src)="(?:https?:)?//', html):
            raise ValueError('External page dependency on ' + page)
        if page in INLINE and ('<iframe' in html or any(tag != 'div' for tag, _ in found)):
            raise ValueError('Expected inline scenes without frames on ' + page)
        if page not in INLINE and any(tag != 'iframe' or cfg.get('mode') != 'eager' for tag, cfg in found):
            raise ValueError('Expected an eager assessed frame on ' + page)
        if page in WINDOWS:
            check_windows(page, html, WINDOWS[page])
    guide_html = (site / 'maintainers.html').read_text()
    if not all(revision in guide_html for revision in revisions.values()):
        raise ValueError('Missing pinned source links in the maintainer guide')
    if (site / 'lessons.html').read_text().count('<msqrt>') < 2:
        raise ValueError('Missing MathML radicals in the lessons')
    if not list((site / 'site_libs').rglob('parent.js')):
        raise ValueError('Missing local checker')
    scenes = json.loads(next((site / 'site_libs').rglob('scenes.json')).read_text())['scenes']
    missing = [name for names in WINDOWS.values() for name in names if name not in scenes]
    if missing or 'plot3d' not in scenes or 'parametric' not in scenes:
        raise ValueError('Missing scenes in scenes.json: ' + ', '.join(missing))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--local', action='store_true',
                        help='build from ../jsxgraph and ../jsxgraph-quarto as they are (development only)')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='surface-') as tmp:
        output = assemble(Path(tmp), args.local)
        dest = pages / '_site'
        if dest.exists():
            dest.rename(Path(tmp) / 'previous-build')
        shutil.copytree(output, dest)
        print('Built', dest, '(local working trees)' if args.local else '')
