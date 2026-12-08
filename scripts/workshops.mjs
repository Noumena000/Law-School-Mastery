import { $, $$, esc, link, list, panel, paragraph, select, field, textarea, disclosure, load, download, formatTime } from './ui.mjs';
import { errorTypes, scheduleCard } from './state.mjs';

const rubric=[
  ['Thesis clarity','State a defensible, qualified answer to the question.'],
  ['Coherence','Show how the reasons jointly support that answer.'],
  ['Reasoning quality','Make the inferential bridge explicit and test its assumptions.'],
  ['Evidence','Explain what the supplied information establishes and what remains uncertain.'],
  ['Competing perspectives','Reconstruct a serious alternative in terms its advocate could accept.'],
  ['Objections','Answer an objection that would matter if true.'],
  ['Organization','Give each paragraph a distinct function.'],
  ['Language and precision','Define contested terms and preserve the force of qualifications.']
];
const printPage=()=>{document.body.classList.add('print-one');window.print();document.body.classList.remove('print-one')};
export async function writing(c, selectedId, jd=false) {
  const [scenarios,format]=await Promise.all(jd?[
    load('data/jd-next/chapters.json').then(chapters=>chapters.map(ch=>({id:'jd-writing-'+ch.id,title:ch.title,context:'Original legal analysis exercise. Apply the method from the related lesson.',perspectives:[ch.objective],task:ch.exercise.prompt,
      model:[{text:ch.exercise.model,note:ch.exercise.note??'The model distinguishes the governing issue, shows why the facts matter, and qualifies the result where applicable.'}]}))),
    load('data/jd-next/format.json')
  ]:[load('data/writing.json'),load('data/exam-formats.json')]);
  if(!c.current())return;
  const spec=jd?{analysisMinutes:15,essayMinutes:format.writingMinutes,source:format.source}:format.writing;
  const criteria=jd?[
    ['Issue','State the legal question with the material facts.'],['Rule and authority','Identify the rule and its source and limits.'],
    ['Application','Link each relevant fact to a rule element.'],['Counterargument','Give the strongest competing interpretation.'],
    ['Conclusion and remedy','Qualify the result and distinguish liability from relief.']
  ]:rubric;
  c.body.innerHTML=(jd?'<p>For a neutral memorandum, predict rather than advocate. For an examination answer, apply each supplied rule to facts and counterfacts. For philosophical analysis, assess the rule’s justification separately. The official writing window is 45 minutes overall, including suggested preparation. Use the 45-minute button once to practise both within one window. <a href="'+esc(spec.source)+'">Official format</a>.</p>':
    '<p>Use the untimed workshop by default. Standard LSAC timing uses '+spec.analysisMinutes+' minutes of analysis and '+spec.essayMinutes+' minutes of writing. On the official task the option to advance opens after '+spec.earliestTransitionMinutes+' minutes. <a href="'+esc(spec.source)+'">LSAC writing requirements</a>.</p>')+
    select('scenario','Original writing scenario',scenarios.map(s=>[s.id,s.title]))+'<div data-workshop></div>';
  const selector=$('[name=scenario]',c.body);
  if(scenarios.some(s=>s.id===selectedId))selector.value=selectedId;
  selector.onchange=()=>{location.hash=(jd?'jd-writing/':'writing/')+selector.value};
  const scenario=scenarios.find(s=>s.id===selector.value);
  const draft=c.state.drafts[scenario.id]||{plan:'',essay:'',at:0,revisions:[]};
  const work=$('[data-workshop]',c.body);
  work.innerHTML=panel('<h2>'+esc(scenario.title)+'</h2>'+paragraph(scenario.context)+list(scenario.perspectives.map(p=>esc(p)))+'<p><strong>Task</strong> '+esc(scenario.task)+'</p>')+
    '<div class="course-actions print-exclude"><button data-analyze>Start '+spec.analysisMinutes+'-minute planning timer</button>'+
    '<button data-write>Start '+spec.essayMinutes+'-minute essay timer</button><button data-stop>Stop timer</button><span data-clock></span></div>'+
    disclosure('Plan and outline',textarea('plan',jd?'Issue, rule, material facts and counterargument':'Thesis, supporting reasons, objection and reply',draft.plan,6))+
    '<div class="print-exclude">'+textarea('essay','Essay draft',draft.essay,17)+'</div><div class="printonly" data-print></div>'+
    '<p data-words></p><p role="status" data-saved></p><div class="course-actions">'+
    '<button data-save>Save revision</button><button data-export>Export essay</button><button data-print-button>Print essay</button></div>'+
    '<div data-revisions></div>'+
    disclosure('Educational self-assessment rubric',paragraph('For each criterion mark a strength, a gap and one revision. These judgments are for study and carry no official score.')+
      list(criteria.map(row=>'<strong>'+esc(row[0])+'</strong> '+esc(row[1]))))+
    (scenario.model?disclosure('Annotated model essay',scenario.model.map((m,i)=>'<h3>Paragraph '+(i+1)+'</h3>'+paragraph(m.text)+'<p class="course-metadata">'+esc(m.note)+'</p>').join('')):'');
  const essay=$('[name=essay]',work),plan=$('[name=plan]',work);
  const status=$('[data-saved]',work);
  function count(){$('[data-words]',work).textContent=(essay.value.trim().match(/\S+/g)||[]).length+' words'}
  function save(){
    draft.essay=essay.value;
    draft.plan=plan.value;
    draft.at=Date.now();
    c.state.drafts[scenario.id]=draft;
    status.textContent=c.save()?'Draft saved on this device.':'Draft could not be saved. Export a copy.';
    count();
  }
  essay.maxLength=plan.maxLength=100000;
  essay.oninput=plan.oninput=save;
  count();
  function revisions(){
    $('[data-revisions]',work).innerHTML=draft.revisions.length?
      disclosure('Revision history',list(draft.revisions.map((r,i)=>esc(new Date(r.at).toLocaleString())+' <button data-revision="'+i+'">Restore this revision</button>'))):'';
    $$('[data-revision]',work).forEach(button=>button.onclick=()=>{
      if(!confirm('Restore this revision? Save the current draft as a revision first if you want to keep it.'))return;
      const r=draft.revisions[Number(button.dataset.revision)];
      essay.value=r.essay;plan.value=r.plan;save();
    });
  }
  $('[data-save]',work).onclick=()=>{
    draft.revisions=[{at:Date.now(),essay:essay.value,plan:plan.value},...draft.revisions].slice(0,10);
    save();revisions();
  };
  $('[data-export]',work).onclick=()=>download(scenario.id+'.txt',scenario.title+'\n\n'+essay.value);
  $('[data-print-button]',work).onclick=()=>{$('[data-print]',work).innerHTML=essay.value.split(/\n\s*\n/).map(paragraph).join('');printPage()};
  let end=null;
  const clock=$('[data-clock]',work);
  const setTimer=minutes=>{end=Date.now()+minutes*60000;clock.textContent=formatTime(end-Date.now())};
  $('[data-analyze]',work).onclick=()=>setTimer(spec.analysisMinutes);
  $('[data-write]',work).onclick=()=>setTimer(spec.essayMinutes);
  $('[data-stop]',work).onclick=()=>{end=null;clock.textContent='Timer stopped'};
  c.tick(()=>{if(end===null)return;clock.textContent=end<=Date.now()?'Time elapsed':formatTime(end-Date.now());if(end<=Date.now())end=null});
  revisions();
}

export async function flashcards(c, jd=false) {
  const cards=await load(jd?'data/jd-next/flashcards.json':'data/flashcards.json');
  if(!c.current())return;
  let current;
  function render() {
    const due=cards.filter(card=>!c.state.cards[card.id]?.suspended&&(c.state.cards[card.id]?.due??0)<=Date.now());
    const suspended=cards.filter(card=>c.state.cards[card.id]?.suspended);
    current=due[0];
    c.body.innerHTML='<p>Reviews use five Leitner boxes. Again repeats after 10 minutes. Good advances one box and Easy advances two. Boxes 1–4 schedule 1, 3, 7 and 21 days, scaled by the interval preference in '+link('settings','Settings')+'.</p>'+
      '<p>'+due.length+' due of '+cards.length+' cards.</p>'+
      (current?panel('<h2>'+esc(current.prompt)+'</h2>'+disclosure('Show explanation',paragraph(current.answer)+paragraph(current.example)+
        '<p>'+link(jd?'jd-lesson/'+current.chapter:current.chapter,'Related chapter')+'</p><div class="course-actions">'+['Again','Good','Easy'].map(label=>'<button data-rate="'+label+'">'+label+'</button>').join('')+'</div>')+
        '<button data-suspend>Suspend this card</button>'):'<p>No cards are due.</p>')+
      (suspended.length?disclosure('Suspended cards',list(suspended.map(card=>esc(card.prompt)+' <button data-resume="'+esc(card.id)+'">Resume card</button>'))):'')+
      '<button data-reset-cards>Reset review schedule</button>';
    $$('[data-rate]',c.body).forEach(button=>button.onclick=()=>{c.state.cards[current.id]=scheduleCard(c.state.cards[current.id],button.dataset.rate,Date.now(),c.state.settings.reviewDays);c.save();render()});
    const suspend=$('[data-suspend]',c.body);
    if(suspend)suspend.onclick=()=>{c.state.cards[current.id]={box:0,due:0,...c.state.cards[current.id],suspended:true};c.save();render()};
    $$('[data-resume]',c.body).forEach(button=>button.onclick=()=>{c.state.cards[button.dataset.resume].suspended=false;c.save();render()});
    $('[data-reset-cards]',c.body).onclick=()=>{if(confirm('Reset flashcard reviews and suspensions for this track?')){for(const card of cards)delete c.state.cards[card.id];c.save();render()}};
  }
  render();
}

export function journal(c) {
  c.body.innerHTML='<p>Use the journal to reconstruct what led to an error and record a better reasoning step.</p><p>'+link('journal','Open original private learning journal')+'</p>'+
    '<div class="course-filters">'+field('query','Search journal')+select('filter','Classification',[['','All classifications'],...errorTypes])+
    '<button data-export>Export journal as JSON</button></div><div data-journal></div>';
  function render(){
    const query=$('[name=query]',c.body).value.toLowerCase();
    const filter=$('[name=filter]',c.body).value;
    const errors=c.state.errors.filter(r=>(!filter||r.type===filter)&&Object.values(r).join(' ').toLowerCase().includes(query));
    $('[data-journal]',c.body).innerHTML=errors.map(r=>disclosure(r.question+' · '+r.type,
      '<form data-error="'+esc(r.id)+'"><p>Selected '+esc(r.selected)+' · Best answer '+esc(r.correct)+' · '+link(r.chapter.startsWith('jd-')?'jd-lesson/'+r.chapter:r.chapter,'Related chapter')+'</p>'+
      select('type','Classification',errorTypes)+textarea('reflection','What led to your answer?',r.reflection)+
      textarea('revision','Revised reasoning',r.revision)+select('confidence','Confidence',['Unrated','Low','Moderate','High'])+
      select('status','Review status',['Open','Reviewed'])+'<div class="course-actions"><button>Save entry</button><button type="button" data-delete>Delete entry</button></div></form>')).join('')||
      '<p>No matching entries. Use “Log this error” after submitting a missed practice item.</p>';
    $$('[data-error]',c.body).forEach(form=>{
      const entry=c.state.errors.find(r=>r.id===form.dataset.error);
      for(const key of ['type','confidence','status'])form.elements[key].value=entry[key];
      form.onsubmit=e=>{e.preventDefault();Object.assign(entry,Object.fromEntries(new FormData(form)));c.save();render()};
      $('[data-delete]',form).onclick=()=>{if(confirm('Delete this journal entry?')){c.state.errors=c.state.errors.filter(r=>r!==entry);c.save();render()}};
    });
    const first=$('details', $('[data-journal]',c.body));if(first&&errors.length===1)first.open=true;
  }
  $('[name=query]',c.body).oninput=render;
  $('[name=filter]',c.body).onchange=render;
  $('[data-export]',c.body).onclick=()=>download('lsat-error-journal.json',JSON.stringify(c.state.errors,null,2),'application/json');
  render();
}
const plans={
  'JD-Next eight-week sequence':['Week 1 · Read opinions and identify posture and material facts.','Week 2 · Brief issues, rules and application.','Week 3 · State holdings and compare precedent.','Week 4 · Study promises, damages and gift conditions.','Week 5 · Compare consideration, past acts and reliance.','Week 6 · Diagnose implied commitments, assent and misunderstanding.','Week 7 · Test offer, acceptance and timing with changed facts.','Week 8 · Compare precontractual reliance and contract remedies, then write a qualified analysis.'],
  'Self-paced mastery':['Study a textbook chapter with its worked examples.','Apply the chapter to untimed LR or RC practice.','Review errors and write one transfer example.'],
  'Four-week review':['Week 1 · Review arguments, conditionals and assumptions.','Week 2 · Alternate LR sets with passage mapping.','Week 3 · Draft and revise a writing scenario.','Week 4 · Try a mixed set or an official PrepTest if ready.'],
  'Eight-week preparation':['Weeks 1–2 · Reconstruct and evaluate arguments.','Weeks 3–4 · Work through RC and comparative reading.','Weeks 5–6 · Develop writing and review recurring errors.','Weeks 7–8 · Integrate unfamiliar practice and optional simulation.'],
  'Twelve-week preparation':['Weeks 1–3 · Foundations and formal logic.','Weeks 4–6 · LR families and causal reasoning.','Weeks 7–9 · Passage evidence and essay workshops.','Weeks 10–12 · Transfer, error review and optional official PrepTests.'],
  'Six-month comprehensive study':['Months 1–2 · Parts I–III and the logic laboratory.','Months 3–4 · Parts IV–VI with repeated untimed practice.','Month 5 · Argumentative Writing and mixed workshops.','Month 6 · Readiness, error patterns and optional full-length practice.']
};
export function planner(c) {
  const p=c.state.plan??{preset:'Self-paced mastery',minutes:'30',days:'Monday, Wednesday, Saturday',subject:'Balanced',weakness:'',end:'',timed:false};
  c.body.innerHTML='<p>You can revise the plan at any time. A test date is optional.</p><form class="course-panel">'+
    select('preset','Plan length',Object.keys(plans))+field('minutes','Minutes per study session',p.minutes,'number')+
    field('days','Available study days',p.days)+select('subject','Preferred emphasis',['Balanced','Logical Reasoning','Reading Comprehension','Argumentative Writing','Formal logic','JD-Next legal reasoning'])+
    field('weakness','Priority area for review',p.weakness)+field('end','Optional target completion date',p.end,'date')+
    '<label><input name="timed" type="checkbox" '+(p.timed?'checked':'')+'> Include timed practice</label><button>Save plan</button><p role="status"></p></form><div data-plan></div>';
  const form=$('form',c.body);
  form.elements.preset.value=p.preset;
  form.elements.subject.value=p.subject;
  form.elements.minutes.min=1;
  form.elements.minutes.max=720;
  function preview(){
    const data=new FormData(form);
    const tasks=plans[data.get('preset')]||plans['Self-paced mastery'];
    $('[data-plan]',c.body).innerHTML='<h2>Study sequence</h2>'+paragraph(data.get('minutes')+' minutes per session · '+data.get('days'))+
      list(tasks.map(esc))+paragraph('Emphasis · '+data.get('subject')+(data.get('weakness')?' · Review '+data.get('weakness'):'')+
      (data.has('timed')?' · Include timed work once comfortable.':' · Use untimed work.'));
  }
  form.oninput=preview;
  form.onsubmit=e=>{
    e.preventDefault();const data=new FormData(form);
    c.state.plan={...Object.fromEntries(data),timed:data.has('timed')};c.save();
    $('[role=status]',form).textContent='Plan saved.';
  };
  preview();
}
