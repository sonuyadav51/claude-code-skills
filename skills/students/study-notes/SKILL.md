---
name: study-notes
description: Use when the user shares lecture notes, a PDF chapter, slides or a transcript and asks for study notes, a summary, revision material or flashcards. Produces structured notes, a one-page summary and an Anki-ready CSV of flashcards, using only what the source says.
---
# Study notes from a source

Turn one source (lecture notes, a textbook chapter, slides, a video transcript) into notes a student can revise from: key ideas, definitions, worked examples, a one-page summary and 10-20 flashcards exported as a CSV that Anki can import.

The source is the authority. Anything not in the source is either left out or clearly marked.

## Steps

1. **Get the source in full.** Read the whole file. For a PDF, read every page in range (in chunks if long). For a transcript, note that speech is messy and may contain mistakes by the speaker.
   - Check: you can name the topic, the rough scope (chapter, lecture number) and how long it is. If the text is cut off or unreadable (scanned PDF with no text layer), say so and stop.
2. **Ask only what changes the output.** If not stated, assume: the course level is what the source suggests, output goes next to the source file. Ask only if the user wants a specific exam focus or a different number of flashcards.
3. **Outline first.** List the main sections of the source in order. Keep the source's own order unless it is clearly random (common in transcripts), then group by topic and say you did.
4. **Pull out key ideas.** For each section, 2-5 bullets in plain words. One idea per bullet. Keep the source's terms so the notes match the exam.
5. **Definitions.** Every term the source defines, with its definition close to the source wording. Include formulas with each symbol explained.
6. **Worked examples.** Copy each example the source works through and lay it out step by step. If the source gives a problem without a solution, list it under "Practice" with no answer, unless the user asks you to solve it (then mark the solution as added).
7. **Mark anything added.** If you add a clarification, a missing step, a common-mistake warning or an example not in the source, tag it `[added]`. If the source looks wrong (a typo in a formula, a contradiction), do not fix it silently. Write `[check: source says X, this may be Y]`.
8. **One-page summary.** At most about 400 words: what the topic is, the 5-8 ideas that matter most, how they connect, and the formulas to memorise.
9. **Flashcards.** Write 10-20 cards:
   - One fact per card. Questions that make you recall, not recognise ("What does X do?" not "Is X true?").
   - Mix: definitions, "why" questions, a step from a worked example, a comparison of two similar ideas.
   - Answers short (under 30 words where possible).
   - Every card must be answerable from the notes. No `[added]` content on cards unless the user agrees.
10. **Write the CSV.** See the format below. Then check it: count rows, make sure every field with a comma, quote or line break is wrapped in double quotes and inner quotes are doubled.
11. **Self-check before handing over.** Pick 5 random facts from the notes and find each one in the source. If one is not there and not marked `[added]`, fix it.

## Output

Write two files next to the source (or where the user says), named after it:

`<source-name>-notes.md`:

```
# <Topic> - study notes
Source: <file name, pages or timestamps>

## Key ideas
### <Section 1>
- ...

## Definitions
- **Term**: definition. (p. 12)

## Worked examples
### Example 1: <title>
1. ...

## Practice (from the source, no answers)
- ...

## One-page summary
...

## Things to check
- [check: ...]
```

`<source-name>-flashcards.csv` (UTF-8, comma separated, two columns, no header row):

```
"What is the time complexity of binary search?","O(log n), because each step halves the search range."
"Define a stable sort.","A sort that keeps equal elements in their original relative order."
```

In Anki: File > Import, pick the CSV, set the field separator to Comma, map field 1 to Front and field 2 to Back, and choose a deck. Tell the user this in one line.

## Example

User: "Make notes from `week4-sorting.pdf` for my exam."

You read 18 pages, outline five sections (comparison sorts, merge sort, quicksort, stability, lower bound), write notes with 9 definitions and 3 worked examples, add one `[added]` note that quicksort's worst case happens on already-sorted input with a first-element pivot (the PDF only says "bad pivots"), and flag `[check: slide 14 says merge sort is O(n^2), slide 9 says O(n log n)]`. You write 15 flashcards and report:

```
Wrote week4-sorting-notes.md (5 sections, 9 definitions, 3 worked examples)
Wrote week4-sorting-flashcards.csv (15 cards)
1 item added beyond the source, 1 thing to check (slide 14 vs slide 9).
```

## Notes and pitfalls

- Do not pad. A short source gives short notes. Fewer than 10 good cards is better than 20 weak ones; say why if you write fewer.
- Page numbers or timestamps on definitions help the student go back to the source. Add them when the source has them.
- Maths: keep formulas in plain text or LaTeX-style (`x^2`, `\frac{a}{b}`). Anki shows raw text unless the user sets up MathJax, so prefer plain text on cards.
- Do not put the same fact on two cards in different words.
- If the source is very long (a whole book), ask which chapters, or make one notes file per chapter.
- Transcripts: drop filler, jokes and admin talk ("the quiz is moved to Friday") unless the user wants course admin kept.
