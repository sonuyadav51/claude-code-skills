#!/usr/bin/env python3
"""Checks every skills/<category>/<name>/SKILL.md. Exits 1 on any problem.

Rules: frontmatter with name and description; name matches its folder, lowercase letters,
digits and hyphens, at most 64 characters; description at most 1024 characters and says when
to use the skill; a top-level heading; no em or en dashes anywhere.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATEGORIES = {"shopify", "developers", "ai-engineering", "marketing", "seo", "students"}
DASHES = re.compile("[" + "".join(chr(c) for c in (0x2012, 0x2013, 0x2014, 0x2015, 0x2212)) + "]")
problems, count = [], 0

for skill in sorted(ROOT.glob("skills/*/*/SKILL.md")):
    count += 1
    rel = skill.relative_to(ROOT)
    category, folder = skill.parts[-3], skill.parts[-2]
    text = skill.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        problems.append(f"{rel}: missing frontmatter"); continue
    meta = dict(re.findall(r"^(\w[\w-]*):\s*(.*)$", m.group(1), re.M))
    name, desc = meta.get("name", "").strip(), meta.get("description", "").strip()
    if category not in CATEGORIES:
        problems.append(f"{rel}: unknown category '{category}'")
    if name != folder:
        problems.append(f"{rel}: name '{name}' must match folder '{folder}'")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) or len(name) > 64:
        problems.append(f"{rel}: name must be lowercase-hyphenated, max 64 chars")
    if not desc:
        problems.append(f"{rel}: missing description")
    elif len(desc) > 1024:
        problems.append(f"{rel}: description is {len(desc)} chars (max 1024)")
    elif not re.search(r"\buse (it |this )?when\b", desc, re.I):
        problems.append(f"{rel}: description should say when to use the skill ('Use when ...')")
    if not re.search(r"^# ", text[m.end():], re.M):
        problems.append(f"{rel}: missing a top-level '# ' heading")

for path in ROOT.rglob("*"):
    if path.is_file() and ".git" not in path.parts and path.suffix in {".md", ".json", ".py", ".yml", ".txt"}:
        for i, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if DASHES.search(line):
                problems.append(f"{path.relative_to(ROOT)}:{i}: em or en dash, use a plain hyphen")

if problems:
    print("\n".join(problems)); print(f"\n{len(problems)} problem(s) in {count} skills"); sys.exit(1)
print(f"OK: {count} skills valid")
