#!/usr/bin/env python3
"""PostToolUse hook: after Claude edits a file under skills/ (or .claude/), run scripts/validate.py
and send any problems back to Claude (exit 2) so it fixes them right away."""
import json, os, subprocess, sys

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)
path = (data.get("tool_input") or {}).get("file_path", "")
root = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
rel = os.path.relpath(path, root) if path else ""
if not (rel.startswith("skills" + os.sep) or rel.startswith(".claude" + os.sep) or rel.endswith(".md")):
    sys.exit(0)
r = subprocess.run([sys.executable, os.path.join(root, "scripts", "validate.py")], capture_output=True, text=True, timeout=60)
if r.returncode != 0:
    print("validate.py found problems after your edit:\n" + "\n".join(r.stdout.strip().splitlines()[:20]), file=sys.stderr)
    sys.exit(2)
sys.exit(0)
