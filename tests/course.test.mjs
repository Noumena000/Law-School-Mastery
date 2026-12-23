import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { logicParse,logicEval,logicRule,logicRows,compareFormulas,countermodel } from '../scripts/logic.mjs';
import { advanceExam,beginExam,examMetrics,freshState,key,parseBackup,readLegacy,readState,scheduleCard,families,validateState,migrateLegacy,preferencesPrefix,migrationKey } from '../scripts/state.mjs';

import { sectionEvidence } from '../scripts/section-checks.mjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data = file => JSON.parse(read('data/'+file+'.json'));
const legacy = read('index.html');
const levels = ['Introductory','Intermediate','Advanced','Unclassified'];
const index = JSON.parse(read('content/index.json'));
const chapterIds = [...legacy.matchAll(/<article class="chapter" id="(ch[0-9]+)"/g)].map(m=>m[1]).concat(index.map(x=>x.id));
const lr = [...data('legacy-lr'),...data('logical')];
const rc = [...data('legacy-rc'),...data('reading')];
const assessments = data('assessments');
const examples = data('lesson-practice');
const forms = data('exam-forms');

test('chapter identifiers, references, prerequisites and assessments resolve',()=>{
  assert.equal(chapterIds.length,60);
  assert.equal(new Set(chapterIds).size,60);
  assert.equal(assessments.length,chapterIds.length);
  for(const id of chapterIds)assert.equal(assessments.filter(a=>a.chapter===id).length,1);
  const app=read('scripts/app.mjs');
  for(const chapter of index){
    const [header,...sections]=read('content/chapters/'+chapter.id.slice(2)+'.txt').trim().split('\n## ');
    const [n,title,prerequisites,references] = header.split(' | ');
    assert.equal(chapter.id,'ch'+n);
    assert.equal(chapter.title,title);
    for(const pre of prerequisites.split(','))assert(chapterIds.includes('ch'+pre));
    for(const ref of references.split(','))assert(app.includes('  '+ref+':['));
    for(const expected of ['Objectives and prerequisites','Worked','Guided practice','Independent mastery check','Summary and terms']){
      assert(sections.some(s=>s.startsWith(expected)),chapter.id+' missing '+expected);
    }
    assert.equal(assessments.filter(q=>q.chapter===chapter.id).length,1);
    if (chapter.readingPractice) {
      assert(rc.some(set=>set.id===chapter.readingPractice&&set.questions.some(q=>q.chapter===chapter.id)));
    }
    if (chapter.writingPractice) {
      const scenarios=data('writing');
      for(const link of chapter.writingPractice)assert(scenarios.some(s=>s.id===link.id&&s.model.length===4));
    }
  }
});

test('every reading, writing and advanced workshop has a tagged application',()=>{
  const inherited=examples.filter(q=>q.id.startsWith('lesson-transfer-'));
  assert.equal(inherited.length,30);
  for(const chapter of index) {
    assert.equal(inherited.filter(q=>q.chapter===chapter.id).length,1,chapter.id);
    const items=examples.filter(q=>q.chapter===chapter.id);
    assert(items.some(q=>q.id==='lesson-transfer-'+chapter.id.slice(2)),chapter.id);
    assert(items.length>=(chapter.part===6?3:1),chapter.id);
    for(const item of items) {
      assert.match(item.concept,/^[a-z]+(?:-[a-z]+)*$/);
      assert(['Applied',...levels].includes(item.difficulty),item.id);
    }
  }
});

test('all questions have valid keys, rationales, types and unique stable identifiers',()=>{
  const all=[...lr,...rc.flatMap(p=>p.questions),...assessments,...examples];
  assert.equal(all.length,new Set(all.map(q=>q.id)).size);
  for(const q of all){
    if (q.id.startsWith('assessment-')) assert(q.concept&&q.difficulty&&q.family,q.id);
    assert(q.stem.trim().length>0,q.id);
    assert(chapterIds.includes(q.chapter),q.id);
    assert(q.choices.length===5||examples.includes(q)&&[3,4].includes(q.choices.length)||q.id.startsWith('assessment-')&&q.choices.length===3,q.id);
    assert.equal(new Set(q.choices).size,q.choices.length,q.id);
    assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length,q.id);
    assert.equal(q.explanations.length,q.choices.length,q.id);
    assert(q.explanations.every(x=>x.trim().length>0),q.id);
  }
  assert(lr.every(q=>families.includes(q.family)&&levels.includes(q.difficulty)&&q.stimulus.trim().length>0));
  assert(families.every(f=>lr.some(q=>q.family===f)));
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  assert.equal(new Set(lr.map(q=>normalize(q.stimulus+q.stem))).size,lr.length);
  for(const p of rc){
    assert.equal(p.analysis.length,p.groups.flatMap(g=>g.paragraphs).length);
    assert(p.thesis.length>20&&p.viewpoints.length>20);
    assert(p.questions.every(q=>q.evidence?.includes('¶')));
  }
  assert.equal(new Set(rc.map(p=>p.id)).size,rc.length);
});

test('writing scenarios and flashcards connect to the curriculum',()=>{
  const scenarios=data('writing');
  assert.equal(new Set(scenarios.map(s=>s.id)).size,scenarios.length);
  assert(scenarios.every(s=>s.task.length>20&&s.context.length>60&&s.perspectives.length>=3));
  const cards=data('flashcards');
  assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
  assert(cards.every(c=>chapterIds.includes(c.chapter)&&c.example.trim().length>0&&c.answer.length>20));
});

test('format specifications and fixed forms have coherent and non-reused items',()=>{
  const [current,future]=data('exam-formats').formats;
  assert.deepEqual(current.sections.map(s=>s.minutes),[35,35,35,35]);
  assert.deepEqual(future.sections.map(s=>[s.type,s.minutes,s.count,s.scored,s.breakAfter]),[['RC',52,40,27,10],['LR',45,32,25,10],['LR',45,32,25,0]]);
  const allIds=new Set();
  for(const form of forms){
    const format=[current,future].find(f=>f.id===form.format);
    assert(format);
    assert.equal(form.sections.length,format.sections.length);
    const sectionTypes=form.sections.map((section,i)=>section.type||format.sections[i].type);
    if(form.format==='current'){
      assert.deepEqual(sectionTypes.filter((_,i)=>form.sections[i].scored.length).sort(),['LR','LR','RC']);
      assert.equal(form.sections.filter(section=>!section.scored.length).length,1);
    }else{
      assert.deepEqual(sectionTypes,format.sections.map(s=>s.type));
    }
    form.sections.forEach((section,i)=>{
      const type=sectionTypes[i];
      const preset=form.format==='current'?format.sections.find(x=>x.type===type):format.sections[i];
      assert(preset);
      const items=type==='LR'?lr:rc.flatMap(p=>p.questions);
      assert(section.ids.every(id=>items.some(q=>q.id===id)));
      assert.equal(new Set(section.scored).size,section.scored.length);
      assert(section.scored.every(id=>section.ids.includes(id)));
      if(!form.short){
        assert.equal(section.ids.length,preset.count);
        if(form.format==='current')assert(section.scored.length===0||section.scored.length===preset.count);
        else assert.equal(section.scored.length,preset.scored);
      }
      for(const id of section.ids){
        assert(!allIds.has(id));
        allIds.add(id);
      }
      if(type==='RC'){
        const selected=rc.filter(p=>p.questions.some(q=>section.ids.includes(q.id)));
        const counted=selected.filter(p=>p.questions.some(q=>section.scored.includes(q.id)));
        for(const passage of selected){
          const ids=passage.questions.map(q=>q.id);
          assert(ids.every(id=>section.ids.includes(id)));
          assert(ids.every(id=>section.scored.includes(id))||ids.every(id=>!section.scored.includes(id)));
          const start=section.ids.indexOf(ids[0]);
          assert.deepEqual(section.ids.slice(start,start+ids.length),ids);
        }
        if(!form.short){
          assert.equal(selected.length,preset.passages);
          assert.equal(counted.length,form.format==='current'?(section.scored.length?4:0):preset.scoredPassages);
          assert(selected.some(p=>p.groups.length===2));
        }
      }
    });
    if(!form.short)assert.equal(form.sections.reduce((sum,s)=>sum+s.scored.length,0),77);
  }
});

test('operator precedence, semantic equivalence and countermodels',()=>{
  assert.deepEqual(logicParse('P -> Q -> R'),['→',['atom','P'],['→',['atom','Q'],['atom','R']]]);
  assert.deepEqual(logicRows(['P','Q']).map(v=>logicEval(logicParse('P → Q'),v)),[true,false,true,true]);
  assert(compareFormulas('P → Q','¬Q → ¬P').equivalent);
  assert(compareFormulas('¬(P ∨ Q)','¬P ∧ ¬Q').equivalent);
  assert.deepEqual(compareFormulas('P → Q','Q → P').witness,{P:true,Q:false});
  assert.deepEqual(countermodel(['P → Q','Q'],'P'),{P:false,Q:true});
  assert.equal(countermodel(['P → Q','P'],'Q'),undefined);
  assert.equal(countermodel(['P','¬P'],'Q'),undefined);
  for(const bad of ['P ↔ Q ↔ R','((P)','p','∀x P(x)','P Q',''])assert.throws(()=>logicParse(bad));
});
test('the direct inference rules accept valid instances and reject reversed implications',()=>{
  const checks=[
    ['MP','Q',['P → Q','P']],['MT','¬P',['P → Q','¬Q']],['HS','P → R',['P → Q','Q → R']],
    ['ANDI','P ∧ Q',['P','Q']],['ANDE','Q',['P ∧ Q']],['ORI','Q ∨ P',['P']],['DS','Q',['P ∨ Q','¬P']],['DN','P',['¬¬P']]
  ];
  for(const [rule,out,refs] of checks)assert(logicRule(rule,logicParse(out),refs.map(logicParse)),rule);
  assert(!logicRule('MP',logicParse('P'),['P → Q','Q'].map(logicParse)));
  assert(!logicRule('MT',logicParse('¬Q'),['P → Q','¬P'].map(logicParse)));
});

test('legacy data is preserved, backups are version-checked, and schedules are deterministic',()=>{
  const store=new Map([['lsatlogic:journal','"private note"'],['lsatlogic:marks','[2,4]'],['unrelated','true']]);
  const storage={getItem:k=>store.get(k)??null};
  assert.deepEqual(readState(storage),freshState());
  const old=readLegacy(storage,'lsatlogic:');
  assert.deepEqual(old,{marks:[2,4],journal:'private note'});
  assert.deepEqual(parseBackup(JSON.stringify({format:'lsat-mastery-backup',legacy:old,state:freshState()})).legacy,old);
  assert.throws(()=>parseBackup('{"format":"lsat-mastery-backup","legacy":{"theme":"injected"},"state":{}}'));
  store.set(key,JSON.stringify({...freshState(),version:2}));
  assert.throws(()=>readState(storage));
  assert.equal(scheduleCard(null,'Again',0).due,600000);
  assert.equal(scheduleCard(null,'Good',0).due,86400000);
  assert.equal(scheduleCard({box:3},'Easy',0,2).due,42*86400000);
});

test('timing, intermissions, session resumption and counted results',()=>{
  const s=beginExam('Test',[
    {type:'LR',minutes:1,breakAfter:10,ids:['one','two'],scored:['one']},
    {type:'RC',minutes:0,breakAfter:0,ids:['three'],scored:['three']}
  ],1000);
  assert.equal(s.deadline,61000);
  s.answers.one=0;s.answers.two=4;s.flags.push('one');
  const backup=validateState(JSON.parse(JSON.stringify({...freshState(),session:s}))).session;
  assert.deepEqual(backup,s);
  advanceExam(backup,62000);
  assert.equal(backup.phase,'break');
  assert.equal(backup.elapsed[0],60000);
  advanceExam(backup,67000);
  assert.equal(backup.index,1);
  assert.equal(backup.deadline,null);
  advanceExam(backup,71000);
  assert.equal(backup.phase,'done');
  const summary=examMetrics(backup,new Map([['one',{answer:0}],['three',{answer:2}]]));
  assert.deepEqual([summary.correct,summary.total,summary.unanswered],[1,2,1]);
});


test('same-origin migration copies both schemas once without changing legacy keys',()=>{
  const progress={...freshState(),notes:{'shared-gate':'A note'},marks:['ch32']};
  const source=new Map([['lsatmastery:v1',JSON.stringify(progress)],['lsatlogic:journal','"Original"'],['lsatlogic:marks','[7]']]);
  const store=new Map(source);
  const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  assert.equal(migrateLegacy(storage),'copied');
  assert.deepEqual(readState(storage),progress);
  assert.deepEqual(readLegacy(storage),{marks:[7],journal:'Original'});
  for(const [k,v] of source)assert.equal(store.get(k),v);
  store.set(preferencesPrefix+'journal','"New platform note"');
  store.delete(key);
  assert.equal(migrateLegacy(storage),'copied');
  assert.equal(store.has(key),false);
  assert.equal(readLegacy(storage).journal,'New platform note');
  assert.equal(store.get(migrationKey),'copied');
  const broken=new Map([['lsatmastery:v1','garbled'],['lsatlogic:theme','"dark"']]);
  const brokenStorage={getItem:k=>broken.get(k)??null,setItem:(k,v)=>broken.set(k,v),removeItem:k=>broken.delete(k)};
  assert.equal(migrateLegacy(brokenStorage),'partial');
  assert.equal(broken.get('lsatmastery:v1'),'garbled');
  assert.deepEqual(readLegacy(brokenStorage),{theme:'dark'});
});

test('first encounters, later practice, confidence and older backups remain distinct',()=>{
  const items=new Map([
    ['a',{concept:'conditional-probability',section:'ch17-s3'}],
    ['b',{concept:'conditional-probability',section:'ch17-s5'}],
    ['c',{concept:'conditional-probability',section:'ch17-s9'}],
  ]);
  const attempt=(id,correct,at,confidence)=>({id,area:'lesson',selected:0,correct,at,...(confidence?{confidence}:{})});
  const attempts=[
    attempt('a',false,10,'confident'),
    attempt('a',true,86_400_000,'confident'),
    attempt('a',false,86_400_002),
    attempt('b',true,10,'unsure'),
    attempt('c',true,86_400_005),
    {...attempt('b',false,86_400_006,'somewhat'),area:'LR'},
    {...attempt('b',true,86_400_007,'somewhat'),area:'LR'},
  ];
  const {concepts,ratings}=sectionEvidence(items,attempts);
  assert.deepEqual(concepts.get('conditional-probability'),{
    section:'ch17-s3',tried:3,correct:2,dates:new Set([0,1]),review:{section:'ch17-s3',at:86_400_002},
  });
  assert.deepEqual(ratings.get('confident'),{rated:1,correct:0});
  assert.deepEqual(ratings.get('unsure'),{rated:1,correct:1});
  assert.deepEqual(ratings.get('somewhat'),{rated:1,correct:0});

  const previous=freshState();
  delete previous.settings.hideTimers;
  previous.attempts=[attempt('a',true,1)];
  assert.equal(validateState(previous).settings.hideTimers,false);
  const current={...freshState(),attempts};
  assert.deepEqual(parseBackup(JSON.stringify({format:'law-school-mastery-backup',state:current,legacy:{}})).state.attempts,attempts);
  assert.throws(()=>validateState({...current,attempts:[attempt('a',true,1,'guaranteed')]}));
});

test('spaced review waits, prioritizes unfamiliar examples and preserves retry history',async()=>{
  const {retrievalSuggestions}=await import('../scripts/section-checks.mjs');
  const items=new Map([['a',{concept:'order'}],['b',{concept:'order'}],['c',{concept:'scope'}]]);
  const attempts=[{id:'a',area:'lesson',at:1,correct:false},{id:'c',area:'lesson',at:1,correct:true}];
  assert.deepEqual(retrievalSuggestions(items,attempts,86_400_000),[]);
  assert.deepEqual(retrievalSuggestions(items,attempts,86_400_001),
    [{concept:'order',id:'b',unfamiliar:true,due:86_400_001}]);
  assert.deepEqual(retrievalSuggestions(items,attempts,7*86_400_000+1).map(x=>x.id),['b','c']);
  assert.deepEqual(retrievalSuggestions(items,[...attempts,{id:'a',area:'lesson',at:86_400_002,correct:true}],86_400_002),[]);
  assert.equal(attempts.length,2);
});

test('retrieval keeps exam-family history separate from same-named lesson records',async()=>{
  const {retrievalSuggestions,sectionEvidence}=await import('../scripts/section-checks.mjs');
  const items=new Map([
    ['example-1',{concept:'task-fit',area:'RC',section:'reading/example/one'}],
    ['example-2',{concept:'task-fit',area:'RC',section:'reading/example/two'}],
  ]);
  const attempts=[{id:'example-1',area:'RC',at:5,correct:false},{id:'example-2',area:'lesson',at:7,correct:true}];
  const {concepts}=sectionEvidence(items,attempts);
  assert.equal(concepts.get('task-fit').tried,1);
  assert.equal(retrievalSuggestions(items,attempts,86_400_005)[0].id,'example-2');
});

test('the install manifest stays course-scoped and names both valid PNG sizes',()=>{
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url,'./');
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.display,'standalone');
  for(const icon of manifest.icons) {
    const png=readFileSync(new URL('../'+icon.src,import.meta.url));
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(icon.sizes,png.readUInt32BE(16)+'x'+png.readUInt32BE(20));
  }
});

test('site metadata, trademark notice and chapter status are published',()=>{
  const description=legacy.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.match(description,/LSAT prep course/);
  assert(legacy.includes('<meta property="og:description" content="'+description+'">'));
  assert.match(legacy,/<footer id="site-notice"><p>LSAT® is a registered trademark of the Law School Admission Council/);
  for(const chapter of index)assert.equal(chapter.status,Number(chapter.id.slice(2))>=45?'in-development':undefined,chapter.id);
});
