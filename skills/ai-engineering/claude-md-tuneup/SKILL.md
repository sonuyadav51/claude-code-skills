---
name: claude-md-tuneup
description: Use when the user asks to audit, trim, clean up or improve a CLAUDE.md file (project, nested folder or user-level ~/.claude/CLAUDE.md), or says Claude ignores their rules or that context fills up fast. Cuts token cost, moves procedures into skills and must-always rules into hooks, and returns a trimmed file plus suggested skills and hooks.
---
# CLAUDE.md tune-up

CLAUDE.md is loaded into context at the start of every session, so every line costs tokens in every conversation and competes for attention with the actual task. A good one is short, specific and only holds what Claude cannot learn from the code. This skill audits it and returns a trimmed version.

## Steps

1. **Collect every memory file in play.** Project `CLAUDE.md`, any `CLAUDE.md` in subfolders, `CLAUDE.local.md` if present, the user-level `~/.claude/CLAUDE.md`, and files pulled in with `@path` imports. Note the line count and rough size of each. Run `/context` if available to see how much the memory files take.
2. **Sort every line into a bucket.** Go line by line and tag each:
   - **Keep**: a fact or rule Claude needs often and cannot see in the code (a team decision, a gotcha, where things live when it is not obvious, the one command to run tests).
   - **Delete, the code says it**: framework and language names visible in manifests, folder listings that `ls` shows, descriptions of what files do that their names already say, lint rules a linter config already enforces.
   - **Delete, stale**: paths that no longer exist, old tools, finished migrations. Check paths and commands against the repo.
   - **Move to a skill**: step-by-step procedures used only sometimes (release process, adding a new API endpoint, writing a migration, deploy steps). Skills load their full text only when needed.
   - **Move to a hook**: rules that must hold every time and can be checked by a script (never edit `.env`, run the formatter after edits, block `git push` to main, no forbidden strings in changed files). A hook enforces; a sentence only asks.
   - **Move to a nested CLAUDE.md**: rules for one folder only (frontend style rules into `web/CLAUDE.md`), so they load only when working there.
   - **Merge**: duplicates, including the same rule in both user and project files.
3. **Fix the rules you keep.**
   - Add a short reason to each rule ("Use pnpm, not npm, because the lockfile is pnpm's"). Reasons help Claude apply the rule to cases the rule did not name.
   - Make vague rules specific ("write good tests" becomes "every new API route gets a test in `tests/api/`").
   - Resolve contradictions between files; the user should pick which wins.
   - Replace shouting (ALL CAPS, many "NEVER") with one clear statement and a reason. Keep emphasis for the one or two rules that really matter.
4. **Order and shape.** Most important and most used first. Short headed sections, bullets, one rule per bullet. Commands in code spans so they can be copied.
5. **Draft the skills and hooks.** For each skill: a name, a one-line "use when" description and the steps moved out of CLAUDE.md. For each hook: the event (for example `PreToolUse` on `Edit|Write`, `PostToolUse`, `Stop`), what it checks and what it does on failure. Write the hook as a small script and a settings snippet the user can review. Do not install anything without the user's go-ahead.
6. **Check nothing important was lost.** Every deleted or moved line appears in the change list with where it went. Read the trimmed file as a new teammate: could you start work with it?
7. **Measure.** Report lines and approximate tokens before and after (roughly 4 characters per token is fine for an estimate).

## Output

```
## Result
<file>: <before> lines (~<n> tokens) -> <after> lines (~<n> tokens)

## Trimmed CLAUDE.md
<full new file in a code block>

## Change list
| Line or section | Action | Where it went / why |
|-----------------|--------|---------------------|

## Suggested skills
- `<skill-name>`: use when <...>. Contains: <moved steps>.

## Suggested hooks
- <event> on <matcher>: <check>. Script: `.claude/hooks/<name>.sh`
  <settings.json snippet>

## Questions for you
- <contradictions or rules you could not verify>
```

## Example

Before (210 lines): a full folder tree, "We use React 19 and TypeScript", a 30-line release checklist, "NEVER COMMIT .env FILES!!!", "Always run prettier", three copies of the branch naming rule, a deploy section for a server retired last year.

After (48 lines): build, test and lint commands; two gotchas (the test DB must be running, generated API client must not be edited by hand, because it is overwritten on build); branch naming once with a reason; where docs go.

Moved:
- Release checklist -> skill `release` ("Use when cutting a release or tagging a version").
- ".env never committed" -> `PreToolUse` hook on `Edit|Write` that blocks paths matching `.env*`, plus `.gitignore` check.
- "Always run prettier" -> `PostToolUse` hook on `Edit|Write` running prettier on the changed file.
- Folder tree and React version -> deleted, visible in the repo.
- Old deploy section -> deleted, server no longer exists (confirm with the user).

## Notes and pitfalls

- Do not delete a rule just because it is short. Delete it only if the code or tooling already makes it true.
- User-level CLAUDE.md applies to every project. Keep only personal, cross-project preferences there; move project facts to the project file.
- Hooks run real commands with the user's permissions. Keep them small, fast and readable, and explain each one.
- After big changes, suggest a fresh session (`/clear`) and a small test task to see if Claude follows the new file.
- If a rule keeps being ignored, the fix is usually a hook or a clearer reason, not more capital letters.
- Check the current Claude Code docs for hook event names and settings format before writing snippets.
