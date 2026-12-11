---
name: add-skill
description: Write a new agent skill for this repo, or rework an existing one, and test it in a real session. Use when asked to add, create, write or improve a skill in claude-code-skills.
---

# Add a skill

1. **Pin down the job.** Ask (or work out) who uses it, the one job it does, what the user would type to trigger it, and what a good result looks like. One skill, one job. If it overlaps an existing skill, improve that one instead.
2. **Pick the category** from: shopify, developers, ai-engineering, marketing, seo, students. Create `skills/<category>/<name>/SKILL.md` with a lowercase-hyphenated name.
3. **Write the frontmatter.** `name` equals the folder. `description` covers what it does and when to use it, in the user's own words, starting the trigger part with "Use when". Quote the value if it contains ": ".
4. **Write the body** in this order: a `# Title`, when to use and when not to, the steps in order, the exact output format (a template or table), what to do when information is missing, and a short example. Keep it under about 300 lines; long reference material goes in `references/` and the body says when to read it.
5. **Scripts** (only if a step must be exact or repeatable) go in `scripts/`, run with plain `python3` or `node`, read inputs as arguments and print results. No network calls unless the job needs them, and say so in the body.
6. **Validate:** `python3 scripts/validate.py` must print OK.
7. **Test for real.** Copy the skill folder into a scratch project's `.claude/skills/`, open Claude Code there and ask for the job the way a user would, without naming the skill. Check that the skill was picked and the output follows the format. Fix the description if it was not picked, the steps if the output was off.
8. **Review:** run the `skill-reviewer` agent on the new folder and fix what it finds.
9. **Update `README.md`**: add the skill to its category list with a one-line description.
