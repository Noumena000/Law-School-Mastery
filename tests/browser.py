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
        page.get_by_role("button", name="Compare formulas").click()
        expect(page.get_by_role("status").last).to_contain_text("Equivalent")

        article = goto("textbook")
        article.get_by_label("Search chapter titles").fill("contextual")
        article.get_by_role("link", name="32. Contextual Interpretation and Textual Evidence").click()
        expect(page.locator("#ch32")).to_be_visible()
        page.locator("#ch32").get_by_role("button", name="Bookmark chapter").click()
        page.locator("#ch32").get_by_role("radio").nth(1).check()
        page.locator("#ch32").get_by_role("button", name="Submit answer").click()
        expect(page.locator("#ch32").get_by_role("status")).to_contain_text("Correct")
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

        for chapter in range(1, 61):
            article = goto(f"ch{chapter}")
            expect(article).to_have_attribute("id", f"ch{chapter}")
            expect(article.get_by_role("heading", level=1)).to_be_visible()
        print("All 60 chapter fragments resolved.", flush=True)

        routes = ["home", "ch1", "ch32", "textbook", "logical", "reading/shared-gate", "writing", "laboratory", "exams", "settings"]
        for width in (375, 390, 430, 768, 1366):
            page.set_viewport_size({"width": width, "height": 900})
            for route in routes:
                goto(route)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, route)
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
        context.set_offline(True)
        page.reload()
        expect(page.locator("#ch32")).to_contain_text("The interpretive problem")
        context.set_offline(False)
        assert not errors, errors
        print("Navigation, study workflows, timer, backup, offline and keyboard checks passed.", flush=True)
        browser.close()
finally:
    server.terminate()
    server.wait()
    fixture.cleanup()
