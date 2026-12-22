"""Check the question source files and build questions.json for the app.

Source files: bank/*.json, each like
  { "category": "History",
    "questions": [ ["Question?", "correct answer", "wrong 1", "wrong 2"], ... ] }

Checks (the build fails if any check fails):
  - every entry has exactly 4 non-empty text fields
  - the question ends with "?"
  - the 3 options are unique (ignoring case and spaces)
  - no duplicate questions across all files (ignoring case, punctuation and spaces)
Each question gets a stable ID from its text, so "seen" tracking on the phone
survives when new questions are added.

Run:  python tools/build_bank.py
"""
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "bank"
OUT = ROOT / "questions.json"


def norm(s):
    return re.sub(r"[^\w]+", " ", s.lower()).strip()


def main():
    errors, out, seen_q = [], [], {}
    per_cat = Counter()
    for f in sorted(SRC.glob("*.json")):
        data = json.loads(f.read_text(encoding="utf-8"))
        cat = data.get("category", "").strip()
        if not cat:
            errors.append(f"{f.name}: missing category")
            continue
        for i, item in enumerate(data["questions"], 1):
            where = f"{f.name} #{i}"
            if not (isinstance(item, list) and len(item) == 4 and all(isinstance(x, str) and x.strip() for x in item)):
                errors.append(f"{where}: needs 4 non-empty strings: {item!r}")
                continue
            q, a, w1, w2 = (x.strip() for x in item)
            if not (q.endswith("?") or q.endswith("?”")):  # allow a quoted title that ends in ?
                errors.append(f"{where}: question should end with '?': {q}")
            opts = [norm(a), norm(w1), norm(w2)]
            if len(set(opts)) != 3:
                errors.append(f"{where}: options are not unique: {a} | {w1} | {w2}")
            key = norm(q)
            if key in seen_q:
                errors.append(f"{where}: duplicate of {seen_q[key]}: {q}")
            seen_q[key] = where
            qid = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10]
            out.append({"id": qid, "c": cat, "q": q, "a": a, "w": [w1, w2]})
            per_cat[cat] += 1

    ids = Counter(q["id"] for q in out)
    errors += [f"ID clash: {k}" for k, v in ids.items() if v > 1]

    if errors:
        print("FAILED:", len(errors), "problem(s)")
        for e in errors:
            print(" -", e)
        sys.exit(1)

    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"OK: {len(out)} questions written to {OUT.name}")
    for c, n in per_cat.most_common():
        print(f"  {c}: {n}")


if __name__ == "__main__":
    main()
