#!/usr/bin/env python3
"""Reconstruct the review tools from immutable, verified source files."""
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
COMPONENTS = ('ctm-assessment', 'ctm-checkers', 'ctm-libs', 'math-exercise')
RECEIPT = '_extensions/ctm-assessment/resolved-repos.json'
NATIVE = '_extensions/ctm-checkers/native-authoring/'
MAX_FILE = 16 * 1024 * 1024
MAX_TOTAL = 128 * 1024 * 1024


def read_inventory(root, receipt):
    """The default branch pins both the source commits and every installed byte."""
    record = json.loads(receipt)
    refs = json.loads((root / '.github/merged-package-refs.json').read_text())
    pins = re.findall(r'(?m)^\s*ref:\s*([a-f0-9]{40})\s*$', (root / 'quarto-extensions.yml').read_text())
    if pins != [refs['ctm-assessment']] or set(record['repositories']) != set(refs):
        raise ValueError('Review tooling must match the student package')
    for name, ref in refs.items():
        repo = record['repositories'][name]
        if (not re.fullmatch('[a-f0-9]{40}', ref) or repo['commit'] != ref
                or repo['dirty_files'] or repo['ref_override']
                or (name in COMPONENTS and repo['repository'] != 'Erasmus-CTM/' + name)):
            raise ValueError('Invalid pinned repository: ' + name)
    files = {}
    for component in COMPONENTS:
        for name, digest in record['extension_sha256'][component].items():
            path = PurePosixPath(name)
            if (path.is_absolute() or '..' in path.parts or not path.parts or '\\' in name
                    or name != path.as_posix() or not re.fullmatch('[a-f0-9]{64}', digest)):
                raise ValueError('Invalid tooling path or digest: ' + name)
            files['_extensions/' + component + '/' + name] = digest
    if not 1 <= len(files) <= 4096 or RECEIPT in files or NATIVE + 'native.json' not in files:
        raise ValueError('Invalid tooling inventory')
    return refs, files


def fetch_tree(directory, component, commit):
    """Fetch only the pinned revision into a temporary bare repo. Never run its code."""
    repo = directory / component
    subprocess.run(['git', 'init', '--bare', '-q', repo], check=True)
    subprocess.run(['git', '-C', repo, 'fetch', '--quiet', '--depth=1', '--no-tags',
                    'https://github.com/Erasmus-CTM/' + component + '.git', commit],
                   check=True, timeout=180)
    return repo


def read_blob(repo, commit, path):
    git = ['git', '--no-replace-objects', '-C', repo]
    info = subprocess.check_output([*git, 'ls-tree', '-l', commit, '--', path]).split()
    if (len(info) != 5 or info[0] not in (b'100644', b'100755') or info[1] != b'blob'
            or int(info[3]) > MAX_FILE or info[4].decode() != path):
        raise ValueError('Expected a regular source file: ' + path)
    return subprocess.check_output([*git, 'cat-file', 'blob', info[2]])


LICENSES = '_extensions/ctm-assessment/licenses/'
LICENSE_SOURCES = {
    'ctm-assessment.txt': ('ctm-assessment', 'LICENSE'),
    'ctm-assessment-NOTICE.txt': ('ctm-assessment', 'NOTICE'),
    'math-exercise-NOTICE.txt': ('math-exercise', 'NOTICE'),
}


def reconstruct(refs, inventory, root=ROOT):
    with tempfile.TemporaryDirectory() as temp:
        repos = {name: fetch_tree(Path(temp), name, refs[name]) for name in COMPONENTS}
        files = {}
        total = 0
        for name in inventory:
            component = name.split('/')[1]
            source = name
            if name == NATIVE + 'native.json':
                continue
            if name.startswith(NATIVE):
                source = 'LICENSE' if name == NATIVE + 'LICENSE' else 'authoring/' + name.removeprefix(NATIVE)
            elif name.startswith(LICENSES):
                notice = name.removeprefix(LICENSES)
                if notice == 'py-exercise-NOTICE.txt':
                    # The only required file from this fifth repository is a short notice.
                    # Include the pinned copy in the trusted inventory and verify its digest.
                    local = root / '.github/variants-tooling' / notice
                    if local.is_symlink() or not local.is_file() or local.stat().st_size > MAX_FILE:
                        raise ValueError('Expected a regular notice file')
                    source = None
                elif notice in LICENSE_SOURCES:
                    component, source = LICENSE_SOURCES[notice]
                else:
                    raise ValueError('Unknown package notice: ' + notice)
            data = local.read_bytes() if source is None else read_blob(repos[component], refs[component], source)
            total += len(data)
            if total > MAX_TOTAL:
                raise ValueError('Tooling exceeds its size budget')
            files[name] = data

    # Recreate ctm-checkers' native source inventory without importing the producer.
    native = {name.removeprefix(NATIVE): {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
              for name, data in sorted(files.items()) if name.startswith(NATIVE)}
    report = {'version': 1, 'kind': 'native-authoring', 'files': native}
    files[NATIVE + 'native.json'] = (json.dumps(report, ensure_ascii=False, indent=2) + '\n').encode()
    return files


def verify(inventory, files):
    if set(files) != set(inventory):
        raise ValueError('Tooling inventory is incomplete or has extra files')
    for name, data in files.items():
        if hashlib.sha256(data).hexdigest() != inventory[name]:
            raise ValueError('Tooling file digest mismatch: ' + name)


def materialize(root=ROOT):
    receipt = (root / '.github/variants-tooling/package.json').read_bytes()
    refs, inventory = read_inventory(root, receipt)
    files = reconstruct(refs, inventory, root)
    verify(inventory, files)
    files = {**files, RECEIPT: receipt}

    # Check the entire destination before writing. No existing course file is replaced.
    for name, data in files.items():
        path = root / name
        if any(p.is_symlink() for p in (path, *path.parents)):
            raise ValueError('Tooling destination contains a symlink')
        if any(p.exists() and not p.is_dir() for p in path.parents):
            raise ValueError('Invalid tooling parent directory')
        if path.exists() and (not path.is_file() or path.read_bytes() != data):
            raise ValueError('Tooling destination already contains different bytes: ' + name)
    for name, data in files.items():
        path = root / name
        if not path.exists():
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open('xb') as output:
                output.write(data)
    return len(files)


if __name__ == '__main__':
    print('Verified review tooling:', materialize(), 'files')
