# CLAUDE.md: Sweden Quiz

Read this first when asked to change the quiz. The README has the full details.

## What it is
A phone quiz web app (PWA). Plain HTML, CSS and JavaScript, no build tools except one Python script.
- 25 questions per quiz, 3 options each, 20-second timer, 1 point per correct answer.
- The phone remembers which questions it has seen and prefers unseen ones.
- Live at https://dataanalystworld.github.io/sweden-quiz/ (GitHub Pages, repo `dataanalystworld/sweden-quiz`, branch `main`, root folder).

## Files
| File | Purpose |
|---|---|
| `bank/*.json` | **The questions.** One file per category batch. Edit these, never `questions.json` by hand |
| `tools/build_bank.py` | Checks every question and builds `questions.json` |
| `questions.json` | Built output that the app loads |
| `index.html`, `style.css`, `app.js` | The app screens, look and logic |
| `sw.js` | Offline cache. **Bump `VERSION` on every change**, or phones keep the old version |
| `manifest.webmanifest`, `icons/` | App name and icons for installing. `tools/make_icons.py` redraws the icons |

## Question format
```json
{ "category": "Music",
  "questions": [ ["Question ending in ?", "correct answer", "wrong 1", "wrong 2"] ] }
```
- The category shown in the app is the file's `"category"` value. A new category = a new file, e.g. `bank/art.json` with `"category": "Art"`.
- Question IDs come from the question text. Changing the wording of a question makes it count as "new" on the phone.
- Removing a category: delete its files from `bank/` and rebuild.

## How to add or change questions
1. Write new questions in batches of about 300, in new files (e.g. `bank/history-3.json`).
2. Fact-check them (web search on anything uncertain). Wrong options must be clearly wrong but plausible, and similar in length to the correct answer.
3. Run `python tools/build_bank.py` (Python 3.12 is at `%LOCALAPPDATA%\Programs\Python\Python312\python.exe`). It must say `OK`.
4. Bump `VERSION` in `sw.js` (e.g. `sweden-quiz-v3` → `sweden-quiz-v4`).
5. Update the question counts in `README.md`.
6. Test locally: `python -m http.server 8765` in this folder, open `http://localhost:8765/?t=3` (3-second timer).
7. Ask the owner before uploading. Upload the changed files to the GitHub repo (the owner signs in to GitHub in the browser), then check the live site shows the new count.

## Making a quiz for another country
Copy this whole folder to a new folder (e.g. `norway-quiz`), then change:
- the questions in `bank/` (delete the Swedish ones),
- the name in `index.html` (title and heading), `manifest.webmanifest` (`name`, `short_name`, `description`) and the messages in `app.js` (`finish` function),
- the flag drawn in `style.css` and the icons (`tools/make_icons.py`),
- the storage keys `swedenQuiz.*` in `app.js` and `VERSION` name in `sw.js`, so the two apps don't share progress,
- publish it as a new GitHub repo, so it gets its own address and installs as a separate app.

## Current state (22 December 2026)
663 questions: History 159, Geography 161, Music 150, Fun facts 193. Service worker `sweden-quiz-v3`.
Known weakness: in about 33 questions the correct answer is clearly the longest option.
