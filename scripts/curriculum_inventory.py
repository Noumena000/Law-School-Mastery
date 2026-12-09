"""Print the objective assessment inventory for the current source tree."""
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


class CoreInventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.chapters = {}
        self.practice = Counter()
        self.chapter = None
        self.title = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "article":
            self.chapter = attributes.get("id") if "chapter" in attributes.get("class", "").split() else None
        if self.chapter is not None and tag == "h1":
            self.title = []
        if self.chapter is not None and attributes.get("data-practice", "").startswith("section-check-"):
            self.practice[self.chapter] += 1

    def handle_endtag(self, tag):
        if tag == "h1" and self.title is not None:
            self.chapters[self.chapter] = " ".join("".join(self.title).split())
            self.title = None

    def handle_data(self, data):
        if self.title is not None:
            self.title.append(data)


core = CoreInventory()
core.feed((ROOT / "index.html").read_text(encoding="utf-8"))
extended_titles = {lesson['id']: lesson['title'] for lesson in read('content/index.json')}
mastery = Counter(q["chapter"] for q in read("data/assessments.json"))
applications = Counter(q["chapter"] for q in read("data/lesson-practice.json"))
derivations = Counter(q["chapter"] for q in read("data/predicate-derivations.json"))
mixed = Counter(q["chapter"] for group in read("data/cumulative-review.json") for q in group["questions"])
bank_lr = Counter(q["chapter"] for name in ("logical","legacy-lr") for q in read(f"data/{name}.json"))
bank_rc = Counter(q["chapter"] for name in ("reading","legacy-rc") for group in read(f"data/{name}.json") for q in group["questions"])
jd = Counter(q["chapter"] for q in read("data/jd-next/questions.json"))

print("""# Assessment coverage by lesson

Generated with `python3 scripts/curriculum_inventory.py`. Counts are distinct items referenced to each lesson. Embedded counts include local unit reviews. Bank and mixed-set questions are optional practice reached through their respective activity pages. The reporting benchmark is ten objective items per lesson. Item count measures coverage only in a limited sense. Check concepts, distractors, difficulty, and success on unfamiliar examples before judging instructional adequacy.

## Logic, reasoning, and LSAT

| Chapter | Title | Embedded and lesson checks | Related bank or mixed questions | Total |
| --- | --- | ---: | ---: | ---: |""")
for number in range(1,61):
    chapter = f"ch{number}"
    title = core.chapters.get(chapter)
    if title:
        # The legacy HTML places the numeric label inside its heading.
        number_label, _, display_title = title.partition(" ")
        if number_label.isdigit():
            title = display_title
    else:
        title = extended_titles[chapter]
    lesson_count = core.practice[chapter] + mastery[chapter] + applications[chapter]
    bank_count = bank_lr[chapter] + bank_rc[chapter] + mixed[chapter] + derivations[chapter]
    print(f"| {number} | {title} | {lesson_count} | {bank_count} | {lesson_count + bank_count} |")

print("\n## JD-Next\n\n| Lesson | Title | Recorded items including mixed review |\n| --- | --- | ---: |")
for lesson in read("data/jd-next/chapters.json"):
    key = lesson["id"]
    print(f'| {key} | {lesson["title"]} | {jd[key]+mixed[key]} |')

print("\n## Law School Foundations\n\n| Lesson | Title | Recorded items including mixed review |\n| --- | --- | ---: |")
for lesson in read("data/law-foundations/lessons.json")["chapters"]:
    key = lesson["id"]
    print(f'| {key} | {lesson["title"]} | {len(lesson["questions"])+mixed[key]} |')
