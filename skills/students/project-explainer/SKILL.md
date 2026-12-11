---
name: project-explainer
description: Use when a student needs to understand a codebase, often their own final-year or team project, before a viva, demo, code review or job interview. Maps the structure, explains the main flow end to end, lists likely questions with answers and writes a 2-minute spoken summary.
---
# Project explainer

Help a student explain a project with confidence: what it does, how it is built, how a request moves through it and why it was built that way. Everything comes from the actual code, so the student can point to a file when asked.

## Steps

1. **Ask three things (once, together).** What the project is for in one line, what the session is (viva, interview, demo) and which parts the student wrote themselves. If they do not know, go on and say so in the output.
2. **Map the structure.** List the top-level folders and key files. Read the manifest files first (`package.json`, `requirements.txt`, `pyproject.toml`, `pom.xml`, `go.mod`, `Dockerfile`, `README`), then the entry points (`main`, `app`, `index`, `server`, route files).
   - Check: you can name the language, framework, database, how it is run and how it is tested. If there are no tests, note it, because examiners ask.
3. **Pick the main flow.** Choose the one user action that shows most of the system (for example "user logs in and creates an order"). Trace it through the code: UI or entry point, route or handler, business logic, data access, external calls, response.
   - Open each file on the path. Record file and function names. Do not guess a step you did not read.
4. **Explain the data.** Main tables or models, their key fields and how they relate. Where data is validated.
5. **Find the decisions.** Things an examiner will ask "why" about: framework choice, database choice, auth method, any library doing heavy lifting, anything unusual. Give the likely reason from the code, or mark `[ask your team]` if the code does not show a reason.
6. **Find weak spots honestly.** Missing tests, hard-coded secrets, no input validation, N+1 queries, no error handling, copied code. The student is better off hearing it from you first. For each one, give a short honest answer the student can say ("We know, we would add X next").
7. **Write likely questions.** 12-20, from easy to hard, with short answers tied to files. Cover: what, how, why, what if (scale, failure, security), what would you change.
8. **Write the 2-minute summary.** About 250-300 words, spoken style, first person, no jargon without a short explanation. Problem, solution, how it works (the main flow), one technical challenge, what they learned or would improve.
9. **Check against the code.** For every file or function you named, confirm it exists at that path. Fix any that do not.

## Output

Write to `PROJECT_EXPLAINED.md` in the project root (or show in chat if the user prefers):

```
# <Project name> explained

## In one line
## Tech stack
| Part | Choice | Where |
## Structure
<folder tree, 2 levels, with one-line purpose per folder>
## Main flow: <user action>
1. <step> - `path/file.ext` `functionName()`
## Data model
## Key decisions and why
## Weak spots and how to answer
## Likely questions
**Q1. ...**
A: ... (see `path/file`)
## 2-minute summary (read aloud)
```

## Example

Project: a Flask app for booking library study rooms.

Main flow, "student books a room":
1. Form posts to `/book` - `app/routes/booking.py` `create_booking()`
2. Checks the slot is free - `app/services/rooms.py` `is_available()`, a query on `Booking` for overlapping times
3. Saves the booking - `app/models.py` `Booking`
4. Sends a confirmation email - `app/services/mail.py` `send_confirmation()`, synchronous, so a slow mail server slows the page

Likely question:
**Q. What happens if two students book the same slot at the same time?**
A: Both requests can pass `is_available()` before either saves, so double booking is possible. The fix is a unique constraint on room and slot, or a transaction with a row lock. (`app/services/rooms.py`)

## Notes and pitfalls

- Do not invent architecture. If the README says "microservices" but the code is one app, explain the code.
- Keep answers short enough to say out loud. Examiners interrupt.
- If the student did not write a part, help them explain it at the level of "what it does and why", and be honest that a teammate built it.
- For large repos, explain one main flow well rather than every feature.
- Generated or vendored folders (`node_modules`, `venv`, `dist`, `migrations`) only get one line in the structure.
- Encourage the student to run the app and step through the main flow once with a debugger or print statements. Seeing it run beats reading about it.
