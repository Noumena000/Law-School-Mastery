"""Build textbook HTML, glossary, PDF and EPUB from the same site curriculum."""
import argparse
import os
import pathlib
import socket
import subprocess
import sys
import time
import tempfile
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=pathlib.Path)
args=parser.parse_args()
output=args.output.resolve()
output.mkdir(parents=True,exist_ok=True)
root=pathlib.Path(__file__).resolve().parents[3]

with socket.socket() as sock:
    sock.bind(("127.0.0.1",0))
    port=sock.getsockname()[1]

server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root)],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        try:
            with socket.create_connection(("127.0.0.1",port),timeout=.2):
                break
        except OSError:
            time.sleep(.05)
    with sync_playwright() as p:
        launch={"args":["--no-sandbox"]}
        if os.environ.get("LSAT_CHROMIUM"):
            launch["executable_path"]=os.environ["LSAT_CHROMIUM"]
        browser=p.chromium.launch(**launch)
        page=browser.new_page(accept_downloads=True)
        page.goto(f"http://127.0.0.1:{port}/courses/lsat-logic/#textbook")
        for label in ("Download standalone textbook","Download glossary"):
            with page.expect_download() as receipt:
                page.get_by_role("button",name=label).click()
            receipt.value.save_as(output/receipt.value.suggested_filename)
        html=output/"LSAT-Mastery-Textbook.html"
        page.goto(html.as_uri())
        page.locator("details").evaluate_all("(nodes) => nodes.forEach(node => node.open = true)")
        page.pdf(path=output/"LSAT-Mastery-Textbook.pdf",format="Letter",print_background=False,tagged=True,
                 margin={"top":".55in","right":".62in","bottom":".55in","left":".62in"})
        epub_source=page.evaluate("""() => {
            for (const article of document.querySelectorAll('article')) {
                const heading=article.querySelector('h1');
                if (article.id) heading.id=article.id;
                article.replaceWith(...article.childNodes);
            }
            const main=document.querySelector('main');
            main.replaceWith(...main.childNodes);
            return document.documentElement.outerHTML;
        }""")
        browser.close()
    with tempfile.TemporaryDirectory() as scratch:
        source=pathlib.Path(scratch)/"textbook.html"
        source.write_text(epub_source,encoding="utf-8")
        subprocess.run(["pandoc",str(source),"--from=html","--to=epub3","--toc","--split-level=1","-M","lang=en-US",
                        "-M","title=LSAT Mastery: A Philosophy-Informed Approach to Logic, Reading, and Argumentation",
                        "--output",str(output/"LSAT-Mastery-Textbook.epub")],check=True)
finally:
    server.terminate()
    server.wait()
