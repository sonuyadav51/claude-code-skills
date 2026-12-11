# claude-code-skills

Free agent skills (the open SKILL.md format) for Claude Code, Codex, Gemini CLI and other tools, grouped into six Claude Code plugins. The site sonuyadav.in/skills/ builds its pages from this repo.

## Commands
- Check everything: `python3 scripts/validate.py` (a hook runs it after every edit under `skills/`)
- Check the marketplace file: `claude plugin validate .`
- Try a skill for real: copy its folder into a scratch project's `.claude/skills/`, open Claude Code there and ask for the job in plain words

## Where things live
- `skills/<category>/<name>/SKILL.md`: one folder per skill. Categories: shopify, developers, ai-engineering, marketing, seo, students.
- `skills/<category>/<name>/scripts/` or `references/`: optional files the skill reads or runs.
- `.claude-plugin/marketplace.json`: one plugin per category (`<category>-skills`, shopify is `shopify-dev-skills`). A new skill in an existing category needs no change here.

## Rules for a skill
- `name` in the frontmatter equals the folder name: lowercase, hyphens, max 64 characters.
- `description` says what the skill does and when to use it, with the words a user would type ("Use when ..."). It is the only part the agent sees before choosing the skill, so it decides whether the skill ever runs.
- The body is a procedure, not an essay: steps in order, the exact output format, and what to do when information is missing. Keep it under about 300 lines; move long reference material to `references/` and point to it.
- Generic and portable: no company, product, person, server or private URL. Example data is made up.
- Never invent facts in examples. Anything the agent cannot check, it must say so.
- No em or en dashes anywhere (validate.py fails on them). Use " - ", commas or full stops.
- Every new or changed skill is tried in a real session before it is committed.

## Skills and agents in this repo
- Skill `add-skill`: write a new skill the right way and test it.
- Skill `release`: bump versions, tag and write release notes.
- Agent `skill-reviewer`: reviews a skill against the rules above.
