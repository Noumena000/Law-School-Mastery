"""Run automated WCAG rule checks in Chromium on representative course routes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import sys

from playwright.sync_api import expect, sync_playwright

SITE = Path(__file__).resolve().parents[1]
AXE = Path(sys.argv[1]).resolve()


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


routes = (
    "home", "textbook", "ch3", "ch10", "ch45/lesson-transfer-45",
    "predicate/order", "cumulative/formal", "reading/measured-praise",
    "law-foundations/lf-01", "jd-lesson/jd-10", "progress", "settings",
)
failures = []
with TemporaryDirectory() as web_root:
    (Path(web_root) / "Law-School-Mastery").symlink_to(SITE, target_is_directory=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=web_root)) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        base = f"http://127.0.0.1:{server.server_port}/Law-School-Mastery/"
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                page = browser.new_page(viewport={"width":390,"height":844})
                for theme in ("light", "dark"):
                    for route in routes:
                        page.goto(base + "#" + route)
                        article = page.locator("main > article:visible")
                        expect(article).to_have_count(1)
                        body = article.locator(".course-body")
                        if body.count():
                            expect(body).not_to_contain_text("Loading course material")
                        expect(article.locator("[role=alert]")).to_have_count(0)
                        page.evaluate("(theme) => document.documentElement.dataset.theme = theme", theme)
                        page.add_script_tag(path=AXE)
                        violations = page.evaluate("""async () => (await axe.run({
                          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
                        })).violations.map(rule=>({id:rule.id,targets:rule.nodes.map(node=>({target:node.target.join(' '),details:node.failureSummary}))}))""")
                        for violation in violations:
                            failures.append((theme, route, violation))
                browser.close()
        finally:
            server.shutdown()
            worker.join()

assert not failures, '\n'.join(str(failure) for failure in failures)
print(f"Automated WCAG A/AA rules passed in {len(routes)} Chromium routes across both themes.")
