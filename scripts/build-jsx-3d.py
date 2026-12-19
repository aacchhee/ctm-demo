"""Build only the surface site, using the two immutable fork revisions."""
from hashlib import sha256
from pathlib import Path
import json
import re
import shutil
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
pages = root / '_jsx-3d'
pins = json.loads((pages / 'pins.json').read_text())


def run(cwd, *cmd):
    print('+', *cmd, flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def checkout(parent, name):
    ref = pins[name]
    if not re.fullmatch('[a-f0-9]{40}', ref):
        raise ValueError(f'Expected immutable {name} commit')
    path = parent / name
    run(parent, 'git', 'init', '--quiet', name)
    run(path, 'git', 'fetch', '--quiet', '--depth=1', f'https://github.com/aacchhee/{name}.git', ref)
    run(path, 'git', 'checkout', '--quiet', '--detach', ref)
    if subprocess.check_output(['git','rev-parse','HEAD'],cwd=path,text=True).strip() != ref:
        raise ValueError(f'Unexpected revision for {name}')
    return path


def assemble(work):
    core = checkout(work, 'jsxgraph')
    ext = checkout(work, 'jsxgraph-quarto')
    runtime = json.loads((ext/'surface-runtime.json').read_text())
    if runtime['commit'] != pins['jsxgraph']:
        raise ValueError('The extension must be tested against the selected JSXGraph commit.')
    run(core, 'npm', 'ci', '--no-audit', '--no-fund')
    run(core, 'make', 'core')
    run(core, 'node', '--test', 'extensions/surface/math.test.cjs')
    run(ext, 'python3', 'scripts/sync-surface.py')
    run(ext, 'python3', 'scripts/sync-surface.py', '--check')
    run(ext, 'node', '--test', 'tests/board-layout.test.mjs', 'tests/graph-editor.test.mjs')
    lesson = work / 'lesson'
    lesson.mkdir()
    for pattern in ('*.qmd','*.yml','*.svg','*.css'):
        for file in pages.glob(pattern):
            shutil.copy2(file,lesson)
    # Link the maintainer guide to the source behind this specific build.
    guide = lesson/'maintainers.qmd'
    guide.write_text(guide.read_text().replace('JSXGRAPH_REV', pins['jsxgraph'])
                     .replace('QUARTO_REV', pins['jsxgraph-quarto']))
    shutil.copytree(ext/'_extensions/jsxgraph',lesson/'_extensions/jsxgraph')
    (lesson/'examples').mkdir()
    for name in ('parent.lua','parent.js'):
        shutil.copy2(ext/'examples'/name, lesson/'examples')
    run(lesson, 'quarto', 'render')
    site = lesson/'_site'
    licenses = site/'licenses'
    licenses.mkdir(exist_ok=True)
    for file in ['LICENSE.MIT','LICENSE.LGPL','COPYRIGHT']:
        shutil.copy2(core/file,licenses/(file+'.txt'))
    shutil.copy2(ext/'LICENSE',licenses/'extension.txt')
    # Preserve the plain demo's original relative URLs.
    plain = site/'extensions/surface'
    plain.mkdir(parents=True)
    for file in (core/'extensions/surface').iterdir():
        if file.suffix in ('.js','.html','.css'):
            shutil.copy2(file, plain)
    (site/'distrib').mkdir()
    for file,digest in runtime['sha256'].items():
        shutil.copy2(core/'distrib'/file,site/'distrib')
        files = list((site/'site_libs').rglob(file))
        if len(files)!=1 or sha256(files[0].read_bytes()).hexdigest()!=digest:
            raise ValueError(f'Failed runtime identity check: {file}')
    record = dict(pins, runtime=runtime['sha256'],quarto=subprocess.check_output(['quarto','--version'],text=True).strip())
    (site/'build.json').write_text(json.dumps(record,indent=2)+'\n')
    for page, count in {'index':1,'lessons':5,'question':1,'signals':2,'authoring':0,'maintainers':0}.items():
        html = (site/(page+'.html')).read_text()
        loaders = re.findall(r'<script\b[^>]*src="[^"]*linked-loader\.js"', html)
        if html.count('data-linked=') != count or len(loaders) != int(bool(count)):
            raise ValueError('Unexpected scene count on '+page)
        if re.search(r'<(?:script|link)\b[^>]*(?:href|src)="(?:https?:)?//',html):
            raise ValueError('External page dependency on '+page)
    guide_html = (site/'maintainers.html').read_text()
    if not all(revision in guide_html for revision in pins.values()):
        raise ValueError('Missing pinned source links in the maintainer guide')
    if (site/'lessons.html').read_text().count('<msqrt>') < 2:
        raise ValueError('Missing MathML radicals in the lessons')
    if not list((site/'site_libs').rglob('parent.js')):
        raise ValueError('Missing local checker')
    return site


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='surface-') as tmp:
        output=assemble(Path(tmp))
        dest=pages/'_site'
        if dest.exists():
            dest.rename(Path(tmp)/'previous-build')
        shutil.copytree(output,dest)
        print('Built',dest)
