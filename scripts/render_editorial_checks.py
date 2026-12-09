"""Render reviewed foundation questions into the static textbook; --check detects drift."""
from pathlib import Path
from html import escape
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/editorial/foundations-checks.json'

def render(item):
    key = item['id']
    labels = [chr(65 + i) for i in range(len(item['choices']))]
    options = ''.join(f'<label><input type="radio" name="{key}" value="{letter}"><span>{letter}. {escape(choice)}</span></label>' for letter, choice in zip(labels,item['choices']))
    reasons = ''.join(f'<p><strong>{letter}.</strong> {escape(reason)}</p>' for letter, reason in zip(labels,item['explanations']))
    return f'''<div class="section-check"><p class="eyebrow">ORIGINAL INSTRUCTIONAL EXERCISE · UNTIMED · {escape(item['difficulty'].upper())}</p><div class="practice-item" data-practice="{key}" data-concept="{item['concept']}" data-difficulty="{item['difficulty']}"><fieldset><legend>{escape(item['stem'])}</legend>{options}</fieldset><details><summary>Optional hint</summary><p>{escape(item['hint'])}</p></details><button type="button" class="practice-reveal">Check answer</button><div class="practice-feedback" hidden><p><strong>Best answer: {labels[item['answer']]}</strong></p>{reasons}<p><a href="#{item['section']}">Review the supporting explanation</a></p></div></div></div>'''

def updated(source):
    source = re.sub(r'\n<!-- editorial-checks-start:ch[0-9]+ -->.*?<!-- editorial-checks-end -->', '', source, flags=re.S)
    items = json.loads(SOURCE.read_text())
    for number in range(1,20):
        chapter=f'ch{number}'
        body=''.join(render(q) for q in items if q['chapter']==chapter)
        block=f'\n<!-- editorial-checks-start:{chapter} --><h3>Independent applications and transfer</h3><p>Choose an answer before opening the reasoning. The hints are optional; written work and timing are not required.</p>{body}<!-- editorial-checks-end -->'
        source,count=re.subn(r'(<section id="'+chapter+r'-s6">.*?)(</section>)',lambda m:m[1]+block+m[2],source,count=1,flags=re.S)
        assert count==1,chapter
    return source

if __name__ == '__main__':
    path=ROOT/'index.html'
    before=path.read_text()
    after=updated(before)
    if '--check' in sys.argv:
        if before!=after:
            raise SystemExit('Foundation question source and textbook differ; run scripts/render_editorial_checks.py')
        print('Foundation question source matches static textbook.')
    else:
        path.write_text(after)
