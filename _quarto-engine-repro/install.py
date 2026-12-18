#!/usr/bin/env python3
"""Install one pinned Linux x86_64 release in a new directory (CI helper)."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tarfile

version, destination = sys.argv[1:]
manifest = json.loads(Path(__file__).with_name("releases.json").read_text())
release = manifest["releases"][version]
dest = Path(destination).resolve()
dest.mkdir(parents=True, exist_ok=False)
archive = dest / release["asset"]
subprocess.run(["curl", "--fail", "--location", "--retry", "3",
                "--output", str(archive), release["url"]], check=True)
with archive.open("rb") as stream:
    digest = hashlib.file_digest(stream, "sha256").hexdigest()
if digest != release["sha256"]:
    raise SystemExit(f"SHA256 mismatch: {digest}")
with tarfile.open(archive, "r:gz") as tar:
    tar.extractall(dest, filter="data")
binary = dest / release["binary"]
subprocess.run([str(binary), "--version"], check=True)
(dest / "binary-path.txt").write_text(str(binary) + "\n")
