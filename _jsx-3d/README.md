# Surface demo

The public development site is https://aacchhee.github.io/ctm-demo/jsx-3d/ .
The source lives on `feature/linked-surface`. The regular site, main branch,
CTM pins and course materials are independent.

Use Python 3.12, GNU Make, Node 24.19.0 and Quarto 1.8.27. From ctm-demo:

```sh
python3 scripts/build-jsx-3d.py
python3 -m http.server 4321 --directory _jsx-3d/_site --bind 127.0.0.1
```

The build fetches the exact two Git objects in pins.json into temporary
checkouts. It runs npm ci, make core, the extension staging and test commands,
and a standalone Quarto website render. The site uses the compiled local
runtime in both the plain and Quarto demos. build.json records the selected
revisions and the runtime digests. Only the local HTTP server is needed to
browse the finished site. No npm or Quarto tools run in a visitor's browser.

## Updates

1. Push the plugin changes to the JSXGraph fork. Build that commit with
   `npm ci && make core`. Update the JSXGraph revision and verify the JS and CSS
   digests in the Quarto fork's surface-runtime.json. Stage and test its scenes.
2. Push the tested Quarto revision. Update both full commit IDs in pins.json
   here. A dependency repository push by itself cannot change a pinned site.
3. Relevant pull requests run the separate read-only demo build. Changes to
   the pages, pins, builder or workflow pushed to feature/linked-surface also
   publish the built output to the jsx-3d directory of gh-pages. Both publishers
   use the same Pages concurrency group and retain other directories.

For a manual rebuild, use **Re-run all jobs** on the most recent successful
feature-branch push in the JSXGraph 3D demo workflow. With GitHub CLI:

```sh
gh run list --branch feature/linked-surface --event push --json workflowName,databaseId,headSha
gh run rerun RUN_ID
gh run watch RUN_ID --exit-status
```

Choose the current head's JSXGraph 3D demo run. GitHub only exposes the
workflow_dispatch button for a workflow on the default branch.
The Norwegian practice question uses a local checker and a sandboxed
assessment bridge. No answers are uploaded. See the pinned Quarto checkout's
docs/surface.md for the separate CTM offline limitation.
