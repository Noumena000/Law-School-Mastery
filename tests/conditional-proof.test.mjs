import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logicParse, logicSame, proofStep } from '../scripts/logic.mjs';
test('conditional proof closes scope and prevents leaked assumptions',()=>{
  const lines=['P → Q','Q → R'].map(s=>({a:logicParse(s),scope:[]}));
  const add=(f,r,refs=[])=>lines.push(proofStep(lines,f,r,refs));
  add('P','AS');add('Q','MP',[1,3]);add('R','MP',[2,4]);
  assert.throws(()=>proofStep(lines,'Q → R','CP',[3,5]),/conditional must/);
  add('P → R','CP',[3,5]);
  assert.deepEqual(lines.at(-1).scope,[]);
  assert.ok(logicSame(lines.at(-1).a,logicParse('P → R')));
  assert.throws(()=>proofStep(lines,'Q','MP',[1,3]),/closed subproof/);
});
test('nested assumptions cannot escape and can be discharged in order',()=>{
  const lines=[];
  const add=(f,r,refs=[])=>lines.push(proofStep(lines,f,r,refs));
  add('P','AS');add('Q','AS');
  assert.throws(()=>proofStep(lines,'P → Q','CP',[1,2]),/current assumption/);
  add('Q → Q','CP',[2,2]);
  assert.deepEqual(lines.at(-1).scope,[1]);
  add('P → (Q → Q)','CP',[1,3]);
  assert.deepEqual(lines.at(-1).scope,[]);
  assert.throws(()=>proofStep(lines,'P ∨ R','ORI',[1]),/closed subproof/);
});
