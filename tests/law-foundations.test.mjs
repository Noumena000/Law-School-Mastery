import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const {chapters,sources}=JSON.parse(readFileSync(new URL('../data/law-foundations/lessons.json',import.meta.url)));
test('foundation chapters have worked examples, recognized sources and independent checks',()=>{
  assert.equal(chapters.length,6);
  const questionIds=new Set();
  for (const chapter of chapters){
    assert.match(chapter.id,/^lf-\d\d$/);
    assert(chapter.objective.length>30);
    assert(chapter.sections.every(section=>section.paragraphs.length>=2));
    assert(chapter.references.every(id=>sources[id]?.[1].startsWith('https://')));
    assert.equal(chapter.questions.length,2);
    for(const q of chapter.questions){
      assert.equal(q.chapter,chapter.id);
      assert(q.id.startsWith(chapter.id)&&!questionIds.has(q.id));
      questionIds.add(q.id);
      assert.equal(new Set(q.choices).size,3);
      assert(q.answer>=0&&q.answer<3);
      assert(q.explanations.length===3&&q.explanations.every(text=>text.length>20));
    }
  }
});
