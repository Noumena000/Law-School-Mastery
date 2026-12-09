// Embedded academic checks share the existing version-1 study record.
export function initSectionChecks({getState,save,log}) {
  for(const item of document.querySelectorAll('[data-practice^="section-check-"]')){
    const id=item.dataset.practice, chapter=item.closest('.chapter').id;
    const feedback=item.querySelector('.practice-feedback');
    const reveal=item.querySelector('.practice-reveal');
    const match=feedback.textContent.match(/Best answer:\s*([A-E])/);
    if(!match)continue;
    const answer=match[1].charCodeAt(0)-65;
    const radios=[...item.querySelectorAll('input[type="radio"]')];
    const q={id,chapter,answer,choices:radios.map(r=>r.closest('label').textContent.trim())};
    const status=document.createElement('p');status.setAttribute('role','status');
    reveal.before(status);
    const journal=document.createElement('button');journal.type='button';journal.textContent='Review in error journal';journal.hidden=true;
    feedback.after(journal);
    const retry=document.createElement('button');retry.type='button';retry.textContent='Try again';retry.hidden=true;journal.after(retry);
    function restore(){
      const last=getState().attempts.filter(a=>a.id===id).at(-1);
      radios.forEach((r,i)=>r.checked=last?.selected===i);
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
      state.attempts.push({id,area:'lesson',selected,correct,at:Date.now()});
      const saved=save();
      status.textContent=(state.settings.deferFeedback?'Answer recorded.':correct?'Correct.':'Review the reasoning.')+(saved?' Saved on this device.':' Could not save.');
      feedback.hidden=state.settings.deferFeedback;reveal.setAttribute('aria-expanded',String(!feedback.hidden));
      reveal.textContent=feedback.hidden?'Review reasoning':'Hide reasoning';
      journal.hidden=correct||state.settings.deferFeedback;retry.hidden=false;
      journal.onclick=()=>log(q,selected);
    };
    retry.onclick=()=>{radios.forEach(r=>r.checked=false);feedback.hidden=true;journal.hidden=true;reveal.textContent='Check answer';reveal.setAttribute('aria-expanded','false');status.textContent='Choose an answer for a fresh attempt.'};
    radios.forEach(r=>r.addEventListener('change',()=>{feedback.hidden=true;journal.hidden=true;reveal.textContent='Check answer';reveal.setAttribute('aria-expanded','false');status.textContent='Ready to check your answer.'}));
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
}
