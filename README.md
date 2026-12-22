# Sweden Quiz

A phone quiz about Sweden: history, geography, music and fun facts.
It is a web app (PWA). You add it to your home screen, and then it opens like a normal app.

- 25 questions per quiz, 3 options each (1 correct, 2 wrong)
- 20 seconds per question. No answer in time = 0 points
- Score at the end, for example "20 / 25", plus a review of your answers
- The phone remembers which questions you have seen and gives you unseen ones first

## What is in the folder

| File / folder | What it is |
|---|---|
| `index.html`, `style.css`, `app.js` | The app |
| `questions.json` | The question bank the app loads (built from `bank/`) |
| `bank/*.json` | The questions, one file per category. Edit these, not `questions.json` |
| `manifest.webmanifest`, `sw.js`, `icons/` | Make it installable and work offline |
| `tools/build_bank.py` | Checks the questions and builds `questions.json` |
| `tools/make_icons.py` | Draws the app icons |

## Question bank: current size

**663 questions** (History 159, Geography 161, Music 150, Fun facts 193), as of 22 December 2026.
- Batch 1: 365 questions. Fact-checked once; 7 fixed.
- Batch 2: 298 questions (files ending in `-2.json`). Fact-checked with web searches on the uncertain items; 9 fixed and 2 duplicates removed.

All questions pass the structure check. That is about 26 full quizzes before repeats start. Add more in batches (see below).

## Install on your phone

The phone needs to open the app from a public **https://** web address once. After that it works offline.
So the folder must first be put online (hosted). Free options: GitHub Pages or Netlify.
**Nothing has been put online yet.** Do this only when you are ready.

### Step 1: Put the folder online (once)

**Option A: GitHub Pages (free, stays online)**
1. Sign in to github.com with a personal account (not a work account).
2. Click **New repository**. Name it `sweden-quiz`. Choose **Public**. Click **Create repository**.
3. Click **uploading an existing file**. Drag in everything from the `sweden-quiz` folder (including the `icons` folder). Click **Commit changes**.
4. Go to **Settings → Pages**. Under *Branch*, choose `main` and `/ (root)`. Click **Save**.
5. Wait 1–2 minutes. Your address is `https://<your-username>.github.io/sweden-quiz/`.

Note: a public repository means anyone can see the files. The quiz contains no personal data.

**Option B: Netlify (drag and drop)**
1. Sign in at app.netlify.com.
2. Open **Sites → Add new site → Deploy manually**, and drag the `sweden-quiz` folder onto the page.
3. Netlify gives you an address like `https://something.netlify.app`.

### Step 2: Add it to your home screen

**iPhone (Safari)**
1. Open the address in **Safari** (not Chrome).
2. Tap the **Share** button (square with an arrow).
3. Scroll down and tap **Add to Home Screen**, then **Add**.
4. Open **Sweden Quiz** from your home screen.

**Android (Chrome)**
1. Open the address in **Chrome**.
2. Tap the **⋮** menu (top right).
3. Tap **Add to Home screen** or **Install app**, then **Install**.
4. Open **Sweden Quiz** from your home screen.

Open it once while online. After that it also works without internet.

## Add more questions

1. Open a file in `bank/` (or make a new one with the same layout).
2. Add lines like this:
   `["Question text?", "Correct answer", "Wrong answer 1", "Wrong answer 2"],`
   The correct answer is always the second item. The app shuffles the order.
3. Run the check (PowerShell):
   ```powershell
   & "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" "$env:USERPROFILE\Downloads\sweden-quiz\tools\build_bank.py"
   ```
   It stops with a list of problems if a question has duplicate options, a missing "?", or already exists.
4. In `sw.js`, change `sweden-quiz-v1` to `sweden-quiz-v2` (then v3, and so on).
5. Upload the changed files again (Step 1). Phones get the new questions next time they open the app online.

Seen-question history on the phone is kept when you add questions. Each question's ID comes from its text, so if you reword a question, it counts as new.

## Try it on the computer

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe" -m http.server 8765 --bind 127.0.0.1 --directory "$env:USERPROFILE\Downloads\sweden-quiz"
```
Then open http://127.0.0.1:8765 in a browser. Press Ctrl+C in the terminal to stop.
For quick testing, `http://127.0.0.1:8765/?t=3` sets the timer to 3 seconds.

## Reset progress

On the start screen, tap **Reset my progress**. This clears seen questions and scores on that phone only.
