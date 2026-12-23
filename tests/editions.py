"""Verify the generated textbook editions from a build directory."""
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile

directory = Path(sys.argv[1])
stem = directory / "LSAT-Mastery-Textbook"
html = stem.with_suffix(".html").read_text(encoding="utf-8")
assert 'id="ch10"' in html and 'id="ch60"' in html
assert html.count('class="development-notice"') == 16
assert "LSAT® is a registered trademark of the Law School Admission Council" in html
assert "Try quantifier order in a finite model" in html
assert "section-check-editorial-4-12" in html
assert "section-check-editorial-19-03" in html
assert "Pairwise compatibility does not settle a whole theory" in html

class BookAnchors(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.fragments = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if "id" in attributes:
            self.ids.add(attributes["id"])
        href = attributes.get("href", "")
        if tag == "a" and href.startswith("#"):
            self.fragments.add(href[1:])


anchors = BookAnchors()
anchors.feed(html)
assert anchors.fragments <= anchors.ids, sorted(anchors.fragments - anchors.ids)

pdf = stem.with_suffix(".pdf")
metadata = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
assert any(line.startswith("Tagged:") and line.endswith("yes") for line in metadata.splitlines())
text = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True)
assert "Quantifiers" in text and "Test Readiness" in text
with ZipFile(stem.with_suffix(".epub")) as ebook:
    assert ebook.testzip() is None
    assert ebook.read("mimetype") == b"application/epub+zip"
    container = ElementTree.fromstring(ebook.read("META-INF/container.xml"))
    package_name = container.find(".//{*}rootfile").attrib["full-path"]
    package = ElementTree.fromstring(ebook.read(package_name))
    assert package.attrib["version"].startswith("3")
    assert package.find(".//{http://purl.org/dc/elements/1.1/}title").text == "Logic & Reasoning Mastery: Logic, Critical Thinking and LSAT Preparation"
    pages = [name for name in ebook.namelist() if name.endswith(".xhtml")]
    for name in pages:
        ElementTree.fromstring(ebook.read(name))
    content = b" ".join(ebook.read(name) for name in pages).decode("utf-8")
    assert "Quantifiers" in content and "Test Readiness" in content
assert (directory / "LSAT-Mastery-Glossary.txt").stat().st_size > 100
print("Standalone HTML, tagged PDF, EPUB 3 and glossary verified.")
