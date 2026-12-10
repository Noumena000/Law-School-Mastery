"""iPhone-sized layouts and core interactions in Playwright WebKit."""
from functools import partial
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with TemporaryDirectory() as web_root:
    project = Path(web_root) / "Law-School-Mastery"
    project.symlink_to(Path(__file__).resolve().parents[1], target_is_directory=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=web_root)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{server.server_port}/{project.name}/"
        try:
            with sync_playwright() as p:
                browser = p.webkit.launch()
                page = browser.new_page(**p.devices["iPhone 13"])
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                sample = (
                    "home", "ch1", "ch8", "ch10", "ch12", "ch13", "ch16", "ch17",
                    "ch19-s11", "ch20", "ch22", "ch24", "ch26-s7", "logical/lr-applied-01",
                    "ch32", "ch36", "reading/labels-and-ownership", "reading/sediment-records",
                    "reading/restoration-states", "textbook", "lab-proof",
                    "predicate/order", "predicate/proofs", "cumulative/formal", "reading/shared-gate",
                    "exams", "progress", "settings", "law-foundations/lf-01", "jd-next",
                    "jd-lesson/jd-08", "jd-brief/jd-case-hawkins",
                )
                jd = json.loads((project / "data/jd-next/chapters.json").read_text())
                foundations = json.loads((project / "data/law-foundations/lessons.json").read_text())["chapters"]
                legal_titles = {f"jd-lesson/{lesson['id']}": lesson["title"] for lesson in jd}
                legal_titles.update({f"law-foundations/{lesson['id']}": lesson["title"] for lesson in foundations})
                full = (*sample, *(f"ch{i}" for i in range(1, 61)), *legal_titles)
                overflow = []
                for width in (320, 375, 390, 430):
                    page.set_viewport_size({"width": width, "height": 844})
                    routes = tuple(dict.fromkeys(full if width in (320, 390) else sample))
                    for route in routes:
                        page.goto(base + "#" + route)
                        page.evaluate("document.fonts.ready")
                        article = page.locator("main > article:visible")
                        expect(article).to_have_count(1)
                        expected = route.split("/", 1)[0]
                        if route.startswith("lab-"):
                            expected = "reasoning-lab"
                        elif re.fullmatch(r"ch[0-9]+-s[0-9]+", route):
                            expected = route.split("-", 1)[0]
                        expect(article).to_have_attribute("id", expected)
                        course_body = article.locator(".course-body")
                        if course_body.count():
                            expect(course_body).not_to_contain_text("Loading course material")
                        expect(article.locator("[role=alert]")).to_have_count(0)
                        if route in legal_titles:
                            expect(article.get_by_role("heading", name=legal_titles[route], exact=True)).to_be_visible()
                        if not page.evaluate("width => document.documentElement.scrollWidth <= width", width):
                            offending = article.evaluate("""(article,width) => [...article.querySelectorAll('*')]
                                .filter(e=>e.getBoundingClientRect().right>width+1&&!e.closest('.learning-table,.lab-tablewrap,pre'))
                                .slice(0,8).map(e=>e.id||e.tagName)
                            """,width)
                            overflow.append((width,route,offending))
                    print(f"WebKit {width}px · {len(routes)} routes checked", flush=True)
                assert not overflow, overflow

                item = page.locator('[data-practice="section-check-17-application-1"]')
                page.goto(base + "#ch17-s3")
                item.get_by_role("radio").nth(1).check()
                item.get_by_label("Confidence (optional)").select_option("somewhat")
                item.get_by_role("button", name="Check answer").tap()
                expect(item.locator(".practice-feedback")).to_contain_text("Best answer: B")
                page.reload()
                expect(item.get_by_role("radio").nth(1)).to_be_checked()
                page.goto(base + "#progress")
                expect(page.locator("#progress")).to_contain_text("Somewhat confident · 1 correct of 1 rated")
                assert not errors, errors
                browser.close()
        finally:
            server.shutdown()
            thread.join()
