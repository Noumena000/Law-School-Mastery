import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'));

test('cross-subject sets use distinct questions with tagged feedback and live lesson references',()=>{
  const groups=read('cumulative-review');
  assert.equal(groups.length,3);
  const known=new Set([
    ...Array.from({length:60},(_,i)=>'ch'+(i+1)),
    ...read('jd-next/chapters').map(x=>x.id),
    ...read('law-foundations/lessons').chapters.map(x=>x.id),
  ]);
  const reserved=new Set(['logical','legacy-lr','assessments','lesson-practice','jd-next/questions'].flatMap(name=>read(name).map(q=>q.id)));
  for(const group of groups){
    assert.equal(group.questions.length,8,group.id);
    assert(new Set(group.questions.map(q=>q.concept)).size>=6,group.id);
    for(const q of group.questions){
      assert(!reserved.has(q.id),q.id);
      reserved.add(q.id);
      assert(known.has(q.chapter),q.id);
      assert.equal(new Set(q.choices).size,3,q.id);
      assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length,q.id);
      assert(q.explanations.length===3&&q.explanations.every(why=>why.length>20),q.id);
    }
  }
});
