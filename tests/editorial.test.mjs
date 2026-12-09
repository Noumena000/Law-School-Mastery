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
 assert.equal(questions.length,68);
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
