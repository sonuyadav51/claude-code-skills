---
name: release-notes
description: Use when the user asks for release notes, a changelog, a "what's new" summary or an update post from a git range, tag, branch or set of merged PRs. Produces user-facing notes grouped by what changed for users, plus a short internal changelog, in plain language.
---
# Release notes

Turn a range of commits into two things: release notes a user can read in under a minute, and a short internal changelog for the team. Users care about what they can now do, what got better and what they need to act on, not which files changed.

## Steps

1. **Pick the range.** Ask for it if not given, or use the last tag: `git describe --tags --abbrev=0`, then `<last-tag>..HEAD`. Confirm the range in the output.
2. **Collect the changes.**
   - `git log --no-merges --pretty=format:'%h %s' <range>` for commits.
   - Merged PRs if available (`gh pr list --state merged --search "merged:>=<date>"`) since PR titles and descriptions explain intent better than commits.
   - `git diff --stat <range>` to spot big areas of change and migrations, config or dependency updates.
   - Open the diff for any commit whose message is vague ("fix", "wip", "updates") before deciding what it does.
3. **Sort every change into one bucket.**
   - **New**: something users can do that they could not before.
   - **Improved**: existing things faster, clearer, easier.
   - **Fixed**: bugs users could have hit. Describe the symptom, not the cause.
   - **Action needed**: breaking changes, removed features, new settings to turn on, required upgrades.
   - **Internal only**: refactors, tests, CI, dependencies with no user effect. These go only in the internal changelog.
4. **Rewrite for users.**
   - Lead with the benefit, in plain words: "You can now export orders to CSV" not "Add OrdersExportController".
   - One line per item, two at most. No ticket ids, file names or code terms in the user notes.
   - Merge related commits into one item. Ten commits on one feature is one line.
   - Say where to find it if it is not obvious ("in Settings, Notifications").
5. **Check claims.** Every item must be backed by a commit in the range. Do not describe features behind an off flag as released. If unsure whether something is user-visible, put it in internal and flag it.
6. **Write the internal changelog.** Short, technical, with commit hashes or PR numbers, including migrations, config changes, new env vars and dependency bumps someone deploying needs to know.
7. **Proofread.** Plain sentences, no hype words ("revolutionary", "seamless"), consistent tense, no em or en dashes if the project avoids them.

## Output

```
# <Version or date> release notes
Range: <from>..<to>

## New
- <benefit-first sentence>

## Improved
- ...

## Fixed
- <symptom that is gone>

## Action needed
- <what the user must do, and by when>

---
## Internal changelog
- feat: <summary> (#123, a1b2c3d)
- migration: <table change> (d4e5f6a)
- deps: <package> x.y -> x.z
- config: new env var <NAME>, default <value>
```

Leave out empty sections. If there is nothing user-facing, say "No user-facing changes in this release" and give only the internal changelog.

## Example

Commits in range:

```
a1b2c3d add csv export endpoint for orders
b2c3d4e orders export: button + loading state
c3d4e5f fix timezone on daily report emails
d4e5f6a bump laravel/framework 11.30 -> 11.34
e5f6a7b refactor ReportBuilder
```

Release notes:

```
## New
- Export your orders to a CSV file from the Orders page.

## Fixed
- Daily report emails now use your store's time zone, so the totals match the dashboard.

---
## Internal changelog
- feat: orders CSV export endpoint and UI (a1b2c3d, b2c3d4e)
- fix: report email time zone (c3d4e5f)
- refactor: ReportBuilder (e5f6a7b)
- deps: laravel/framework 11.30 -> 11.34 (d4e5f6a)
```

## Notes / pitfalls

- Commit messages lie or say nothing. When in doubt, read the diff.
- Do not list security fixes in a way that tells attackers how to exploit unpatched installs. "Fixed a security issue in sign-in" is enough for public notes.
- Reverted commits inside the range cancel out. Check for `Revert` commits.
- If the audience is different (end users vs developers using an API), ask which, since the wording changes.
- Keep the user notes short. If it is longer than a screen, group or cut.
