import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evaluatePredicate,inspectPredicateCase} from '../scripts/predicate.mjs';

test('quantifier order distinguishes independent witnesses from a common witness',()=>{
  assert.deepEqual(inspectPredicateCase('order',['R:a:a','R:b:b']),
    {premises:[true],conclusion:false,countermodel:true});
  assert.deepEqual(inspectPredicateCase('order',['R:a:a','R:b:b','R:b:a']),
    {premises:[true],conclusion:true,countermodel:false});
  assert.equal(inspectPredicateCase('order',['R:a:a']).countermodel,false);
});

test('finite countermodels distinguish inclusion, existence and shared witnesses',()=>{
  assert.equal(inspectPredicateCase('existence',[]).countermodel,true);
  assert.deepEqual(inspectPredicateCase('existence',['P:a']),
    {premises:[false],conclusion:true,countermodel:false});
  assert.equal(inspectPredicateCase('existence',['P:a','Q:a']).conclusion,true);
  assert.equal(inspectPredicateCase('witness',['P:a','Q:b']).countermodel,true);
  assert.equal(inspectPredicateCase('witness',['P:b','Q:b']).countermodel,false);
  for (const membership of [[],['P:a'],['P:b'],['P:a','P:b']]) {
    const {premises,conclusion,countermodel}=inspectPredicateCase('denial',membership);
    assert.equal(premises[0],conclusion);
    assert.equal(countermodel,false);
  }
  assert.throws(()=>evaluatePredicate({predicate:'P',variables:['x']},{members:new Set()}),/Unassigned/);
});

test('all sixteen relation matrices obey row and column semantics',()=>{
  const positions=['R:a:a','R:a:b','R:b:a','R:b:b'];
  for (let mask=0;mask<16;mask++) {
    const [aa,ab,ba,bb]=positions.map((_,i)=>Boolean(mask & (1<<i)));
    const result=inspectPredicateCase('order',positions.filter((_,i)=>mask & (1<<i)));
    assert.equal(result.premises[0],(aa||ab)&&(ba||bb));
    assert.equal(result.conclusion,(aa&&ba)||(ab&&bb));
  }
});

test('quantified derivations practice scope, introduction, elimination and fresh witnesses',()=>{
  const items=JSON.parse(readFileSync(new URL('../data/predicate-derivations.json',import.meta.url)));
  assert.equal(items.length,6);
  assert.equal(new Set(items.map(q=>q.id)).size,6);
  assert.deepEqual(items.map(q=>q.answer),[1,2,0,1,2,0]);
  for(const q of items) {
    assert.equal(q.choices.length,3);
    assert.equal(q.explanations.length,3);
    assert(q.explanations.every(text=>text.length>30));
  }
});
