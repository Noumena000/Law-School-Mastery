"""Run from any directory with Python Playwright installed and Chromium available."""
import json
import os
import pathlib
import socket
import subprocess
import sys
import tempfile
import time

from playwright.sync_api import expect, sync_playwright

SITE = pathlib.Path(__file__).resolve().parents[1]
fixture = tempfile.TemporaryDirectory()
host = pathlib.Path(fixture.name)
project_path = os.environ.get("LSM_TEST_PROJECT_PATH", "law-school-mastery")
(host / project_path).symlink_to(SITE, target_is_directory=True)
old = host / "courses" / "lsat-logic"
old.mkdir(parents=True)
(old / "index.html").write_text('<title>Legacy LSAT fixture</title>')
(old / "sw.js").write_text("self.addEventListener('install', e=>e.waitUntil(caches.open('lsat-mastery-course-fixture')))")

with socket.socket() as sock:
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
server = subprocess.Popen(
    [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(host)],
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
url = f"http://127.0.0.1:{port}/{project_path}/"
try:
    for _ in range(200):
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=.2):
                break
        except OSError:
            time.sleep(.02)
    with sync_playwright() as p:
        options = {"args": ["--no-sandbox"]}
        if os.environ.get("LSAT_CHROMIUM"):
            options["executable_path"] = os.environ["LSAT_CHROMIUM"]
        browser = p.chromium.launch(**options)
        context = browser.new_context(accept_downloads=True)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda event: errors.append(str(event)))
        page.on("dialog", lambda dialog: dialog.accept())

        def goto(route):
            page.goto(url + "#" + route)
            article = page.locator("main > article:visible")
            expect(article).to_have_count(1)
            expect(article.locator("[role=alert]")).to_have_count(0)
            section = article.locator(".course-body")
            if section.count():
                expect(section).not_to_contain_text("Loading course material")
            return article

        page.goto(f"http://127.0.0.1:{port}/courses/lsat-logic/")
        page.evaluate("""() => {
          localStorage.setItem('lsatlogic:marks','[7]');
          localStorage.setItem('lsatlogic:journal','"original note"');
          localStorage.setItem('lsatlogic:theme','"dark"');
        }""")
        page.evaluate("""async projectPath => {
          const {freshState}=await import('/'+projectPath+'/scripts/state.mjs');
          const data=freshState();
          data.notes['shared-gate']='Imported note';
          data.drafts['transit-data']={plan:'Outline',essay:'Imported draft',at:1,revisions:[]};
          localStorage.setItem('lsatmastery:v1',JSON.stringify(data));
          await navigator.serviceWorker.register('/courses/lsat-logic/sw.js',{scope:'/courses/lsat-logic/'});
          await caches.open('lsat-mastery-course-fixture');
          await caches.open('unrelated-fixture');
          await caches.open('law-school-mastery-course-v5-obsolete');
        }""", project_path)
        original = page.evaluate("localStorage.getItem('lsatmastery:v1')")
        page.goto(url)
        expect(page.locator("html")).to_have_attribute("data-theme", "dark")
        expect(page.locator("#platform")).to_contain_text("Law School Mastery")
        expect(goto("settings")).to_contain_text("Compatible LSAT records were copied")
        assert page.evaluate("JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).notes['shared-gate']") == "Imported note"
        assert page.evaluate("JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).drafts['transit-data'].essay") == "Imported draft"

        page.get_by_role("button", name="Light mode").click()
        expect(page.locator("html")).to_have_attribute("data-theme", "light")
        expect(goto("journal").locator("textarea")).to_have_value("original note")
        expect(goto("bookmarks").get_by_role("link", name="07 Necessary and Sufficient Conditions")).to_be_visible()
        expect(goto("ch7-s4").locator("#ch7-s4")).to_be_visible()
        legacy_check = page.locator("#ch7 [data-assessment]")
        expect(legacy_check).to_be_visible()
        legacy_check.get_by_label("Necessary for a clean result.", exact=False).check()
        legacy_check.get_by_role("button", name="Submit answer").click()
        expect(legacy_check.get_by_role("status")).to_contain_text("Correct")
        expect(goto("lab-truth").locator("#lab-truth")).to_be_visible()
        expect(page.locator("#lab-counter")).to_be_hidden()
        page.locator("#lab-formula").fill("P ∨ ¬P")
        page.locator("#lab-truth-run").click()
        expect(page.locator("#lab-truth-output")).to_contain_text("Tautology")
        expect(goto("laboratory").get_by_role("button", name="Compare formulas")).to_be_visible()
        predicate = goto("predicate/order")
        predicate.get_by_role("button", name="Evaluate model").click()
        expect(predicate.get_by_role("status")).to_contain_text("This is a countermodel")
        predicate.get_by_label("R(b,a)", exact=True).check()
        predicate.get_by_role("button", name="Evaluate model").click()
        expect(predicate.get_by_role("status")).to_contain_text("premises and conclusion are true")
        predicate.get_by_role("button", name="Reset model").click()
        expect(predicate.get_by_label("R(b,a)", exact=True)).not_to_be_checked()
        proofs = goto("predicate/proofs/predicate-derivation-04")
        expect(proofs.get_by_label("Choose a derivation")).to_have_value("predicate-derivation-04")
        proofs.get_by_role("radio").nth(1).check()
        proofs.get_by_label("Confidence (optional)").select_option("confident")
        proofs.get_by_role("button", name="Check answer").click()
        expect(proofs).to_contain_text("Best answer B")


        goto("laboratory")
        page.get_by_role("button", name="Compare formulas").click()
        expect(page.get_by_role("status").last).to_contain_text("Equivalent")

        article = goto("textbook")
        article.get_by_label("Search chapter titles").fill("contextual")
        article.get_by_role("link", name="32. Contextual Interpretation and Textual Evidence").click()
        expect(page.locator("#ch32")).to_be_visible()
        page.locator("#ch32").get_by_role("button", name="Bookmark chapter").click()
        page.locator("#ch32 [data-assessment]").get_by_role("radio").nth(1).check()
        page.locator("#ch32 [data-assessment]").get_by_role("button", name="Submit answer").click()
        expect(page.locator("#ch32 [data-assessment]").get_by_role("status")).to_contain_text("Correct")
        expect(goto("progress").get_by_role("link", name="Contextual Interpretation and Textual Evidence").first).to_be_visible()

        lr = goto("logical")
        lr.get_by_label("Search text or question ID").fill("lr-001")
        lr.get_by_role("radio").nth(1).check()
        lr.get_by_role("button", name="Check answer").click()
        expect(lr).to_contain_text("Incorrect. Best answer A")
        lr.get_by_role("button", name="Log this error").click()
        error = page.locator("#errors form")
        expect(error).to_be_visible()
        error.get_by_label("What led").fill("I chose a premise.")
        error.get_by_label("Classification").select_option("Misidentified conclusion")
        error.get_by_role("button", name="Save entry").click()
        expect(page.locator("#errors")).to_contain_text("Misidentified conclusion")

        rc = goto("reading/shared-gate")
        rc.get_by_label("Personal notes").fill("Keep the rationales separate.")
        rc.get_by_role("button", name="Toggle highlight").click()
        rc.get_by_role("button", name="Bookmark passage").click()
        page.reload()
        expect(page.locator("#reading mark")).to_have_count(1)
        expect(page.locator("#reading").get_by_label("Personal notes")).to_have_value("Keep the rationales separate.")

        writing = goto("writing/transit-data")
        writing.get_by_label("Essay draft").fill("Publish bounded aggregate data.")
        writing.get_by_role("button", name="Save revision").click()
        page.reload()
        expect(page.locator("#writing").get_by_label("Essay draft")).to_have_value("Publish bounded aggregate data.")
        expect(page.locator("#writing [data-words]")).to_have_text("4 words")
        with page.expect_download() as receipt:
            page.locator("#writing").get_by_role("button", name="Export essay").click()
        assert "Publish bounded aggregate data." in pathlib.Path(receipt.value.path()).read_text()

        cards = goto("flashcards")
        cards.get_by_text("Show explanation", exact=True).click()
        cards.get_by_role("button", name="Good").click()
        expect(cards).to_contain_text("46 due of 47 cards")

        form = goto("exams")
        form.get_by_role("button", name="Embedded-pretesting rehearsal (short form)").click()
        expect(form).not_to_contain_text("Best answer")
        form.get_by_role("radio").first.check()
        form.get_by_role("button", name="Flag question").click()
        form.get_by_role("button", name="Next", exact=True).click()
        page.reload()
        expect(form).to_contain_text("Section 1 of 3 · Question 2")
        form.get_by_role("button", name="Previous", exact=True).click()
        expect(form.get_by_role("radio").first).to_be_checked()
        for _ in range(3):
            form.get_by_role("button", name="Finish section").click()
        expect(form).to_contain_text("Raw results")
        expect(form).to_contain_text("Unscored")
        form.get_by_role("button", name="Choose new practice").click()
        data_dir = SITE / "data"
        load = lambda name: json.loads((data_dir / f"{name}.json").read_text())
        full = next(item for item in load("exam-forms") if item["id"] == "full-current-01")
        answers = {item["id"]:item["answer"] for item in load("logical") + load("legacy-lr")}
        form.get_by_label("Fixed-form timing").select_option("1")
        form.get_by_role("button", name="Practice exam 1 · Full-length four-section form").click()
        expect(form).to_contain_text("Section 1 of 4 · Question 1 of 25")
        expect(form.locator("[data-clock]")).to_contain_text("remaining")
        form.get_by_role("radio").nth(answers[full["sections"][0]["ids"][0]]).check()
        form.get_by_role("button", name="Finish section").click()
        expect(form).to_contain_text("Section 2 of 4 · Question 1 of 27")
        form.get_by_text("Section review", exact=True).click()
        form.get_by_label("Jump to question").select_option("26")
        expect(form).to_contain_text("Section 2 of 4 · Question 27 of 27")
        expect(form.locator(".reading-passage")).to_contain_text("A reconstructed crossing")
        expect(form).not_to_contain_text("Best answer")
        form.get_by_role("button", name="Finish section").click()
        expect(form).to_contain_text("Intermission")
        form.get_by_role("button", name="Start next section").click()
        expect(form).to_contain_text("Section 3 of 4 · Question 1 of 25")
        expect(form).not_to_contain_text("Unscored")
        form.get_by_role("radio").nth(answers[full["sections"][2]["ids"][0]]).check()
        form.get_by_role("button", name="Finish section").click()
        expect(form).to_contain_text("Section 4 of 4 · Question 1 of 25")
        form.get_by_role("button", name="Finish section").click()
        expect(form).to_contain_text("1/77 correct")
        expect(form).to_contain_text("76 unanswered")
        expect(form.get_by_text(" · Unscored")).to_have_count(25)
        form.get_by_role("button", name="Choose new practice").click()

        form.get_by_label("Minutes (0 for untimed)").fill("1")
        page.clock.install()
        form.get_by_role("button", name="Start custom practice").click()
        page.clock.fast_forward(61_000)
        expect(form).to_contain_text("Raw results")

        prefs = goto("settings")
        with page.expect_download() as receipt:
            prefs.get_by_role("button", name="Export progress").click()
        backup = json.loads(pathlib.Path(receipt.value.path()).read_text())
        assert backup["legacy"]["journal"] == "original note"
        assert backup["state"]["drafts"]["transit-data"]["essay"] == "Publish bounded aggregate data."
        with tempfile.TemporaryDirectory() as tmp:
            path = pathlib.Path(tmp) / "backup.json"
            path.write_text(json.dumps(backup))
            prefs.get_by_role("button", name="Reset platform progress").click()
            expect(page.locator("#settings").get_by_role("button", name="Export progress")).to_be_visible()
            assert page.evaluate("localStorage.getItem('lawschoolmastery:state:v1')") is None
            assert page.evaluate("localStorage.getItem('lsatmastery:v1')") == original
            with page.expect_event("framenavigated"):
                prefs.get_by_label("Import backup").set_input_files(path)
            expect(page.locator("#settings").get_by_role("button", name="Export progress")).to_be_visible()
            assert json.loads(page.evaluate("localStorage.getItem('lawschoolmastery:state:v1')"))["drafts"]["transit-data"]["essay"]

        cumulative = goto("cumulative/formal")
        expect(cumulative.locator("[data-review-count]")).to_contain_text("0 of 8")
        cumulative.get_by_role("radio").nth(1).check()
        cumulative.get_by_role("button", name="Check answer").click()
        expect(cumulative).to_contain_text("Best answer B")
        expect(cumulative.locator("[data-review-count]")).to_contain_text("1 of 8")
        page.reload()
        expect(cumulative.get_by_label("Choose a question")).to_have_value("review-formal-02")
        cumulative.get_by_label("Choose a question").select_option("review-formal-01")
        expect(cumulative.get_by_role("radio").nth(1)).to_be_checked()

        search = goto("search")
        search.locator("#fullsearch").fill("a ceremonial form")
        expect(search.get_by_role("link", name="Legal and Humanities Passages · Read a rule with attention to the facts that make it apply")).to_be_visible()
        search.locator("#fullsearch").fill("neighboring state is directly on point")
        expect(search.get_by_role("link", name="Courts, jurisdiction, and authority · Work the authority comparison")).to_be_visible()
        foundation = goto("law-foundations")
        foundation.get_by_role("link", name="Courts, jurisdiction, and authority").click()
        law_lesson = page.locator("#law-foundations")
        expect(law_lesson).to_contain_text("Distinguish the power to hear a dispute")
        law_item = law_lesson.locator("[data-foundations-practice] form").first
        law_item.get_by_role("radio").first.check()
        law_item.get_by_role("button", name="Check answer").click()
        expect(law_item).to_contain_text("Best answer A")
        expect(law_item.get_by_role("link", name="Review related chapter")).to_have_attribute("href", "#law-foundations/lf-01")
        progress = goto("progress")
        expect(progress.get_by_role("link", name="Courts, jurisdiction, and authority").first).to_be_visible()
        foundation = goto("law-foundations")
        with page.expect_download() as receipt:
            foundation.get_by_role("button", name="Download Law School Foundations").click()
        foundation_export = pathlib.Path(receipt.value.path()).read_text()
        assert 'id="lf-06"' in foundation_export and 'Show answer and reasoning' in foundation_export

        jd = goto("jd-next")
        expect(jd.get_by_role("heading", name="Week 8 · Precontractual reliance and synthesis")).to_be_visible()
        expect(jd).to_contain_text("100 questions, 70 scored")
        expect(jd).to_contain_text("80 questions, 60 scored")
        jd.get_by_label("Search JD-Next lessons and cases").fill("Duff-Gordon")
        expect(jd.get_by_role("link",name="Wood v. Lucy, Lady Duff-Gordon")).to_be_visible()
        jd.get_by_label("Search JD-Next lessons and cases").fill("headnote")
        expect(jd.get_by_role("link",name="Reading Judicial Opinions")).to_be_visible()
        for number in range(1, 21):
            lesson = goto(f"jd-lesson/jd-{number:02}")
            expect(lesson.get_by_role("heading",name="What to take into the next case")).to_be_visible()
            model = lesson.get_by_text("Read feedback",exact=True).first
            model.focus()
            page.keyboard.press("Enter")
            expect(model.locator("..")).to_have_attribute("open", "")
        analogy = goto("jd-lesson/jd-08")
        expect(analogy.locator("[data-jd-check] form")).to_have_count(4)
        attribution = analogy.locator("[data-jd-check] form").filter(has_text="Which proposition accurately attributes the disagreement in Kirksey?")
        attribution.get_by_role("radio").first.check()
        attribution.get_by_role("button", name="Check answer").click()
        expect(attribution).to_contain_text("Best answer A")
        expect(goto("jd-lesson/jd-14").get_by_role("heading",name="Promissory Estoppel",exact=True)).to_be_visible()
        case = goto("jd-case/jd-case-hawkins")
        expect(case.get_by_role("link",name="Read the judicial opinion")).to_be_visible()
        case.get_by_text("Review the reading notes",exact=True).click()
        expect(case.get_by_text("The negligence count was nonsuited without exception.",exact=False).first).to_be_visible()
        case.get_by_role("link",name="Write your own case brief").click()
        brief=page.locator("#jd-brief")
        expect(brief.locator("#jd-brief-model")).to_be_hidden()
        brief.get_by_role("textbox",name="Issue",exact=True).fill("Was there an enforceable promise as to the result?")
        brief.get_by_text("Annotate facts",exact=True).click()
        brief.get_by_role("textbox",name="Annotation for fact 1",exact=True).fill("The assurance bears on undertaking.")
        brief.get_by_label("Legally material for my issue").first.check()
        expect(brief.get_by_role("status")).to_contain_text("Brief saved")
        page.reload()
        expect(brief.get_by_role("textbox",name="Issue",exact=True)).to_have_value("Was there an enforceable promise as to the result?")
        brief.get_by_text("Annotate facts",exact=True).click()
        expect(brief.get_by_role("textbox",name="Annotation for fact 1",exact=True)).to_have_value("The assurance bears on undertaking.")
        expect(brief.get_by_label("Legally material for my issue").first).to_be_checked()
        brief.get_by_role("button",name="Reveal model brief").click()
        expect(brief.locator("#jd-brief-model")).to_contain_text("New trial")
        with page.expect_download() as receipt:
            brief.get_by_role("button",name="Export my brief").click()
        assert "Was there an enforceable promise" in pathlib.Path(receipt.value.path()).read_text()
        expect(goto("progress")).to_contain_text("Case briefs saved · 1")

        scenario=goto("jd-socratic/jd-variation-07")
        scenario.get_by_label("State a preliminary answer and one opposing reason").fill("Objective assent is contextual.")
        scenario.get_by_label("Change the key fact").select_option("1")
        scenario.get_by_role("button",name="Compare reasoning").click()
        expect(scenario.locator("[data-socratic-result]")).to_contain_text("shared performance context")
        jdwrite=goto("jd-writing/jd-writing-jd-20")
        jdwrite.get_by_label("Essay draft").fill("Separate formation and reliance.")
        jdwrite.get_by_role("button",name="Save revision").click()
        expect(jdwrite.locator("[data-words]")).to_contain_text("4 words")
        cards=goto("jd-flashcards")
        expect(cards).to_contain_text("43 due of 43 cards")
        cards.get_by_text("Show explanation",exact=True).click()
        cards.get_by_role("button",name="Good",exact=True).click()
        expect(cards).to_contain_text("42 due of 43 cards")
        assert page.evaluate("Object.keys(JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).cards).some(id=>id.startsWith('jd-'))")
        jdexam=goto("jd-exam")
        jdexam.get_by_label("Number of questions").fill("3")
        jdexam.get_by_role("button",name="Start JD-Next practice drill").click()
        expect(jdexam).to_contain_text("Question 1 of 3")
        jdexam.get_by_role("radio").first.check()
        jdexam.get_by_role("button",name="Flag question").click()
        jdexam.get_by_role("button",name="Next",exact=True).click()
        page.reload()
        expect(jdexam).to_contain_text("Question 2 of 3")
        expect(jdexam).not_to_contain_text("Best answer")
        jdexam.get_by_role("button",name="Finish section").click()
        expect(jdexam).to_contain_text("Raw results")
        expect(jdexam).to_contain_text("2 unanswered")
        assert page.evaluate("JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).session.phase") == "done"
        assert page.evaluate("JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).jdSession.phase") == "done"
        jd = goto("jd-next")
        with page.expect_download() as receipt:
            jd.get_by_role("button",name="Download JD-Next textbook and casebook").click()
        exported=pathlib.Path(receipt.value.path()).read_text()
        assert exported.count('<article id=') == 31
        assert 'Court of Exchequer' in exported
        assert 'Which proposition accurately attributes the disagreement in Kirksey?' in exported
        assert 'headnote' in exported and 'Review the reading notes' in exported
        print("JD-Next briefing, annotation, writing, independent exam and textbook export checks passed.", flush=True)

        for chapter in range(1, 61):
            article = goto(f"ch{chapter}")
            expect(article).to_have_attribute("id", f"ch{chapter}")
            expect(article.get_by_role("heading", level=1)).to_be_visible()
        print("All 60 chapter fragments resolved.", flush=True)
        models = goto("ch51")
        models.get_by_role("link", name="Annotated essay on replication funding").click()
        writing_model = page.locator("#writing")
        expect(writing_model.get_by_label("Original writing scenario")).to_have_value("scientific-replication")
        writing_model.get_by_text("Annotated model essay", exact=True).click()
        expect(writing_model.get_by_role("heading", name="Paragraph 4")).to_be_visible()
        stream = goto("reading/stream-sampling/rc-stream-sampling-6")
        expect(stream.get_by_label("Choose a question")).to_have_value("rc-stream-sampling-6")

        foundation = goto("ch31/lesson-rc-foundations-31-1")
        expect(foundation.locator("[data-lesson-practice] form")).to_have_count(11)
        item = foundation.locator("#lesson-rc-foundations-31-1")
        expect(item).to_contain_text("passengers must now consult two tables")
        item.get_by_role("radio").nth(1).check()
        item.get_by_role("button", name="Check answer").click()
        expect(item.locator("[data-feedback]")).to_contain_text("Best answer B")
        page.reload()
        expect(item.get_by_role("radio").nth(1)).to_be_checked()
        for chapter, passage in [(31, "sediment-records"), (32, "restoration-states"),
                                 (33, "sediment-records"), (34, "restoration-states")]:
            foundation = goto(f"ch{chapter}")
            foundation.get_by_role("link", name="Open the original reading practice").click()
            reading = page.locator("#reading")
            expect(reading.get_by_label("Passage or comparative set")).to_have_value(passage)
            expect(reading.get_by_label("Choose a question").locator("option")).to_have_count(7)
        reading.get_by_label("Choose a question").select_option("rc-restoration-states-3")
        question = reading.locator("[data-question]")
        question.get_by_role("radio").nth(3).check()
        question.get_by_role("button", name="Check answer").click()
        expect(question.locator("[data-feedback]")).to_contain_text("Best answer D")
        expect(question.locator("[data-feedback]")).to_contain_text("¶3")

        expect(goto("ch44").locator(".development-notice")).to_have_count(0)
        expect(page.locator("#sidebar .status-tag")).to_have_count(16)
        expect(goto("ch45").locator(".development-notice")).to_be_visible()
        expect(page.locator("#site-notice")).to_contain_text("registered trademark")
        extended = goto("ch45/lesson-transfer-45")
        practice = extended.locator("#lesson-transfer-45")
        expect(practice).to_be_visible()
        practice.get_by_role("radio").first.check()
        practice.get_by_label("Confidence (optional)").select_option("somewhat")
        practice.get_by_role("button", name="Check answer").click()
        expect(practice).to_contain_text("Best answer A")
        page.reload()
        expect(practice.get_by_role("radio").first).to_be_checked()

        for chapter, passage, title in [
            (36, "measured-praise", "The language of a conservation report"),
            (40, "labels-and-ownership", "Public labels and community authority"),
        ]:
            lesson = goto(f"ch{chapter}")
            lesson.get_by_role("link", name="Open the original reading practice").click()
            reading = page.locator("#reading")
            expect(reading.get_by_label("Passage or comparative set")).to_have_value(passage)
            expect(reading.get_by_label("Passage or comparative set").locator("option:checked")).to_contain_text(title)
            expect(reading.get_by_label("Choose a question").locator("option")).to_have_count(5)


        for section in range(1, 11):
            page.goto(url + f"#ch1-s{section}")
            expect(page.locator(f"#ch1-s{section}")).to_be_visible()
        for number in (2, 3, 4):
            chapter = goto(f"ch{number}")
            expect(chapter.get_by_role("heading",name="What you’ll learn")).to_be_visible()
            expect(chapter.locator(".demo select, .demo input").first).to_be_visible()
            modal = chapter.get_by_text("Check:",exact=False).first
            modal.focus()
            page.keyboard.press("Enter")
            expect(modal.locator("..")).to_have_attribute("open", "")
            for section in range(1, 11):
                page.goto(url + f"#ch{number}-s{section}")
                expect(page.locator(f"#ch{number}-s{section}")).to_be_visible()
        chapter_one = goto("ch1")
        expect(chapter_one.get_by_role("heading", name="What you’ll learn")).to_be_visible()
        checks = chapter_one.locator("details").filter(has=page.locator("summary", has_text="Check your understanding"))
        assert checks.count() == 5
        check = checks.first
        expect(check.locator(".detailbody")).to_be_hidden()
        check.locator("summary").focus()
        page.keyboard.press("Enter")
        expect(check.locator(".detailbody")).to_contain_text("closing time and current time")
        chapter_one.get_by_role("button", name="Reveal intermediate claim").click()
        expect(chapter_one.locator(".demo .stage1").first).to_be_visible()
        original_practice = chapter_one.locator('[data-practice="original1"]')
        original_practice.get_by_role("radio").nth(1).check()
        original_practice.get_by_role("button", name="Reveal reasoning").click()
        expect(original_practice.locator(".practice-feedback")).to_contain_text("Best answer: C")

        # Scoped conditional proof in the interactive laboratory.
        goto("lab-proof")
        page.locator("#lab-proof-example").select_option("5")
        for formula, rule, refs in [("P","AS",""),("Q","MP","1,3"),("R","MP","2,4"),("P → R","CP","3,5")]:
            page.locator("#lab-proof-formula").fill(formula)
            page.locator("#lab-proof-rule").select_option(rule)
            page.locator("#lab-proof-refs").fill(refs)
            page.locator("#lab-proof-add").click()
        expect(page.locator("#lab-proof-message")).to_contain_text("The goal has been derived")
        page.locator("#lab-proof-formula").fill("Q")
        page.locator("#lab-proof-rule").select_option("MP")
        page.locator("#lab-proof-refs").fill("1,3")
        page.locator("#lab-proof-add").click()
        expect(page.locator("#lab-proof-message")).to_contain_text("closed subproof")
        # Embedded assessment state, written response, and export regression.
        chapter_two = goto("ch2")
        embedded = chapter_two.locator('[data-practice="section-check-2"]')
        embedded.get_by_role("radio").first.check()
        embedded.get_by_role("button", name="Check answer").click()
        expect(embedded.locator(".practice-feedback")).to_contain_text("Best answer: A")
        assert page.evaluate("""() => JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).attempts.some(a=>a.id==='section-check-2' && a.correct)""")
        response = chapter_two.get_by_role("textbox", name="Your response (saved on this device)")
        response.fill("A valid inference can have a false premise.")
        chapter_two.get_by_label("Self-assessment after comparing your reasoning:").select_option("satisfactory")
        page.reload()
        expect(page.locator('[data-practice="section-check-2"] input').first).to_be_checked()
        expect(page.locator("#ch2").get_by_role("textbox", name="Your response (saved on this device)")).to_have_value("A valid inference can have a false premise.")
        assert page.evaluate("""() => JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).notes['section-response-ch2-review']==='satisfactory'""")
        # The revised chapters link to the actual existing predicate routes.
        goto("ch10").get_by_role("link", name="finite-model laboratory", exact=True).click()
        expect(page.locator("#predicate")).to_be_visible()
        goto("ch10").get_by_role("link", name="selectable derivation exercises", exact=True).click()
        expect(page.locator("#predicate")).to_contain_text("derivation")
        # Editorial applications retain hint, rating, first answer and retry separately.
        review = goto("ch2").locator('[data-practice="section-check-editorial-2-02"]')
        review.get_by_text("Optional hint", exact=True).click()
        expect(review).to_contain_text("Keep both premises true")
        review.get_by_role("radio").nth(0).check()
        review.get_by_label("Confidence (optional)").select_option(index=1)
        review.get_by_role("button", name="Check answer", exact=True).click()
        expect(review.locator(".practice-feedback")).to_contain_text("Six is even")
        review.get_by_role("button", name="Try again", exact=True).click()
        review.get_by_role("radio").nth(2).check()
        review.get_by_role("button", name="Check answer", exact=True).click()
        page.reload()
        expect(page.locator('[data-practice="section-check-editorial-2-02"] input').nth(2)).to_be_checked()
        evidence = page.evaluate("""() => JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).attempts.filter(a=>a.id==='section-check-editorial-2-02')""")
        assert len(evidence)==2 and not evidence[0]['correct'] and evidence[1]['correct']
        assert evidence[0]['confidence'] and 'confidence' not in evidence[1]
        # Cumulative formal logic items use distinct persistent assessment IDs.
        formal_review = goto("ch12")
        unit_checks = formal_review.locator('[data-practice^="section-check-12-unit-"]')
        expect(unit_checks).to_have_count(12)
        first_unit_check = unit_checks.first
        first_unit_check.get_by_role("radio").nth(1).check()
        first_unit_check.get_by_role("button", name="Check answer").click()
        expect(first_unit_check.locator(".practice-feedback")).to_contain_text("Best answer: B")
        assert page.evaluate("""() => JSON.parse(localStorage.getItem('lawschoolmastery:state:v1')).attempts.some(a=>a.id==='section-check-12-unit-01' && a.correct)""")
        page.reload()
        expect(page.locator('[data-practice="section-check-12-unit-01"] input').nth(1)).to_be_checked()
        # Application items keep their individual answers and explain each alternative.
        for chapter in range(13, 20):
            lesson = goto(f"ch{chapter}")
            checks = lesson.locator(f'[data-practice^="section-check-{chapter}-application-"]')
            expect(checks).to_have_count(3)
            for question in checks.all():
                expect(question.get_by_role("radio")).to_have_count(3)
                expect(question.locator(".practice-feedback li")).to_have_count(3)
        review = goto("ch19-s11")
        expect(review.locator('[data-practice^="section-check-19-unit-"]')).to_have_count(14)
        for chapter in range(20, 25):
            lesson = goto(f"ch{chapter}")
            expect(lesson.locator(f'[data-practice^="section-check-{chapter}-application-"]')).to_have_count(3)
        probability = goto("ch17-s3")
        flag_question = probability.locator('[data-practice="section-check-17-application-1"]')
        flag_question.get_by_role("radio").nth(1).check()
        flag_question.get_by_label("Confidence (optional)").select_option("unsure")
        flag_question.get_by_role("button", name="Check answer").click()
        expect(flag_question.locator(".practice-feedback")).to_contain_text("Best answer: B")
        page.reload()
        expect(flag_question.get_by_role("radio").nth(1)).to_be_checked()
        progress = goto("progress")
        expect(progress).to_contain_text("conditional probability · 1 distinct item tried · 1 correct on first attempt")
        expect(progress).to_contain_text("Unsure · 1 correct of 2 rated")
        prefs = goto("settings")
        prefs.get_by_label("Hide score summaries").check()
        prefs.get_by_label("Hide exam clocks").check()
        prefs.get_by_role("button", name="Save preferences").click()
        progress = goto("progress")
        expect(progress).to_contain_text("Unsure · 2 rated")
        expect(progress).not_to_contain_text("correct on first attempt")
        form = goto("exams")
        if form.get_by_role("button", name="Choose new practice").count():
            form.get_by_role("button", name="Choose new practice").click()
        form.get_by_label("Minutes (0 for untimed)").fill("1")
        form.get_by_role("button", name="Start custom practice").click()
        expect(form.locator("[data-clock]")).to_be_hidden()
        page.clock.fast_forward(61_000)
        expect(form.get_by_role("heading", name="Answer review")).to_be_visible()
        expect(form.get_by_role("heading", name="Raw results")).to_have_count(0)
        expect(form.get_by_role("heading", name="Section time")).to_have_count(0)
        parallel = goto("ch26-s7")
        parallel.get_by_role("link", name="Practice item 1").click()
        logical = page.locator("#logical")
        expect(logical.get_by_label("Search text or question ID")).to_have_value("lr-applied-01")
        expect(logical.get_by_label("Choose a question")).to_have_value("lr-applied-01")
        logical.get_by_role("radio").nth(3).check()
        logical.get_by_label("Confidence (optional)").select_option("confident")
        logical.get_by_role("button", name="Check answer").click()
        expect(logical).to_contain_text("Best answer D")
        progress = goto("progress")
        expect(progress).to_contain_text("Confident · 2 rated")
        resources = goto("resources")
        expect(resources.get_by_role("link", name="Official Reading Comprehension sample questions")).to_be_visible()
        textbook = goto("textbook")
        with page.expect_download() as receipt:
            textbook.get_by_role("button", name="Download standalone textbook").click()
        exported_textbook = pathlib.Path(receipt.value.path()).read_text()
        assert "Can a valid argument have a false conclusion?" in exported_textbook
        assert "passengers must now consult two tables" in exported_textbook
        assert "Separate the reported evaluation" in exported_textbook
        assert '#reading/sediment-records' in exported_textbook
        assert "section-check-editorial-4-12" in exported_textbook
        assert "section-check-editorial-19-03" in exported_textbook
        assert "section-check-editorial-24-bayes" in exported_textbook
        assert "section-check-editorial-30-layers" in exported_textbook
        assert "lesson-rc26-31-1" in exported_textbook
        assert "Capstone: a complete untimed evidence trace" in exported_textbook
        assert "Capstone: coordinating the standards of rational evaluation" in exported_textbook
        assert "Extended reasoning and independent transfer" in exported_textbook
        assert "Pairwise compatibility does not settle a whole theory" in exported_textbook
        assert "Cumulative formal logic review: Chapters 5–12" in exported_textbook
        assert "Cumulative review: informal and inductive reasoning" in exported_textbook
        assert "Flagging results for 1,000 hypothetical records" in exported_textbook
        assert "What proportion of flagged applications miss a document?" in exported_textbook
        assert "B. 20/50" in exported_textbook
        assert 'href="https://noumena000.github.io/Law-School-Mastery/#logical/lr-applied-01"' in exported_textbook
        assert 'href="https://noumena000.github.io/Law-School-Mastery/#reading/measured-praise"' in exported_textbook
        assert "Confidence (optional)" not in exported_textbook
        assert ".learning-figure" in exported_textbook
        assert "Show answer and reasoning" in exported_textbook
        assert "A valid inference can have a false premise." not in exported_textbook

        routes = ["home", "ch1", "ch2", "ch6", "ch12", "ch13", "ch14", "ch15", "ch16", "ch17", "ch18", "ch19-s11", "ch20", "ch21", "ch22", "ch23", "ch24", "ch25-editorial-transfer", "ch26-s7", "ch27-editorial-transfer", "ch28", "ch29-editorial-transfer", "ch30-editorial-transfer", "ch32", "ch36", "ch40", "reading/labels-and-ownership", "textbook", "logical", "reading/shared-gate", "writing", "laboratory", "exams", "settings", "jd-next", "jd-lesson/jd-08", "jd-case/jd-case-hamer", "jd-brief/jd-case-hawkins", "jd-exam"]
        for width in (320, 375, 390, 430, 768, 1366):
            page.set_viewport_size({"width": width, "height": 900})
            for route in routes:
                goto(route)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, route, page.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => {const r=e.getBoundingClientRect();return r.width && r.right > innerWidth+1 && !e.closest('.learning-table,.lab-tablewrap,pre')}).slice(0,12).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className),right:Math.round(e.getBoundingClientRect().right)}))"""))
            print(f"{width}px · {len(routes)} routes rendered without document overflow", flush=True)
        page.set_viewport_size({"width":390,"height":844})
        goto("home")
        page.keyboard.press("Tab")
        expect(page.get_by_role("button",name="Contents")).to_be_visible()
        page.get_by_role("button",name="Contents").focus()
        page.keyboard.press("Enter")
        expect(page.get_by_role("link",name="Textbook",exact=True)).to_be_visible()
        page.keyboard.press("Tab")
        expect(page.locator(":focus")).to_be_visible()

        goto("ch32")
        page.evaluate("navigator.serviceWorker.ready")
        page.reload()
        page.evaluate("""async () => {
            for (let i=0; i<30 && !navigator.serviceWorker.controller; i++) await new Promise(r=>setTimeout(r,100));
            if (!navigator.serviceWorker.controller) throw Error('Missing service worker controller');
            await fetch('content/chapters/32.txt');
            await fetch('data/assessments.json');
        }""")
        assert page.evaluate("""async () => {
            const regs=await navigator.serviceWorker.getRegistrations();
            const scopes=regs.map(r=>new URL(r.scope).pathname.toLowerCase()).sort();
            const names=await caches.keys();
            return JSON.stringify(scopes)===JSON.stringify(['/courses/lsat-logic/','/law-school-mastery/']) &&
                names.includes('lsat-mastery-course-fixture') && names.includes('unrelated-fixture') &&
                !names.includes('law-school-mastery-course-v5-obsolete') &&
                names.some(n=>n.startsWith('law-school-mastery-course-v5-'));
        }""")
        assert page.evaluate("localStorage.getItem('lsatmastery:v1')") == original
        assert page.evaluate("localStorage.getItem('lsatlogic:journal')") == '"original note"'
        offline_settings = goto('settings')
        offline_settings.get_by_role('button', name='Check offline coverage').click()
        expect(offline_settings.locator('[data-offline-status]')).to_contain_text('course assets cached')
        counts = offline_settings.locator('[data-offline-status]').inner_text().split()
        assert counts[0] == counts[2], counts
        goto('ch32')
        context.set_offline(True)
        page.reload()
        expect(page.locator("#ch32")).to_contain_text("The interpretive problem")
        page.goto(url + "#jd-lesson/jd-14")
        expect(page.locator("#jd-lesson")).to_contain_text("Promissory Estoppel")
        page.goto(url + "#ch1-s3")
        expect(page.locator("#ch1-s3")).to_contain_text("Thursday’s workshop")
        page.goto(url + "#predicate/witness")
        page.locator("#predicate").get_by_role("button", name="Evaluate model").click()
        expect(page.locator("#predicate").get_by_role("status")).to_contain_text("This is a countermodel")
        context.set_offline(False)
        assert not errors, errors
        print("Navigation, study workflows, timer, backup, offline and keyboard checks passed.", flush=True)
        browser.close()
finally:
    server.terminate()
    server.wait()
    fixture.cleanup()
