---
name: code-review-checklist
description: Use when the user asks to review a diff, branch, pull request or set of changed files before merging. Checks correctness, security, data safety, performance and tests, and reports findings ranked by severity with file:line and a concrete fix. Skips style nits unless asked.
---
# Code review checklist

Review a change the way a careful senior engineer would: find what will break, leak or lose data, explain why, and say exactly how to fix it. Do not pad the review with style opinions.

## Steps

1. **Get the diff and the intent.**
   - Diff: `git diff <base>...HEAD`, a PR (`gh pr diff <n>`), or the files the user names.
   - Intent: PR description, commit messages, linked issue. If the goal is unclear, state your reading of it at the top.
2. **Read around the diff.** Open the full functions and callers touched by the change, not only the changed lines. Many bugs live in what the diff did not update (other callers, other branches of a switch, the matching migration or test).
3. **Correctness.**
   - Logic matches the intent. Edge cases: empty, null, zero, one, many, duplicates, unicode, time zones, leap days.
   - Error paths: exceptions caught too broadly, errors swallowed, partial failures leaving bad state.
   - Concurrency: races between check and write, missing transactions or locks, jobs that can run twice.
   - API and type contracts: changed return shapes, removed fields still used elsewhere.
4. **Security.**
   - Input validation and output encoding (SQL, HTML, shell, paths, URLs).
   - AuthN and AuthZ on every new route or action, including tenant scoping (can user A reach user B's record by id?).
   - Secrets in code, logs or error messages. Tokens in URLs.
   - SSRF on user-supplied URLs, unsafe deserialisation, open redirects, missing CSRF or webhook signature checks.
5. **Data safety.**
   - Migrations: locking, destructive steps, irreversible changes, order of deploy vs code.
   - Deletes and updates without a `where` scope, mass updates without batching, cascades.
   - Personal data: what is stored, logged, sent to third parties, and kept how long.
6. **Performance.**
   - N+1 queries, queries in loops, missing indexes for new filters or sorts.
   - Unbounded reads (no limit, no pagination), large payloads in memory.
   - Work on the request path that belongs in a queue. External calls with no timeout.
7. **Tests.**
   - Does a test cover the main path and the riskiest edge case? Would it fail if the bug were reintroduced?
   - Tests that assert nothing, rely on order or real time, or mock the thing being tested.
   - Run the test suite if you can and report the result.
8. **Rank and trim.** Assign each finding a severity. Drop anything that is preference only. Merge duplicates. If a finding is a guess, say what would confirm it.

## Severity

- **Critical**: security hole, data loss or corruption, outage on deploy. Block merge.
- **High**: wrong behaviour for real users in a normal path, or a missing auth check with limited reach.
- **Medium**: edge case bugs, performance problems at expected scale, missing important test.
- **Low**: maintainability risk that will likely cause a bug later. Include only if worth the reader's time.
- **Nit**: style and naming. Only when the user asks for nits.

## Output

```
## Review: <branch or PR title>
Intent as I read it: <one line>
Verdict: Block / Fix then merge / Good to merge

### Critical
1. **<short title>** - path/to/file.ts:123
   What happens: <concrete failure, with the input that triggers it>
   Fix: <specific change, code if short>

### High
...

### Tests
- Ran: <command> -> <result>, or "not run: <reason>"
- Missing: <the test that should exist>

### Looked at, no issues
- <areas checked so the reader knows they were covered>
```

Leave out empty severity sections. Keep each finding to a few lines.

## Example

```
### Critical
1. **Any user can read another account's invoices** - app/Http/Controllers/InvoiceController.php:48
   What happens: show() loads Invoice::findOrFail($id) with no account scope, so changing the id in the URL returns another customer's invoice.
   Fix: $request->user()->account->invoices()->findOrFail($id), and add a feature test that a second account gets 404.

### Medium
1. **Export loads all rows into memory** - app/Jobs/ExportOrders.php:30
   What happens: Order::where(...)->get() on large shops will exhaust job memory.
   Fix: ->lazyById(1000) and stream rows to the CSV.
```

## Notes / pitfalls

- Every finding needs a file:line and a failure you can describe. "Could be cleaner" is not a finding.
- Do not repeat what linters and type checkers already catch, unless they are not run in CI.
- Review the code that exists, not the code you would have written.
- Call out good decisions briefly only if it helps the author keep them.
- If the diff is too large to review well, say so and suggest how to split it.
