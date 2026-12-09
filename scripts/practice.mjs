import { $, $$, esc, link, list, panel, paragraph, select, field, textarea, disclosure, letter, load, toggle, formatTime } from './ui.mjs';
import { families, beginExam, advanceExam, examMetrics, confidenceOptions } from './state.mjs';

export const logicalItems = async () => Promise.all([load('data/logical.json'),load('data/legacy-lr.json')]).then(values=>values.flat());
export const readingSets = async () => Promise.all([load('data/reading.json'),load('data/legacy-rc.json')]).then(values=>values.flat());
export function choices(q,selected,disabled=false) {
  return '<fieldset '+(disabled?'disabled':'')+'><legend>'+esc(q.stem)+'</legend>'+q.choices.map((c,i)=>
    '<label><input type="radio" name="choice" value="'+i+'" '+(selected===i?'checked':'')+' required> <span>'+letter(i)+'. '+esc(c)+'</span></label>').join('')+'</fieldset>';
}
function explanation(q, selected) {
  const chapter=q.chapter.startsWith('jd-')?'jd-lesson/'+q.chapter:
    q.chapter.startsWith('lf-')?'law-foundations/'+q.chapter:q.chapter;
  const evidence=q.evidence?'<p><strong>Textual evidence</strong> '+esc(q.evidence)+'</p>':'';
  return '<p><strong>'+ (selected===undefined?'Unanswered. ':selected===q.answer?'Correct. ':'Incorrect. ')+'Best answer '+letter(q.answer)+'</strong></p>'+
    '<ol type="A">'+q.explanations.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ol>'+evidence+
    (q.trap?'<p><strong>Common trap</strong> '+esc(q.trap)+'</p>':'')+
    (q.formal?'<pre>'+esc(q.formal)+'</pre>':'')+
    '<p>'+link(chapter,'Review related chapter')+'</p>';
}
export function entry(c,q,area,onAnswered) {
  const form=document.createElement('form');
  let attempt;
  const previous=c.state.attempts.filter(record=>record.id===q.id&&record.area===area).at(-1);
  form.innerHTML='<p class="course-metadata">'+esc(q.family)+' · '+esc(q.difficulty)+'</p>'+
    (q.stimulus?paragraph(q.stimulus):'')+choices(q,previous?.selected)+
    (q.hint?disclosure('Hint',paragraph(q.hint)):'')+
    '<div class="practice-confidence">'+select('confidence','Confidence (optional)',[['','Skip rating'],...confidenceOptions])+'</div>'+
    '<div class="course-actions"><button type="submit">Check answer</button><button type="button" data-flag aria-pressed="'+c.state.flags.includes(q.id)+'">Flag question</button></div>'+
    '<div role="status" data-feedback></div>';
  $('[data-flag]',form).onclick=e=>{
    c.state.flags=toggle(c.state.flags,q.id); c.save();
    e.currentTarget.setAttribute('aria-pressed',c.state.flags.includes(q.id));
  };
  const rating=$('.practice-confidence',form);
  const feedback=$('[data-feedback]',form);
  form.onchange=e=>{
    if (e.target.name==='choice' && rating.hidden) {
      form.elements.confidence.value='';
      rating.hidden=false;
      feedback.replaceChildren();
    }
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if (c.state.attempts.length>=20000) {
      feedback.textContent='Attempt history is full. Export your progress before starting a new record.';
      return;
    }
    const fields=new FormData(form);
    attempt=Number(fields.get('choice'));
    const record={id:q.id,area,selected:attempt,correct:attempt===q.answer,at:Date.now()};
    const confidence=fields.get('confidence');
    if (!rating.hidden && confidence) record.confidence=confidence;
    c.state.attempts.push(record);
    rating.hidden=true;
    c.save();
    const journal=attempt===q.answer?'':'<button type="button" data-log>Log this error</button>';
    feedback.innerHTML=c.state.settings.deferFeedback?disclosure('Review saved answer',explanation(q,attempt)+journal):explanation(q,attempt)+journal;
    const log=$('[data-log]',feedback);
    if(log) log.onclick=()=>c.log(q,attempt);
    onAnswered?.();
  };
  return form;
}

export async function logical(c,selectedId) {
  const items=await logicalItems();
  if(!c.current())return;
  c.body.innerHTML='<p>Original, unofficial LSAT-style practice. Difficulty labels are internal estimates. Inherited textbook questions are marked unclassified.</p>'+
    '<form class="course-filters">'+field('query','Search text or question ID')+select('family','Question family',[['','All families'],...families])+
    select('difficulty','Difficulty',[['','All levels'],'Introductory','Intermediate','Advanced','Unclassified'])+
    '<label><input type="checkbox" name="flagged"> Flagged only</label></form><p role="status"></p><div data-bank></div>';
  const filters=$('form',c.body);
  if(items.some(q=>q.id===selectedId)) filters.elements.query.value=selectedId;
  function render() {
    const f=new FormData(filters);
    const needle=f.get('query').trim().toLowerCase();
    const results=items.filter(q=>(!f.get('family')||q.family===f.get('family'))&&(!f.get('difficulty')||q.difficulty===f.get('difficulty'))&&
      (!f.has('flagged')||c.state.flags.includes(q.id))&&[q.id,q.stimulus,q.stem,...(q.skills||[])].join(' ').toLowerCase().includes(needle));
    $('[role=status]',c.body).textContent=results.length+' matching questions';
    const out=$('[data-bank]',c.body);
    out.replaceChildren();
    if(!results.length)return;
    const picker=document.createElement('div');
    picker.innerHTML=select('item','Choose a question',results.map(q=>[q.id,q.id+' · '+q.stem]));
    const question=document.createElement('section');
    question.className='course-panel';
    const input=$('select',picker);
    function show() { question.replaceChildren(entry(c,results.find(q=>q.id===input.value),'LR')); }
    input.onchange=show;
    show();
    out.append(picker,question);
  }
  filters.oninput=render;
  render();
}

function passageText(p, highlights=[], showAnalysis=false) {
  let index=0;
  return p.groups.map(g=>'<h3>'+esc(g.title)+'</h3>'+g.paragraphs.map(text=>{
    index++;
    const body=esc(text);
    return '<p><strong>¶'+index+'</strong> '+(highlights.includes(index)?'<mark>'+body+'</mark>':body)+'</p>';
  }).join('')).join('')+(showAnalysis&&p.analysis?
    disclosure('Thesis, viewpoints and paragraph analysis',paragraph(p.thesis)+(p.viewpoints?paragraph(p.viewpoints):'')+
      '<ol>'+p.analysis.map(note=>'<li>'+esc(note)+'</li>').join('')+'</ol>'):'');
}
export async function reading(c, selectedId) {
  const [passageId,questionId]=(selectedId||'').split('/');
  const passages=await readingSets();
  if(!c.current())return;
  c.body.innerHTML='<p>Original, unofficial practice. Paragraph numbers run across both passages in a comparative set.</p>'+
    select('passage','Passage or comparative set',passages.map(p=>[p.id,p.title]))+'<div class="reading-grid" data-reading></div>';
  const selector=$('[name=passage]',c.body);
  if(passages.some(p=>p.id===passageId))selector.value=passageId;
  selector.onchange=()=>{location.hash='reading/'+selector.value};
  const p=passages.find(p=>p.id===selector.value);
  const grid=$('[data-reading]',c.body);
  grid.innerHTML='<section class="course-panel"><h2>Reading</h2><div class="course-actions"><button data-mark>Bookmark passage</button>'+
    '<button data-timer>Start reading timer</button><span data-time></span></div><div class="reading-passage"></div>'+
    '<div class="course-actions">'+select('paragraph','Highlight paragraph',Array.from({length:p.groups.reduce((n,g)=>n+g.paragraphs.length,0)},(_,i)=>String(i+1)))+
    '<button data-highlight>Toggle highlight</button></div>'+textarea('notes','Personal notes',c.state.notes[p.id])+'</section>'+
    '<section class="course-panel"><h2>Questions</h2>'+select('question','Choose a question',p.questions.map((q,i)=>[q.id,(i+1)+'. '+q.family]))+'<div data-question></div></section>';
  const display=$('.reading-passage',grid);
  const refresh=()=>{const open=$('details',display)?.open;display.innerHTML=passageText(p,c.state.highlights[p.id],true);if(open&&$('details',display))$('details',display).open=true};
  refresh();
  const bookmark=$('[data-mark]',grid);
  const refreshBookmark=()=>{const marked=c.state.marks.includes(p.id);bookmark.setAttribute('aria-pressed',marked);bookmark.textContent=marked?'Remove passage bookmark':'Bookmark passage'};
  refreshBookmark();
  bookmark.onclick=()=>{c.state.marks=toggle(c.state.marks,p.id);c.save();refreshBookmark()};
  $('[data-highlight]',grid).onclick=()=>{c.state.highlights[p.id]=toggle(c.state.highlights[p.id]||[],Number($('[name=paragraph]',grid).value));c.save();refresh()};
  $('[name=notes]',grid).oninput=e=>{c.state.notes[p.id]=e.target.value;c.save()};
  const timer=$('[data-timer]',grid);
  let start=null,elapsed=0;
  c.tick(()=>{if(start!==null)$('[data-time]',grid).textContent=formatTime(elapsed+Date.now()-start)});
  timer.onclick=()=>{
    if(start!==null){elapsed+=Date.now()-start;start=null;timer.textContent='Resume reading timer';}
    else{start=Date.now();timer.textContent='Pause reading timer'}
  };
  const question=$('[name=question]',grid);
  if(p.questions.some(item=>item.id===questionId))question.value=questionId;
  const show=()=>$('[data-question]',grid).replaceChildren(entry(c,p.questions.find(q=>q.id===question.value),'RC'));
  question.onchange=show;
  show();
}

export async function exams(c, jd=false) {
  const [lr,rc,presets,forms]=jd?
    await Promise.all([load('data/jd-next/questions.json').then(items=>items.filter(q=>q.kind!=='mastery')),[],load('data/jd-next/format.json'),[]]):
    await Promise.all([logicalItems(),readingSets(),load('data/exam-formats.json'),load('data/exam-forms.json')]);
  const sessionKey=jd?'jdSession':'session';
  if(!c.current())return;
  const questionMap=new Map(lr.map(q=>[q.id,q]));
  const passageMap=new Map();
  for(const passage of rc)for(const q of passage.questions){questionMap.set(q.id,q);passageMap.set(q.id,passage)}
  function launch(title,sections) {
    if(['active','break'].includes(c.state[sessionKey]?.phase)&&!confirm('Replace the active practice examination?'))return;
    c.state[sessionKey]=beginExam(title,sections,Date.now());
    c.save();
    render();
  }
  function choosePage() {
    if(jd){
      c.body.innerHTML='<p>Unofficial practice. Work untimed by default or choose a pace and an extended-time multiplier. Answer explanations open after the drill is submitted.</p>'+
        paragraph(presets.timingNote)+'<p><a href="'+esc(presets.source)+'">Official timing table</a> · '+link('jd-writing','Open legal writing workshop')+'</p>'+
        '<form class="course-filters">'+field('count','Number of questions','10','number')+
        field('minutes','Minutes (0 for untimed)','0','number')+
        select('multiplier','Practice time multiplier',[['1','1×'],['1.5','1.5×'],['2','2×']])+
        '<button>Start JD-Next practice drill</button></form><p role="status"></p>';
      $('form',c.body).onsubmit=e=>{
        e.preventDefault();
        const fields=new FormData(e.currentTarget);
        const count=Number(fields.get('count'));
        const minutes=Number(fields.get('minutes'))*Number(fields.get('multiplier'));
        if(!Number.isInteger(count)||count<1||count>lr.length||!Number.isFinite(minutes)||minutes<0||minutes>240){
          $('[role=status]',c.body).textContent='Enter 1–'+lr.length+' questions and a practice duration of at most 240 minutes after the multiplier.';
          return;
        }
        const ids=lr.slice(-count).map(q=>q.id);
        launch('JD-Next practice drill',[{type:'JD',minutes,breakAfter:0,ids,scored:ids}]);
      };
      return;
    }
    c.body.innerHTML='<p>Unofficial practice. Use untimed exploration or set a timer. Any timing multiplier is a practice preference. For authentic scaled results use <a href="https://lawhub.lsac.org/">LawHub</a>.</p>'+
      '<h2>Practice sections</h2><form data-config class="course-filters">'+select('type','Practice type',[['LR','Logical Reasoning'],['RC','Reading Comprehension'],['mixed','Mixed practice']])+
      field('count','Maximum questions','10','number')+field('time','Minutes (0 for untimed)','0','number')+
      '<label><input name="random" type="checkbox"> Shuffle questions or passage groups</label><button>Start custom practice</button></form><p role="status"></p>'+
      '<h2>Verified LSAT formats</h2><p class="course-metadata">Verified '+esc(presets.verified)+'</p>'+
      '<label>Fixed-form timing <select name="multiplier"><option value="0">Untimed</option><option value="1">Standard practice</option><option value="1.5">1.5× practice</option><option value="2">2× practice</option></select></label>'+
      presets.formats.map(p=>panel('<h3>'+esc(p.title)+'</h3>'+paragraph(p.notes)+
        (p.id==='current'?'<p>Four 35-minute sections with a 10-minute break after section two. Two Logical Reasoning sections and one Reading Comprehension section count toward the practice result. The remaining section is identified in answer review.</p>':
          list(p.sections.map((s,i)=>'Section '+(i+1)+' · '+s.type+' · '+s.minutes+' minutes · '+s.count+' questions, '+s.scored+' counted'+(s.breakAfter?' · '+s.breakAfter+' minute break follows':''))))+
        '<p><a href="'+esc(p.source)+'">LSAC format specifications</a></p>'+
        (!forms.some(f=>f.format===p.id&&!f.short)?'<p>Full-length form pending a sufficient reviewed item pool.</p>':'')+
        (forms.filter(f=>f.format===p.id).map(f=>'<button data-form="'+esc(f.id)+'">'+esc(f.title)+'</button>').join('')))).join('');
    const form=$('[data-config]',c.body);
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form);
      const type=data.get('type');
      const count=Number(data.get('count'));
      const minutes=Number(data.get('time'));
      const status=$('[role=status]',c.body);
      if(!Number.isInteger(count)||count<1||count>100||!Number.isFinite(minutes)||minutes<0||minutes>240){
        status.textContent='Enter 1–100 questions and 0–240 minutes.';return;
      }
      function order(items){
        const shuffled=[...items];
        if(data.has('random')) for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
        return shuffled;
      }
      const readingIds=[];
      const target=type==='mixed'?Math.floor(count/2):count;
      if(type!=='LR')for(const p of order(rc)) if(readingIds.length+p.questions.length<=target)readingIds.push(...p.questions.map(q=>q.id));
      const ids=[...(type==='RC'?[]:order(lr).slice(0,count-readingIds.length).map(q=>q.id)),...readingIds];
      if(!ids.length){status.textContent='Increase the question limit to fit at least one complete passage.';return}
      launch(type+' custom practice',[{type,minutes,breakAfter:0,ids,scored:ids}]);
    };
    $$('[data-form]',c.body).forEach(button=>button.onclick=()=>{
      const form=forms.find(x=>x.id===button.dataset.form);
      const preset=presets.formats.find(p=>p.id===form.format);
      const multiplier=Number($('[name=multiplier]',c.body).value);
      const sections=form.sections.map((section,i)=>({...section,type:section.type||preset.sections[i].type,
        minutes:(form.short?section.minutes:preset.sections[i].minutes)*multiplier,breakAfter:multiplier?preset.sections[i].breakAfter:0}));
      launch(form.title,sections);
    });
  }
  const reviewRows=s=>{
    const stats=examMetrics(s,questionMap);
    const by=field=>[...new Set(stats.rows.map(row=>row[field]))].map(key=>{
      const rows=stats.rows.filter(r=>r[field]===key);
      return esc(key)+' · '+rows.filter(r=>r.correct).length+'/'+rows.length+' correct';
    });
    const pct=stats.total?Math.round(stats.correct/stats.total*100)+'%':'No scored questions';
    const scoreSummary=c.state.settings.hideScores?'':'<h2>Raw results</h2><p>'+stats.correct+'/'+stats.total+' correct · '+pct+' · '+stats.unanswered+' unanswered</p>'+
      '<h3>By question family</h3>'+list(by('family'))+'<h3>By difficulty</h3>'+list(by('difficulty'));
    const timeSummary=c.state.settings.hideTimers?'':'<h3>Section time</h3>'+
      list(s.elapsed.map((ms,i)=>'Section '+(i+1)+' · '+(s.sections[i].minutes?formatTime(ms):'Untimed')));
    return scoreSummary+timeSummary+
      '<h3>Answer review</h3>'+s.sections.flatMap(x=>x.ids).map(id=>disclosure(id+(stats.rows.some(r=>r.id===id)?'':' · Unscored'),
        (passageMap.has(id)?passageText(passageMap.get(id)):'')+paragraph(questionMap.get(id).stimulus||'')+choices(questionMap.get(id),s.answers[id],true)+explanation(questionMap.get(id),s.answers[id]))).join('');
  };
  function forward(skip=false) {
    advanceExam(c.state[sessionKey],Date.now(),skip);
    c.save();
    render();
  }
  function render() {
    const s=c.state[sessionKey];
    if(!s){choosePage();return}
    if(s.sections.some(sec=>sec.ids.some(id=>!questionMap.has(id)))){
      c.body.innerHTML='<p>The saved session refers to questions unavailable in this edition.</p><button data-new>Clear session and choose practice</button>';
    }else if(s.phase==='done'){
      c.body.innerHTML=paragraph(s.title)+reviewRows(s)+'<button data-new>Choose new practice</button>';
    }else if(s.phase==='break'){
      c.body.innerHTML='<h2>Intermission</h2><p data-clock></p><button data-next>Start next section</button>';
      $('[data-next]',c.body).onclick=()=>forward(true);
    }else{
      const section=s.sections[s.index];
      const id=section.ids[s.cursor];
      const q=questionMap.get(id);
      const p=passageMap.get(id);
      c.body.innerHTML=paragraph(s.title)+'<p>Section '+(s.index+1)+' of '+s.sections.length+' · Question '+(s.cursor+1)+' of '+section.ids.length+'</p><p data-clock></p>'+
        '<div '+(p?'class="reading-grid"':'')+'>'+(p?'<section class="course-panel reading-passage">'+passageText(p)+'</section>':'')+
        '<form class="course-panel">'+(q.stimulus?paragraph(q.stimulus):'')+choices(q,s.answers[id])+'</form></div>'+
        '<div class="course-actions"><button data-flag aria-pressed="'+s.flags.includes(id)+'">Flag question</button><button data-back>Previous</button><button data-forward>Next</button></div>'+
        disclosure('Section review',select('jump','Jump to question',section.ids.map((qid,i)=>[i,(i+1)+' · '+(s.answers[qid]===undefined?'Unanswered':'Answered')+(s.flags.includes(qid)?' · Flagged':'')])))+
        '<button data-finish>Finish section</button>';
      function move(index){s.cursor=index;c.save();render();$('legend',c.body).tabIndex=-1;$('legend',c.body).focus()}
      $('form',c.body).onchange=e=>{
        s.answers[id]=Number(e.target.value);c.save();
        $('[name=jump] option[value="'+s.cursor+'"]',c.body).textContent=(s.cursor+1)+' · Answered'+(s.flags.includes(id)?' · Flagged':'');
      };
      $('[data-flag]',c.body).onclick=e=>{
        s.flags=toggle(s.flags,id);c.save();e.currentTarget.setAttribute('aria-pressed',s.flags.includes(id));
        $('[name=jump] option[value="'+s.cursor+'"]',c.body).textContent=(s.cursor+1)+(s.answers[id]===undefined?' · Unanswered':' · Answered')+(s.flags.includes(id)?' · Flagged':'');
      };
      $('[data-back]',c.body).disabled=s.cursor===0;
      $('[data-forward]',c.body).disabled=s.cursor===section.ids.length-1;
      $('[data-back]',c.body).onclick=()=>move(s.cursor-1);
      $('[data-forward]',c.body).onclick=()=>move(s.cursor+1);
      $('[name=jump]',c.body).value=s.cursor;
      $('[name=jump]',c.body).onchange=e=>move(Number(e.target.value));
      $('[data-finish]',c.body).onclick=()=>{if(confirm('Finish this section and lock its answers?'))forward()};
    }
    const reset=$('[data-new]',c.body);
    if(reset)reset.onclick=()=>{c.state[sessionKey]=null;c.save();render()};
    updateClock();
  }
  function updateClock() {
    const node=$('[data-clock]',c.body);
    if(!node)return;
    const s=c.state[sessionKey];
    if(s.deadline!==null&&s.deadline<=Date.now()){forward();return}
    node.hidden=c.state.settings.hideTimers;
    if (!node.hidden) node.textContent=s.deadline===null?'Untimed':formatTime(s.deadline-Date.now())+' remaining';
  }
  c.tick(updateClock);
  render();
}
