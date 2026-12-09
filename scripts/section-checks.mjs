import { confidenceOptions } from './state.mjs';

export function sectionEvidence(items, attempts) {
  const first = new Map();
  const latest = new Map();
  for (const attempt of attempts) {
    const key=attempt.area+':'+attempt.id;
    if (!first.has(key) || attempt.at < first.get(key).at) first.set(key, attempt);
    if (matchesArea(items,attempt) &&
        (!latest.has(attempt.id) || attempt.at >= latest.get(attempt.id).at)) latest.set(attempt.id, attempt);
  }

  const concepts = new Map();
  const ratings = new Map(confidenceOptions.map(([rating]) => [rating, {rated:0, correct:0}]));
  for (const attempt of first.values()) {
    if (attempt.confidence) {
      const rating = ratings.get(attempt.confidence);
      rating.rated++;
      if (attempt.correct) rating.correct++;
    }
    if (!matchesArea(items,attempt)) continue;
    const {concept, section} = items.get(attempt.id);
    if (!concept) continue;
    if (!concepts.has(concept)) {
      concepts.set(concept, {section, tried:0, correct:0, dates:new Set(), review:null});
    }
    const result = concepts.get(concept);
    result.tried++;
    if (attempt.correct) {
      result.correct++;
      result.dates.add(Math.floor(attempt.at/86_400_000));
    }
    const last = latest.get(attempt.id);
    if (!last.correct && (result.review === null || last.at > result.review.at)) {
      result.review = {section, at:last.at};
    }
  }
  return {concepts, ratings};
}

const day = 86_400_000;
function matchesArea(items, attempt) {
  const item=items.get(attempt.id);
  return item && (item.area||'lesson')===attempt.area;
}

// Suggestions use recent practice, with unfamiliar examples preferred when available.
export function retrievalSuggestions(items, attempts, now=Date.now()) {
  const latestByItem = new Map();
  const latestByConcept = new Map();
  for (const attempt of attempts) {
    if (!matchesArea(items,attempt)) continue;
    const item = items.get(attempt.id);
    if (!item?.concept) continue;
    if ((latestByItem.get(attempt.id)?.at??-1)<=attempt.at) latestByItem.set(attempt.id,attempt);
    if ((latestByConcept.get(item.concept)?.at??-1)<=attempt.at) latestByConcept.set(item.concept,attempt);
  }
  const plans = new Map();
  for (const [id,item] of items) {
    const last = latestByConcept.get(item.concept);
    if (!last) continue;
    const itemAttempt = latestByItem.get(id);
    const prior = plans.get(item.concept);
    if (prior && (prior.itemAttempt?.at??-1)<=(itemAttempt?.at??-1)) continue;
    const due = last.at + day * (last.correct?7:1);
    plans.set(item.concept,{id,itemAttempt,due,unfamiliar:!itemAttempt});
  }
  return [...plans].map(([concept,plan])=>({concept,id:plan.id,unfamiliar:plan.unfamiliar,due:plan.due}))
    .filter(plan=>plan.due<=now).sort((a,b)=>a.due-b.due);
}

// Embedded academic checks share the existing version-1 study record.
export function initSectionChecks({getState,save,log}) {
  const items = new Map();
  for(const item of document.querySelectorAll('[data-practice^="section-check-"]')){
    const id=item.dataset.practice, chapter=item.closest('.chapter').id;
    const feedback=item.querySelector('.practice-feedback');
    const reveal=item.querySelector('.practice-reveal');
    const match=feedback.textContent.match(/Best answer:\s*([A-E])/);
    if(!match)continue;
    const answer=match[1].charCodeAt(0)-65;
    const radios=[...item.querySelectorAll('input[type="radio"]')];
    items.set(id, {concept:item.dataset.concept, section:item.closest('section[id]')?.id||chapter});
    const confidenceLabel=document.createElement('label');
    confidenceLabel.className='practice-confidence';
    confidenceLabel.textContent='Confidence (optional)';
    const confidence=document.createElement('select');
    confidence.append(new Option('Skip rating',''));
    for (const [value,label] of confidenceOptions) confidence.append(new Option(label,value));
    confidenceLabel.append(confidence);
    reveal.before(confidenceLabel);
    const q={id,chapter,answer,choices:radios.map(r=>r.closest('label').textContent.trim())};
    const status=document.createElement('p');status.setAttribute('role','status');
    reveal.before(status);
    const journal=document.createElement('button');journal.type='button';journal.textContent='Review in error journal';journal.hidden=true;
    feedback.after(journal);
    const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.hidden=true;journal.after(retry);
    function resetConfidence() {
      confidence.value='';
      confidenceLabel.hidden=false;
    }
    function restore(){
      const last=getState().attempts.filter(a=>a.id===id).at(-1);
      radios.forEach((r,i)=>r.checked=last?.selected===i);
      resetConfidence();
      status.textContent=last?'Previous attempt saved. Choose an answer to practise again.':'Choose an answer, then check it.';
      feedback.hidden=true;journal.hidden=true;retry.hidden=!last;reveal.setAttribute('aria-expanded','false');
    }
    restore();
    reveal.textContent='Check answer';
    reveal.onclick=()=>{
      const selected=radios.findIndex(r=>r.checked);
      if(selected<0){status.textContent='Select an answer first.';return;}
      if(!feedback.hidden){feedback.hidden=true;reveal.setAttribute('aria-expanded','false');reveal.textContent='Review reasoning';return;}
      if(reveal.textContent==='Review reasoning'){feedback.hidden=false;reveal.setAttribute('aria-expanded','true');reveal.textContent='Hide reasoning';const last=getState().attempts.filter(a=>a.id===id).at(-1);journal.hidden=last?.correct!==false;return;}
      const state=getState(),correct=selected===answer;
      if(state.attempts.length>=20000){status.textContent='Attempt history is full. Export your progress before starting a new record.';return;}
      const attempt={id,area:'lesson',selected,correct,at:Date.now()};
      if (confidence.value) attempt.confidence=confidence.value;
      state.attempts.push(attempt);
      confidenceLabel.hidden=true;
      const saved=save();
      status.textContent=(state.settings.deferFeedback?'Answer recorded.':correct?'Correct.':'Review the reasoning.')+(saved?' Saved on this device.':' Could not save.');
      feedback.hidden=state.settings.deferFeedback;reveal.setAttribute('aria-expanded',String(!feedback.hidden));
      reveal.textContent=feedback.hidden?'Review reasoning':'Hide reasoning';
      journal.hidden=correct||state.settings.deferFeedback;retry.hidden=false;
      journal.onclick=()=>log(q,selected);
    };
    retry.onclick=()=>{resetConfidence();radios.forEach(r=>r.checked=false);feedback.hidden=true;journal.hidden=true;reveal.textContent='Check answer';reveal.setAttribute('aria-expanded','false');status.textContent='Choose an answer for a fresh attempt.'};
    radios.forEach(r=>r.addEventListener('change',()=>{if(confidenceLabel.hidden)resetConfidence();feedback.hidden=true;journal.hidden=true;reveal.textContent='Check answer';reveal.setAttribute('aria-expanded','false');status.textContent='Ready to check your answer.'}));
  }
  for(const box of document.querySelectorAll('.section-check')){
    if(!box.querySelector('.eyebrow')?.textContent.includes('CONSTRUCTED RESPONSE'))continue;
    const chapter=box.closest('.chapter').id,id='section-response-'+chapter;
    const detail=box.querySelector('details');if(!detail)continue;
    const label=document.createElement('label');label.textContent='Your response (saved on this device)';
    const input=document.createElement('textarea');input.rows=4;input.maxLength=20000;
    input.value=getState().notes[id]||'';label.append(input);
    const status=document.createElement('p');status.setAttribute('role','status');
    const review=document.createElement('label');review.textContent='Self-assessment after comparing your reasoning: ';
    const select=document.createElement('select');
    for(const [v,t] of [['','Not reviewed'],['developing','Needs further practice'],['partial','Partly justified'],['satisfactory','Satisfactory: correct and justified']]){const opt=document.createElement('option');opt.value=v;opt.textContent=t;select.append(opt)}
    select.value=getState().notes[id+'-review']||'';review.append(select);
    detail.before(label,status);detail.after(review);
    const persist=()=>{const notes=getState().notes;notes[id]=input.value;notes[id+'-review']=select.value;status.textContent=save()?'Saved on this device.':'Could not save your response.'};
    input.addEventListener('input',()=>{select.value='';persist()});select.addEventListener('change',persist);
  }
  return items;
}
