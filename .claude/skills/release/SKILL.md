---
name: release
description: Cut a new release of claude-code-skills, with version bumps, a tag and release notes. Use when asked to release, tag, publish a version or write release notes for this repo.
---

# Release

1. Run `python3 scripts/validate.py` and `claude plugin validate .`. Stop and fix anything that fails.
2. Read `git log <last-tag>..HEAD --oneline` and the diff of `skills/` to see what changed: new skills, reworked skills, fixes.
3. Pick the version: new skills or a changed output format is a minor bump (0.1.0 to 0.2.0), fixes only is a patch (0.1.0 to 0.1.1).
4. Set that version in `.claude-plugin/marketplace.json` (metadata and every plugin that changed).
5. Write release notes for users, not for developers: what they can do now, grouped as New skills, Improved, Fixed, each with the skill name and one plain sentence. No commit hashes, no dashes.
6. Show the notes and the version to the user and wait for a yes before committing, tagging or publishing.
7. Then: commit, `git tag v<version>`, push with tags, and `gh release create v<version> --notes-file <notes>`.
