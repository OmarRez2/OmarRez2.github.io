"""Block public team identifiers and headcounts. Never change source evidence."""
import argparse
import html
import os
from pathlib import Path
import re
import sys
import unicodedata

import pymupdf


ROOT = Path(__file__).resolve().parents[1]
CV = Path("documents/Omar-Mahmoud-Sophy-Rezk-CV.pdf")
TEXT = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".md", ".mdx", ".html", ".htm",
        ".json", ".xml", ".txt", ".svg", ".css", ".vtt", ".srt", ".webmanifest"}
NUMBER = (r"(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|"
          r"thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|"
          r"thirty|forty|fifty|sixty|seventy|eighty|ninety|dozen)")
PEOPLE = (r"(?:people|persons?|members?|teammates?|students?|graduates?|colleagues|professionals?|analysts?|"
          r"engineers?|specialists?|trainees?|contributors?|developers?|participants?)")
QUANTITY = rf"{NUMBER}(?:\s+(?:one|two|three|four|five|six|seven|eight|nine))?"
ORDINAL = (r"(?:third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(?:st|nd|rd|th)|"
           r"ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)")
# A small number of people is a headcount even when the word "team" is missing.
# Students and learners are left out: teaching results are published on purpose.
SMALL = (r"(?:[2-9]|1\d|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|"
         r"fifteen|sixteen|seventeen|eighteen|nineteen|twenty|dozen)")
HEADS = (r"(?:people|persons?|members?|teammates?|graduates?|colleagues|professionals?|analysts?|engineers?|"
         r"specialists?|trainees?|contributors?|developers?|(?:work ?stream|track|team) leads?)")
AR_NUMBER = (r"(?:اثنان|اثنين|ثلاثة?|[أا]ربعة?|خمسة?|ستة?|سبعة?|ثماني?ة?|تسعة?|عشرة?)")
AR_PEOPLE = (r"(?:[أا]شخاص|[أا]فراد|[أا]عضاء|خريجين|خريجون|طلاب|زملاء|محللين|محللون|مهندسين|مهندسون|"
             r"متخصصين|متخصصون|متدربين|متدربون|قادة)")
RULES = [
    rf"team\s*(?:(?:of|no\.?|number|id|size|headcount|consist(?:s|ed|ing)? of|made up of|composed of)\s*)?{QUANTITY}",
    rf"team\s+(?:was |is )?(?:made up of|composed of|comprised of|numbered)\s+{QUANTITY}",
    rf"{QUANTITY}\s+{PEOPLE}\s+(?:[a-z]+\s+){{0,4}}team",
    rf"(?!0\d){QUANTITY}\s+(?:strong\s+)?team",  # "03_Team_Roles" is a document number
    rf"{QUANTITY}\s+(?:team members?|members?|teammates?|of us)",
    rf"(?:team (?:of|with)|group of)\s+(?:exactly |about |over |more than )?{QUANTITY}\s+{PEOPLE}",
    rf"(?:team|group)\s+(?:of\s+)?(?:#|number|no\.?)?\s*{QUANTITY}\s+(?:members?|people)",
    rf"(?:team|group)\s+(?:size|headcount|number|id)\s+(?:is |was )?{QUANTITY}",
    rf"(?:team|group)\s+(?:of\s+)?{ORDINAL}",
    rf"{ORDINAL}\s+team",
    rf"{SMALL}\s+(?:[a-z]+\s+){{0,2}}{HEADS}",
    rf"(?:led|managed|supervised|coordinated|worked with)\s+{QUANTITY}\s+{PEOPLE}",
    rf"team\s+(?:has|had|includes?|included|comprises?|comprised|was|is|with)\s+{QUANTITY}\s+{PEOPLE}",
    rf"(?:headcount|team members|members of (?:our|the) team)\s+(?:of |was |is )?{QUANTITY}",
    rf"(?:we were|there were)\s+{QUANTITY}\s+(?:of us|(?:in|on) (?:our|the) team)",
    rf"(?:team size|size of (?:our|the) team)\s+(?:of |was |is )?{QUANTITY}",
    rf"(?:ال)?فريق(?:نا)?\s*(?:(?:رقم|مكون من|يتكون من|من)\s*)?(?:\d+|{AR_NUMBER})",
    rf"(?:\d{{1,2}}|{AR_NUMBER})\s+(?:من\s+)?(?:ال)?{AR_PEOPLE}",
    rf"(?:ال)?{AR_PEOPLE}(?:\s+\w+){{0,3}}\s+ال{AR_NUMBER}",
]
PROHIBITED = re.compile(r"\b(?:" + "|".join(RULES) + r")\b", re.IGNORECASE)


def violations(text):
    text = unicodedata.normalize("NFKC", html.unescape(text))
    text = re.sub(r"[\u00ad\u200b-\u200f\ufeff\u0640\u064b-\u0652]", "", text)  # also Arabic vowel marks
    text = re.sub(r"[-‐‑‒–—−_#:=№\s]+", " ", text)
    return sorted({match.group() for match in PROHIBITED.finditer(text)})


def picture_violations(lines):
    """Checks text read from a picture or a page, where section and page numbers stand next to other words."""
    lines = [re.sub(r"^\W*0\d\b\W*", "", line) for line in lines if line.strip()]  # "05 Team members" is a heading
    found = {phrase for line in lines for phrase in violations(line)}
    for pair in zip(lines, lines[1:]):  # a phrase can continue on the next line
        found.update(phrase for phrase in violations(" ".join(pair)) if not re.search(r"\d", phrase))
    return sorted(found)


def content(path):
    if path.suffix.lower() == ".pdf":
        with pymupdf.open(path) as pdf:
            yield "metadata", " ".join(str(v) for v in pdf.metadata.values())
            for page in pdf:
                text = page.get_text()
                if not text.strip():
                    raise ValueError(f"no searchable text on page {page.number + 1}")
                yield f"page {page.number + 1}", text
        return
    data = path.read_bytes()
    text = data.decode("utf-16" if data.startswith((b"\xff\xfe", b"\xfe\xff")) else "utf-8-sig")
    yield "source", text
    if path.suffix.lower() in {".html", ".htm", ".tsx", ".jsx", ".mdx", ".svg"}:
        # Also examine the visible words together when formatting splits a phrase.
        visible = re.sub(r"(?is)<(script|style)\b[^>]*>.*?</\1>|<!--.*?-->", "", text)
        visible = re.sub(r"(?i)</(?:button|li|p|div|dd|dt|h[1-6]|article|section)>", ". ", visible)
        yield "markup", re.sub(r"<[^<>]+>", " ", visible)


def check(paths):
    errors = []
    count = 0
    for path in paths:
        if not path.is_file():
            continue
        if path.suffix.lower() not in TEXT | {".pdf"}:
            continue
        count += 1
        try:
            for part, text in content(path):
                for phrase in violations(text):
                    errors.append(f"{path} ({part}): {phrase!r}")
        except (OSError, ValueError, RuntimeError) as error:
            errors.append(f"{path}: cannot verify content: {error}")
    if errors:
        print("Team attribution check failed. Keep roles and credits without numbering or headcounts.",
              *errors, sep="\n", file=sys.stderr)
        return 1
    print(f"Team attribution check passed for {count} files.")
    return 0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--export", action="store_true", help="Check the Pages artifact only")
    parser.add_argument("--built", action="store_true", help="Check the current Next.js build")
    args = parser.parse_args()
    if args.export or (args.built and os.getenv("GITHUB_PAGES") == "true"):
        root = ROOT / "out"
        required = [root / "index.html", root / CV]
    elif args.built:
        root = ROOT / ".next/server/app"
        required = [root / "index.html"]
    else:
        paths = [ROOT / "README.md", *(ROOT / "src").rglob("*"), *(ROOT / "public").rglob("*")]
        paths.extend(p for p in (ROOT / "docs").rglob("*") if p.name != "HANDOFF.md")
        if not (ROOT / "public" / CV).is_file():
            parser.error("Missing public CV")
        return check(paths)
    if not all(path.is_file() for path in required):
        parser.error(f"Incomplete build in {root}")
    return check(root.rglob("*"))


if __name__ == "__main__":
    sys.exit(main())
