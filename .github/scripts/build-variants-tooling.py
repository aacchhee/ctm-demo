#!/usr/bin/env python3
"""Refresh the review receipt after updating the course and component pins."""
import argparse
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('bootstrap', Path(__file__).with_name('bootstrap-variants.py'))
bootstrap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bootstrap)


def build(package, root=ROOT):
    receipt = (package / 'resolved-repos.json').read_bytes()
    refs, inventory = bootstrap.read_inventory(root, receipt)
    files = {}
    for component in bootstrap.COMPONENTS:
        folder = package / '_extensions' / component
        for path in folder.rglob('*'):
            if path.is_symlink():
                raise ValueError('Unexpected package symlink')
            name = path.relative_to(package).as_posix()
            if path.is_file() and name != bootstrap.RECEIPT:
                files[name] = path.read_bytes()
    bootstrap.verify(inventory, files)
    # The same sources must reproduce the same bytes on a clean runner.
    bootstrap.verify(inventory, bootstrap.reconstruct(refs, inventory, root))
    (root / '.github/variants-tooling/package.json').write_bytes(receipt)
    return len(inventory)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--package', required=True, type=Path)
    args = parser.parse_args()
    print('Verified source files:', build(args.package))
