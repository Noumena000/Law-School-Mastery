import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beginExam,advanceExam,examMetrics,freshState,validateState} from '../scripts/state.mjs';
import {jdRoutes} from '../scripts/jd-next.mjs';

const read=name=>JSON.parse(readFileSync(new URL('../data/jd-next/'+name+'.json',import.meta.url),'utf8'));
const chapters=read('chapters'),cases=read('cases'),questions=read('questions'),cards=read('flashcards'),variants=read('variations'),sources=read('sources');
test('JD-Next curriculum covers eight weeks with traceable authorities and mastery checks',()=>{
  assert.equal(chapters.length,20);
  assert.deepEqual([...new Set(chapters.map(ch=>ch.week))],[1,2,3,4,5,6,7,8]);
  const ids=new Set();
  for(const ch of chapters){
    assert.match(ch.id,/^jd-\d{2}$/);
    assert(!ids.has(ch.id));
    ids.add(ch.id);
    if(ch.instruction){
      assert(ch.paragraphs.length>=2&&ch.instruction.takeaway&&ch.exercise.note,ch.id);
      assert(ch.instruction.sections.length>=4,ch.id);
      assert(ch.instruction.sections.filter(section=>section.check).length>=3,ch.id);
      for(const section of ch.instruction.sections){
        assert(section.title&&section.paragraphs.length>0,ch.id);
        if(section.check)assert(section.check.prompt&&section.check.feedback,ch.id);
      }
    } else {
      assert(ch.paragraphs.length>=4&&ch.paragraphs.join(' ').split(/\s+/).length>=130,ch.id);
    }
    assert(ch.objective&&ch.exercise.prompt&&ch.exercise.model,ch.id);
    assert(ch.references.every(ref=>sources[ref]||cases.some(item=>item.id==='jd-case-'+ref)),ch.id);
    assert.equal(questions.filter(q=>q.chapter===ch.id&&q.kind==='mastery').length,1,ch.id);
  }
  for (const id of ['jd-01',...Array.from({length:12},(_,i)=>'jd-'+String(9+i).padStart(2,'0'))]) {
    const lesson=chapters.find(item=>item.id===id);
    assert(lesson.instruction,id);
    assert(questions.some(q=>q.chapter===id&&q.kind==='application'),id);
  }
  assert.equal(typeof jdRoutes['jd-case'][1],'function');
  assert.equal(typeof jdRoutes['jd-exam'][1],'function');
});
test('case studies link opinions and provide posture, decision, limits and original exercises',()=>{
  assert.equal(cases.length,11);
  for(const item of cases){
    assert.match(item.source,/^https:\/\//);
    assert.match(item.date,/\d{4}/);
    assert(item.cite&&item.court&&item.facts.length>=3,item.id);
    for(const field of ['context','posture','issue','rule','holding','analysis','disposition','doctrine','limits','philosophy'])assert(item[field].trim().length>0,item.id+' '+field);
    assert(item.variation.prompt&&item.variation.model);
    assert.equal(questions.filter(q=>q.kind==='case:'+item.id.slice(8)).length,1,item.id);
  }
});
test('original exercises have unique namespaced identifiers and complete rationales',()=>{
  const all=[...chapters,...cases,...questions,...cards,...variants];
  assert.equal(new Set(all.map(x=>x.id)).size,all.length);
  for(const q of questions){
    assert.equal(q.choices.length,3);
    assert.equal(new Set(q.choices).size,3);
    assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<3,q.id);
    assert.equal(q.explanations.length,q.choices.length);
    assert(q.explanations.every(e=>e.length>12),q.id);
  }
  for(const item of [...questions,...cards,...variants])assert(chapters.some(ch=>ch.id===item.chapter),item.id);
  for(const v of variants){
    assert.equal(v.options.length,2);
    assert.notEqual(v.options[0].analysis,v.options[1].analysis);
  }
});
test('timing discrepancy remains documented and JD practice state does not alter LSAT state',()=>{
  const f=read('format');
  assert.equal(f.publishedTotalMinutes,240);
  assert.equal(f.scoredQuestions,70);
  assert.equal(f.sections.reduce((n,s)=>n+s.maximumMinutes,f.intermissionMinutes+f.writingMinutes),245);
  assert.match(f.timingNote,/245/);
  assert.match(f.timingNote,/conflicting/);
  assert.deepEqual(
    [f.alternate.questions,f.alternate.scoredQuestions,f.alternate.writingMinutes,f.alternate.intermissionMinutes],
    [80,60,30,10],
  );
  const state=freshState();
  state.session=beginExam('Unfinished LSAT',[{type:'LR',minutes:0,breakAfter:0,ids:['lr-001'],scored:['lr-001']}],1000);
  const ids=questions.slice(-3).map(q=>q.id);
  state.jdSession=beginExam('JD drill',[{type:'JD',minutes:2,breakAfter:0,ids,scored:ids}],1000);
  state.jdSession.answers[ids[0]]=questions.find(q=>q.id===ids[0]).answer;
  const loaded=validateState(JSON.parse(JSON.stringify(state)));
  advanceExam(loaded.jdSession,121000);
  assert.equal(loaded.jdSession.phase,'done');
  assert.equal(loaded.session.phase,'active');
  assert.equal(examMetrics(loaded.jdSession,new Map(questions.map(q=>[q.id,q]))).correct,1);
  delete state.jdSession;
  delete state.jdBriefs;
  assert.equal(validateState(state).jdSession,null);
  assert.deepEqual(validateState(state).jdBriefs,{});
});
