# Review and approve variants in GitHub

## Review a proposed set before publication

After a push to main, **Publish the course** checks the proposed questions.
If a decision is needed the current site stays online. Open **Check the
proposed question variants** and follow the link in the pull request.
Check each question, answer and explanation. Check any diagrams in the
rendered preview too.

Use **Review changes** and **Approve** only if you accept the whole set.
A teacher with write access must do this. Wait until the proposed changes
show the saved histories in `_variants/`. Check those files before merging.
If a question changes, close the old proposal and review the new one.
For a partial decision use the individual question tools in the
[authoring guide](../_includes/stack/README.md).

## Retry a review

If GitHub returns HTTP 403 when opening the pull request, the run summary
links to a read-only copy of the questions and answers. The previous site
stays online. Reading the page does not approve anything.

A maintainer can check **Settings → Actions → General → Workflow permissions**
for **Allow GitHub Actions to create and approve pull requests**. Once the
workflow can open pull requests, choose **Re-run all jobs** on the latest
push to main. The workflow reuses a saved page only if it matches the new
build and is the only change from that course commit. Let the workflow open
the pull request. The approval step checks that the bot opened it.

## Older manual checklists

A maintainer can still start
**Variants** manually on the pull request's branch with its current commit and
pull request number. The preview workflow listens for completed runs. Editing
a bot checklist alone will not start **Variants record decisions**. That
workflow must be started from the default branch with the pull request and
bot comment identifiers. Verify the resulting history before merging.

## Checklist guidance

- Open **Preview card** to inspect the question, worked solution and teacher
  answer. The student preview includes the normal Check controls.
- Tick individual candidates in the bot's comment, or tick **Approve all passing
  variants of this question**. GitHub repository write access is required.
- When dispatched, the bot records decisions on the same pull-request branch and explicitly starts
  checks for that new commit. Wait for **variants / check** on the new head.
- To reject a numbered candidate, edit the same bot comment and add
  `/variants reject 3 "reason"`. For a new candidate, the review page can export
  the complete manifest through **Copy file** and **Open in GitHub editor**.
- **Generate 25 more** opens GitHub's Actions form with the exact branch, pull
  request, head and question inputs to use. New candidates need their own approval.

When using these manual checklists, check that each decision was saved.

- Only ticks in the bot's comment on an **open** pull request record
  decisions. The review page previews and exports; it records nothing. Ticks
  on a merged or closed pull request are refused ("recording requires an open
  same-repository PR"), so questions still waiting for decisions get fresh
  checklists on the next open pull request.
- Tick one checklist at a time. Ticks in quick succession share one queue, and
  a queued decision can be cancelled while the boxes stay ticked: after each
  tick, wait for the bot's recording commit and a green **variants / check**
  on that new head.
- Merge only after the last recording commit is on the branch and its
  **variants / check** is green. Merging earlier loses the decisions.

Approvals apply only to the exact tested candidate and content hash. Changing a
question may require another review; existing approvals are retained when their
mathematics and rendered content stay current. Unapproved questions block student
publication, while their review pages remain available separately.

## Automated regression

[Variants automated approval regression](https://github.com/aacchhee/ctm-demo/actions/workflows/variants-integration.yml)
is started manually in Actions. It generates and tests 25 candidates for a
disposable question, processes the bot's bulk-approval format, records all 25,
renders the approved student payload, rejects stale or unauthenticated decisions,
and generates another batch without changing the existing approvals. It needs
no manual approvals and does not edit the course's manifests.

A course with no native variant questions has no approval requirement. The
regression also discovers a variant-free course with ordinary mathematics and
Python exercises and verifies that generation is never called, no manifest is
created and the approval check passes. This keeps ordinary Ingmat3a CI independent
of the variants authoring flow.

The repeatable regression uses the real native generator, checklist planner,
leased writer, approval gate and Quarto renderer. It does not call GitHub to make
teaching decisions. Live comment recording and exact-head workflow dispatch are
verified separately during installation.

## Tooling provenance

The [review tools](variants-tooling.md) use the same component commits as the
course. The producer inventory binds the student pin, component revisions,
file hashes, configuration, workflows and bootstrap scripts to the default
branch. Privileged jobs validate the pull request commit and artifact digest.
They never execute the pull request's code.
