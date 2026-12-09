import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {logicParse,logicEval,logicRows} from '../scripts/logic.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const questions=JSON.parse(read('content/editorial/foundations-checks.json'));
const html=read('index.html');
test('editorial applications preserve unique identifiers, complete feedback, hints and supporting sections',()=>{
 const ids=[...html.matchAll(/data-practice="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(questions.length,89);
 for(const q of questions){
  assert.equal(ids.filter(id=>id===q.id).length,1,q.id);
  assert(html.includes('id="'+q.section+'"'),q.section);
  assert(q.section.startsWith(q.chapter+'-'));
  assert(['Introductory','Intermediate','Advanced'].includes(q.difficulty));
  assert(q.hint.length>20&&q.concept);
  assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);
  assert.equal(q.explanations.length,4);assert(q.explanations.every(s=>s.trim().length>0));
  assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
 }
});
test('new foundation examples distinguish pairwise consistency, equivalence and conditional truth',()=>{
 const rows=logicRows(['P','Q']);const value=(s,r)=>logicEval(logicParse(s),r);
 const set=['P','Q','¬(P ∧ Q)'];
 assert(!rows.some(r=>set.every(s=>value(s,r))));
 for(let i=0;i<3;i++)assert(rows.some(r=>set.filter((_,j)=>j!==i).every(s=>value(s,r))));
 assert(rows.every(r=>value('P ∧ ¬P',r)===value('Q ∧ ¬Q',r)));
 assert(!rows.some(r=>value('P ∧ ¬P',r)));
 assert(value('P → Q',{P:false,Q:false}));
 assert(rows.some(r=>value('P',r)&&!value('P ∧ Q',r)));
 // Domain-size restriction changes opposition: empty, singleton, then mixed.
 const opposition=members=>[members.every(Boolean),members.every(v=>!v)];
 assert.deepEqual(opposition([]),[true,true]);
 assert.deepEqual(opposition([true]),[true,false]);
 assert.deepEqual(opposition([false]),[false,true]);
 assert.deepEqual(opposition([true,false]),[false,false]);
});

test('reviewed compound transformations and rule applications hold on every valuation',()=>{
 const rows=logicRows(['P','Q','R','A','B']);
 const v=(s,r)=>logicEval(logicParse(s),r);
 const equivalents=[
  ['P → (Q ∨ R)','(P → Q) ∨ R'],
  ['¬((P ∨ Q) → R)','(P ∨ Q) ∧ ¬R'],
  ['¬(P ∨ Q) → R','(¬P ∧ ¬Q) → R'],
  ['¬((P ∧ Q) ∨ R)','(¬P ∨ ¬Q) ∧ ¬R'],
 ];
 for(const [a,b] of equivalents)assert(rows.every(r=>v(a,r)===v(b,r)),a);
 const valid=[
  [['(A ∨ B) → P','A','P → Q'],'Q'],
  [['A ∨ B','¬B'],'A'],
  [['P → (Q ∨ R)','¬Q','P'],'R'],
  [['P → Q','Q → R'],'P → (R ∨ A)'],
 ];
 for(const [premises,conclusion] of valid)assert(rows.every(r=>!premises.every(p=>v(p,r))||v(conclusion,r)),conclusion);
 assert(rows.some(r=>v('P ∧ (Q ∨ R)',r)!==v('(P ∧ Q) ∨ R',r)));
 assert(rows.some(r=>v('(A ∧ B) → P',r)&&v('A',r)&&!v('P',r)));
 // Directed relation from Chapter 10: both people recommend Ada, nobody recommends Bo.
 const domain=[0,1], relation=(x,y)=>y===0;
 assert(domain.every(x=>domain.some(y=>relation(x,y))));
 assert(domain.some(y=>domain.every(x=>relation(x,y))));
 assert(!domain.some(x=>domain.every(y=>relation(x,y))));
});

test('reviewed probability and selection examples use their stated populations',()=>{
 const population=[
  {skill:true,sponsored:true,n:25},{skill:true,sponsored:false,n:25},
  {skill:false,sponsored:true,n:25},{skill:false,sponsored:false,n:25},
 ];
 const count=(rows,p)=>rows.filter(p).reduce((sum,row)=>sum+row.n,0);
 const proportion=(rows,event,condition)=>count(rows,r=>event(r)&&condition(r))/count(rows,condition);
 assert.equal(proportion(population,r=>r.sponsored,r=>r.skill),0.5);
 assert.equal(proportion(population,r=>r.sponsored,r=>!r.skill),0.5);
 const selected=population.filter(r=>r.skill||r.sponsored);
 assert.equal(count(selected,()=>true),75);
 assert.equal(proportion(selected,r=>r.sponsored,r=>!r.skill),1);
 assert.equal(proportion(selected,r=>r.sponsored,r=>r.skill),0.5);
 assert.equal(40+30-10,60);
 assert.notEqual(10/100,(40/100)*(30/100));
 const h1Evidence=10*0.8,h2Evidence=90*0.2;
 const posterior=h1Evidence/(h1Evidence+h2Evidence);
 assert.equal(posterior,8/26);assert(posterior>0.1&&posterior<0.5);
 assert.equal((h1Evidence/h2Evidence),(10/90)*(0.8/0.2));
});


test('applied-reasoning continuation has stable, fully explained embedded checks',()=>{
 const ids=[...html.matchAll(/data-practice="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(let n=20;n<=24;n++){
  const sectionId='ch'+n+'-editorial-transfer';
  const start=html.indexOf('id="'+sectionId+'"');
  assert(start>=0,sectionId);
  const section=html.slice(start,html.indexOf('</section>',start));
  const items=[...section.matchAll(/data-practice="(section-check-editorial-\d+-[a-z]+(?:-[a-z]+)*)"[\s\S]*?<\/fieldset>[\s\S]*?Best answer:\s*([A-D])[\s\S]*?<\/ul>/g)];
  assert.equal(items.length,4,sectionId);
  for(const item of items){
   assert(item[1].startsWith('section-check-editorial-'+n+'-'));
   assert.equal([...item[0].matchAll(/type="radio"/g)].length,4);
   assert.equal([...item[0].matchAll(/<li><strong>[A-D]\.<\/strong>/g)].length,4);
   assert(item[0].includes('Optional hint'));
  }
  assert.equal([...section.matchAll(/Review the supporting explanation/g)].length,4);
 }
});

test('applied examples establish the stated entailments and countervaluations',()=>{
 const rows=logicRows(['A','B','C','P','Q','R']);
 const v=(s,r)=>logicEval(logicParse(s),r);
 const entails=(premises,conclusion)=>rows.every(r=>!premises.every(p=>v(p,r))||v(conclusion,r));
 assert(entails(['A','B','(A ∧ B) → C'],'C'));
 assert(!entails(['A','(A ∧ B) → C','C → B'],'C'));
 assert(entails(['P → Q','Q → R','P'],'R'));
 assert(!entails(['P → Q','Q → R','Q → P'],'R'));
 assert(!entails(['P → Q','¬P'],'¬Q'));
 assert(entails(['(A ∨ B) → C','C → ¬P','P'],'¬A'));
 assert.equal(100*2,200);assert.equal(300*1,300);
 const posterior=(0.3*0.8)/(0.3*0.8+0.7*0.4);
 assert(Math.abs(posterior-6/13)<1e-12);
 assert(posterior>0.3&&posterior<0.5);
});

test('new original banks and the full 2027 form match the announced structure',()=>{
 const lr=JSON.parse(read('data/logical.json'));
 const rc=JSON.parse(read('data/reading.json'));
 assert.equal(lr.filter(q=>q.id.startsWith('lr-ed26-')||q.id.startsWith('lr-f27-')).length,38);
 const newSets=rc.filter(s=>s.id.startsWith('ed26-'));
 assert.equal(newSets.length,2);
 for(const set of newSets){
  assert.equal(set.questions.length,7);
  assert(set.groups.flatMap(g=>g.paragraphs).join(' ').split(/\s+/).length>=350);
  assert(set.questions.every(q=>q.hint&&q.evidence.includes('¶')));
 }
 const forms=JSON.parse(read('data/exam-forms.json'));
 const full=forms.find(f=>f.id==='full-2027-01');
 assert(full&&!full.short);
 assert.equal(full.format,'aug-2027');
 assert.deepEqual(full.sections.map(s=>[s.ids.length,s.scored.length,s.minutes,s.breakAfter]),[[40,27,52,10],[32,25,45,10],[32,25,45,0]]);
 const allIds=forms.flatMap(f=>f.sections.flatMap(s=>s.ids));
 assert.equal(new Set(allIds).size,allIds.length);
});


test('integration continuation has stable, fully explained embedded checks',()=>{
 const ids=[...html.matchAll(/data-practice="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(let n=25;n<=30;n++){
  const sectionId='ch'+n+'-editorial-transfer';
  const start=html.indexOf('id="'+sectionId+'"');
  assert(start>=0,sectionId);
  const section=html.slice(start,html.indexOf('</section>',start));
  const items=[...section.matchAll(/data-practice="(section-check-editorial-\d+-[a-z]+(?:-[a-z]+)*)"[\s\S]*?<\/fieldset>[\s\S]*?Best answer:\s*([A-D])[\s\S]*?Review the supporting explanation/g)];
  assert.equal(items.length,n===30?10:6,sectionId);
  for(const item of items){
   assert(item[1].startsWith('section-check-editorial-'+n+'-'));
   assert.equal([...item[0].matchAll(/type="radio"/g)].length,4);
   assert.equal([...item[0].matchAll(/<p><strong>[A-D]\.<\/strong>/g)].length,4);
   assert(item[0].includes('<summary>Optional hint</summary>'));
  }
 }
});

test('integration examples preserve logical direction, witness scope and denominators',()=>{
 const rows=logicRows(['A','B','C','P','Q','R']);
 const v=(s,r)=>logicEval(logicParse(s),r);
 const entails=(premises,conclusion)=>rows.every(r=>!premises.every(p=>v(p,r))||v(conclusion,r));
 assert(entails(['A ∨ B','A → C','B → C'],'C'));
 assert(entails(['P → Q','¬Q'],'¬P'));
 assert(!entails(['P → Q','¬P'],'¬Q'));
 assert(!entails(['P → Q','Q'],'P'));
 assert(!entails(['(A ∧ ¬B) → C','A','B'],'¬C'));
 assert(entails(['(A ∧ ¬B) → C','A','¬B'],'C'));
 assert.equal(120/1200,0.1);
 assert.equal(80/200,0.4);
 assert.equal(20/25,0.8);
 assert.equal(20/100,0.2);
 assert.equal((90*2+10*20)/100,3.8);
 assert.equal((10*1+90*18)/100,16.3);
 const records=[{archive:true,incomplete:true,illustrated:false},{archive:false,incomplete:true,illustrated:true}];
 assert(records.some(x=>x.archive&&x.incomplete));
 assert(records.some(x=>x.incomplete&&x.illustrated));
 assert(!records.some(x=>x.archive&&x.illustrated));
});

test('integration bank items provide distinct transfer practice without changing fixed exams',()=>{
 const lr=JSON.parse(read('data/logical.json'));
 const extra=lr.filter(q=>q.id.startsWith('lr-int26-'));
 assert.equal(extra.length,12);
 assert.equal(extra.filter(q=>q.chapter==='ch30').length,6);
 assert(extra.every(q=>q.choices.length===5&&q.explanations.length===5&&q.hint&&q.trap));
 const forms=JSON.parse(read('data/exam-forms.json'));
 const fixed=new Set(forms.flatMap(f=>f.sections.flatMap(s=>s.ids)));
 assert(extra.every(q=>!fixed.has(q.id)));
});


test('reading editorial continuation has new evidence-linked passage and chapter practice',()=>{
 const sets=JSON.parse(read('data/reading.json')).filter(p=>p.id.startsWith('rc26-'));
 assert.equal(sets.length,4);
 assert.equal(sets.filter(p=>p.groups.length===2).length,1);
 for(const set of sets){
  assert.equal(set.questions.length,7);
  assert(set.groups.flatMap(g=>g.paragraphs).join(' ').split(/\s+/).length>=350);
  assert.equal(set.analysis.length,set.groups.flatMap(g=>g.paragraphs).length);
  assert(set.questions.every(q=>q.choices.length===5&&q.explanations.length===5&&q.hint&&q.evidence.includes('¶')));
 }
 const items=JSON.parse(read('data/lesson-practice.json')).filter(q=>q.id.startsWith('lesson-rc26-'));
 assert.equal(items.length,41);
 for(let n=31;n<=44;n++){
  assert(items.filter(q=>q.chapter==='ch'+n).length>=2);
  assert(read('content/chapters/'+n+'.txt').includes('## Guided practice'));
 }
 assert(items.every(q=>q.hint&&q.choices.length===5&&q.explanations.length===5));
 const fixed=new Set(JSON.parse(read('data/exam-forms.json')).flatMap(f=>f.sections.flatMap(s=>s.ids)));
 assert(sets.flatMap(s=>s.questions).every(q=>!fixed.has(q.id)));
});


test('all reading chapters assign authentic practice with official source links',()=>{
 const chapters=JSON.parse(read('content/index.json')).filter(ch=>ch.part===6);
 assert.equal(chapters.length,14);
 assert(chapters.every(ch=>ch.officialPractice&&ch.readingPractice));
 const url='https://www.lsac.org/lsat/taking-lsat/test-format/reading-comprehension/reading-comprehension-sample-questions';
 for(const path of ['scripts/app.mjs','scripts/export.mjs']){
  const source=read(path);
  assert(source.includes('officialPractice')&&source.includes(url)&&source.includes('official explanations'));
 }
 assert(html.includes(url));
});
