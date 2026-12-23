"""Build a separate, self-hosted Quarto page for the demo's three CTM STACK cards."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile


REVISIONS = {
    'ctm-stack': 'ae4fc32c600387a18e1ed134d1d8b6cf43632055',
    'ctm-checkers': 'd3a698dc7d0e58922de1f962f9a4a507eefe98de',
    'ctm-libs': '0c21aa4414d0de22706e40969afddf14a134c51f',
}
MATHJAX = '3.2.2'
MATHJAX_SHA256 = '1b9c0a1c44df864e915690558e72adb9cc5203360daefd385084ced3b6c64c09'
QUESTIONS = ('flood', 'fold', 'waves')


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def run(cwd, *args, env=None):
    subprocess.run(args, cwd=cwd, env=env, check=True)


def install(work, extensions):
    # Use the same component setup as ctm-stack's own CI, with immutable refs.
    for name, revision in REVISIONS.items():
        repo = work / name
        run(work, 'git', 'init', '-q', name)
        url = f'https://github.com/Erasmus-CTM/{name}.git'
        run(repo, 'git', 'fetch', '-q', '--depth=1', url, revision)
        run(repo, 'git', 'checkout', '-q', '--detach', revision)
        if subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=repo, text=True).strip() != revision:
            raise ValueError(f'Unexpected {name} revision')
        shutil.copytree(repo / '_extensions' / name, extensions / name)
    run(work, sys.executable, 'ctm-checkers/tools/build_authoring.py',
        '--install-extension', extensions / 'ctm-checkers')
    runtime = work / '_ctm-stack-native'
    run(work, sys.executable, extensions / 'ctm-stack/stage-native.py', '--download', '--output', runtime)
    return runtime


def mathjax(work, assets, out):
    # STACK invokes its own TeX loader on the card. Keep the loader, extensions
    # and fonts here and omit the other top-level MathJax application bundles.
    config = json.loads(assets.read_text())
    if config['assets']['mathjax3']['version'] != MATHJAX:
        raise ValueError('The local MathJax pin must match ctm-libs')
    run(work, 'npm', 'pack', '--silent', '--ignore-scripts', f'mathjax@{MATHJAX}')
    archive = work / f'mathjax-{MATHJAX}.tgz'
    if digest(archive) != MATHJAX_SHA256:
        raise ValueError('Unexpected MathJax archive')
    with tarfile.open(archive) as package:
        package.extractall(work, filter='data')
    module = work / 'package'
    out.mkdir()
    shutil.copy2(module / 'LICENSE', out / 'LICENSE.txt')
    for asset in (module / 'es5').iterdir():
        if asset.is_dir():
            shutil.copytree(asset, out / 'es5' / asset.name)
    shutil.copy2(module / 'es5/tex-chtml.js', out / 'es5')
    config['assets']['mathjax3']['cdn'] = 'mathjax/'
    assets.write_text(json.dumps(config))


def notices(out, extensions, source_offer):
    demo = Path(__file__).resolve().parents[2]
    revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=demo, text=True).strip()
    jsxgraph = json.loads((demo / '_jsx-3d/pins.json').read_text())['jsxgraph']
    shutil.copytree(demo / 'LICENSES', out / 'licenses/ctm-demo/LICENSES')
    links = [f'https://github.com/aacchhee/ctm-demo/tree/{revision}',
             (demo / 'LICENSE').read_text().replace('LICENSES/', 'licenses/ctm-demo/LICENSES/'),
             'Third-party sources and licences', '']
    for name, revision in REVISIONS.items():
        links.append(f'https://github.com/Erasmus-CTM/{name}/tree/{revision}')
        origin = extensions / name
        for path in sorted(origin.rglob('*')):
            if path.is_file() and (path.name.startswith(('NOTICE', 'LICENSE', 'COPYING', 'GPL-'))
                                   or path.parent.name == 'LICENSES'):
                target = out / 'licenses' / name / path.relative_to(origin)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(path, target)
                links.append(target.relative_to(out).as_posix())
    links += ['', 'The demo frame loads jsxgraph-3d.js in place of the stock JSXGraph core.',
              'The demo host accepts the typed answer if the optional board reports a failure.',
              'The pinned source follows. See ../build.json for any local changes.',
              f'https://github.com/aacchhee/jsxgraph/tree/{jsxgraph}',
              '../licenses/LICENSE.MIT.txt', '../licenses/LICENSE.LGPL.txt', '../licenses/COPYRIGHT.txt',
              'MathJax ' + MATHJAX, 'mathjax/LICENSE.txt', '', source_offer.read_text()]
    (out / 'sources.txt').write_text('\n'.join(links))


def fixed_questions(page, names):
    """Accept only single, deterministic Maxima questions on this demo page.

    CTM encodes even a constant exercise in a one-entry list. Keep that
    grading payload intact and omit the optional version toolbar entirely.
    """
    cards = re.findall(r'<script type="application/json" class="ctm-stack-data">(.*?)</script>', page, re.S)
    payloads = [json.loads(card) for card in cards]
    if [data['id'] for data in payloads] != list(names):
        raise ValueError('Unexpected fixed STACK questions')
    for data in payloads:
        variables = data['backend']['question']['native']['compiled']['variables']
        if variables['random'] is not False or len(data['variants']) != 1:
            raise ValueError('The demo requires one fixed question per card')
    page, count = re.subn(r'<div class="stack-toolbar"[^>]*>.*?</div>', '', page, flags=re.S)
    if count != len(names):
        raise ValueError('Unexpected STACK toolbar markup')
    return page


def insert_reviews(page):
    """Use each fixed variant's own review paragraph next to its result."""
    empty = '<div class="stack-generalfeedback" hidden=""></div>'
    cards = re.findall(r'<script type="application/json" class="ctm-stack-data">(.*?)</script>', page, re.S)
    if page.count(empty) != len(cards):
        raise ValueError('Unexpected STACK review markup')
    for card in cards:
        review = json.loads(card)['variants'][0]['display']['generalfeedback_html']
        if not re.fullmatch(r'<p>[^<>]+</p>', review):
            raise ValueError('Expected a plain review paragraph')
        page = page.replace(empty, f'<div class="stack-generalfeedback">{review}</div>', 1)
    return page


def allow_typed_answers(host):
    """Only these optional plots share an answer with an ordinary text field."""
    source = host.read_text()
    guard = 'if (!this.ready) { this.mount(); return Promise.resolve(false); }'
    if source.count(guard) != 1:
        raise ValueError('Unexpected board readiness check in the pinned host')
    # Wait for a healthy board to flush. After a reported failure the parent
    # field is the only available answer. A board still loading must wait.
    host.write_text(source.replace(guard, 'if (!this.ready && this.error) return Promise.resolve(true);\n      ' + guard))


def build(site, bundle, work):
    out = site / 'stack'
    if bundle != out / 'jsxgraph-3d.js':
        raise ValueError('Stage the combined bundle under stack/ before the native build')
    project = work / 'questions'
    project.mkdir()
    (project / '_quarto.yml').write_text('project:\n  type: website\nwebsite:\n  search: false\n')
    shutil.copy2(Path(__file__).with_suffix('.qmd'), project / 'index.qmd')
    for name in QUESTIONS:
        shutil.copy2(out / f'{name}.xml', project)
    extensions = project / '_extensions'
    runtime = install(work, extensions)
    mathjax(work, extensions / 'ctm-libs/assets.json', work / 'mathjax')
    env = dict(os.environ, CTM_COMPONENT_DEV='1', CTM_STACK_PYTHON=sys.executable,
               CTM_STACK_NATIVE_PACKAGE=str(runtime), CTM_CHECKERS_SOURCE=str(work / 'ctm-checkers'),
               CTM_LIBS_EXTENSION=str(extensions / 'ctm-libs'), CTM_CHECKERS_EXTENSION=str(extensions / 'ctm-checkers'))
    run(project, 'quarto', 'render', env=env)
    rendered = project / '_site'
    shutil.move(work / 'mathjax', rendered / 'mathjax')
    page = fixed_questions((rendered / 'index.html').read_text(), QUESTIONS)
    (rendered / 'index.html').write_text(insert_reviews(page))
    for name in QUESTIONS:
        if f'data-stack-id="{name}" data-backend="maxima"' not in page:
            raise ValueError(f'Missing Maxima card for {name}')
    if page.count('data-mathjax="mathjax/es5/tex-chtml.js"') != len(QUESTIONS):
        raise ValueError('Expected a local MathJax loader for every card')
    if re.search(r'<(?:script|link)\b[^>]*(?:href|src)="(?:https?:)?//', page):
        raise ValueError('Remote resource on the native page')
    [offer] = rendered.rglob('SOURCE-OFFER.txt')
    [board] = rendered.rglob('board.html')
    host = board.with_name('host.js')
    allow_typed_answers(host)
    # Keep the original sandbox, CSP, frame.js,
    # CSS and STACK bindings intact. Only these three cards use the 3D build.
    template = board.read_text()
    if template.count('src="jsxgraphcore.min.js"') != 1:
        raise ValueError('Unexpected CTM board template')
    src = Path(os.path.relpath(rendered / bundle.name, board.parent)).as_posix()
    template = re.sub(r'<!--.*?-->', '<!-- 3D demo. See stack/sources.txt -->', template, count=1, flags=re.S)
    board.write_text(template.replace('src="jsxgraphcore.min.js"', f'src="{src}"'))
    board.with_name('jsxgraphcore.min.js').unlink()
    notices(rendered, extensions, offer)
    spec = json.loads((runtime / 'package.json').read_text())
    for group, entries in [('runtime', spec['runtimeAssets']), ('stack', spec['stackFiles'])]:
        for entry in entries:
            installed = offer.parent / group / entry['path']
            if digest(installed) != entry['sha256']:
                raise ValueError(f'Unexpected bytes in the rendered runtime at {installed}')
    provenance = json.loads((extensions / 'ctm-stack/stack-board/PROVENANCE.json').read_text())
    binding = digest(board.with_name('stackjsxgraph.classic.js'))
    if binding != provenance['derived']['stackjsxgraph.classic.js']['sha256']:
        raise ValueError('The rendered STACK binding differs from CTM')
    record = dict(REVISIONS, cas='maxima', runtime=spec['runtimeTag'], releaseSHA256=spec['releaseRecordSha256'],
                  stack=provenance['revision'], bindingSHA256=binding,
                  mathjax=MATHJAX, mathjaxSHA256=MATHJAX_SHA256,
                  hostSHA256=digest(host), board=board.relative_to(rendered).as_posix(), bundleSHA256=digest(bundle),
                  sourceOffer=offer.relative_to(rendered).as_posix(),
                  questions={name: digest(project / f'{name}.xml') for name in QUESTIONS})
    (rendered / 'build.json').write_text(json.dumps(record, indent=2) + '\n')
    shutil.copytree(rendered, out, dirs_exist_ok=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    parser.add_argument('bundle', type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='ctm-native-') as work:
        build(args.site.resolve(), args.bundle.resolve(), Path(work))
