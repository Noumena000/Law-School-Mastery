import {$,$$,esc,link,list,panel,paragraph,select,field,textarea,disclosure,load,download,toggle,letter} from './ui.mjs';
import {entry,exams} from './practice.mjs';
import {writing,flashcards} from './workshops.mjs';

const path=name=>'data/jd-next/'+name+'.json';
const read=name=>load(path(name));
export const jdChapters=()=>read('chapters');
const weekNames=[
  'Reading and procedural posture','Issues, rules and briefing','Authority and analogy','Promises, formation and remedies',
  'Consideration and reliance','Commitment, meaning and assent','Offers and acceptance','Precontractual reliance and synthesis'
];
const briefFields=[
  ['facts','Material facts'],['posture','Procedural posture'],['issue','Issue'],['rule','Rule and limits'],
  ['authority','Relevant authority'],['analysis','Analysis and counterargument'],['holding','Conclusion or holding'],['disposition','Disposition']
];
const summaryFields=[
  ['context','Historical context'],['posture','Procedural posture'],['issue','Legal issue'],['rule','Applicable rule'],
  ['holding','Holding'],['analysis','Judicial reasoning'],['disposition','Disposition'],['doctrine','Doctrinal significance'],
  ['limits','Jurisdiction and limits'],['philosophy','Philosophical connection']
];
const scope=paragraph('Independent supplementary preparation. It does not replace the official JD-Next course or assessment, and is not endorsed by the provider. Historical decisions are studied for their reasoning. Fictional practice assumes simplified U.S. common-law principles unless the prompt states otherwise.');
const chapterLink=(id,title)=>link('jd-lesson/'+id,title);
const caseLink=(id,title)=>link('jd-case/'+id,title);
const sourceLink=(title,url)=>'<a href="'+esc(url)+'">'+esc(title)+'</a>';
const opinion=c=>sourceLink('Read the judicial opinion',c.source);
const isCase=q=>q.kind.startsWith('case:');
const lessonQuestions=(questions,id)=>questions.filter(q=>q.chapter===id&&['mastery','application'].includes(q.kind));
const keyed=(items,id)=>items.find(x=>x.id===id);
const lessonIndex=ch=>ch.instruction?.sections.flatMap(section=>[section.title,...section.paragraphs])??[];

async function overview(c) {
  const [chapters,cases,sources,format]=await Promise.all([jdChapters(),read('cases'),read('sources'),read('format')]);
  if(!c.current())return;
  c.body.innerHTML=scope+'<div class="course-actions">'+link('jd-case','Casebook')+' · '+link('jd-practice','Contract practice')+' · '+
    link('jd-socratic','Socratic lab')+' · '+link('jd-exam','Practice drills')+' · '+link('jd-writing','Legal writing')+' · '+link('jd-flashcards','Flashcards')+'</div>'+
    '<h2>Optional eight-week sequence</h2><p>Choose any lesson or case. This sequence has no deadlines, prerequisites, or timed requirements.</p>'+
    field('jd-query','Search JD-Next lessons and cases')+'<div data-jd-index></div><h2>Official and scholarly sources</h2>'+
    list(['syllabus','preparing','overview','samples','format'].map(key=>sourceLink(sources[key].title,sources[key].url)))+
    paragraph('Verified '+format.verified+'. '+format.timingNote)+
    list([
      sourceLink('Official assessment overview',format.overview)+' · '+format.sections.reduce((total,part)=>total+part.questions,0)+' questions, '+format.scoredQuestions+' scored, '+format.writingMinutes+'-minute essay, '+format.intermissionMinutes+'-minute break',
      sourceLink('Official Admissions Test page',format.alternate.source)+' · '+format.alternate.questions+' questions, '+format.alternate.scoredQuestions+' scored, '+format.alternate.writingMinutes+'-minute essay, '+format.alternate.intermissionMinutes+'-minute break',
    ])+
    '<button data-jd-export>Download JD-Next textbook and casebook</button>';
  const query=$('[name=jd-query]',c.body);
  const index=$('[data-jd-index]',c.body);
  const show=()=>{
    const needle=query.value.trim().toLowerCase();
    const matches=(...words)=>words.join(' ').toLowerCase().includes(needle);
    if(needle){
      index.innerHTML=list(chapters.filter(ch=>matches(ch.title,ch.objective,...ch.paragraphs,...lessonIndex(ch))).map(ch=>chapterLink(ch.id,ch.title))
        .concat(cases.filter(item=>matches(item.title,item.cite,item.issue,item.rule)).map(item=>caseLink(item.id,item.title))));
      if(!$('li',index))index.textContent='No matching JD-Next lessons or cases.';
    }else{
      index.innerHTML=weekNames.map((name,i)=>'<section><h3>Week '+(i+1)+' · '+esc(name)+'</h3>'+
        list(chapters.filter(ch=>ch.week===i+1).map(ch=>chapterLink(ch.id,ch.title)))+'</section>').join('');
    }
  };
  query.oninput=show;
  show();
  $('[data-jd-export]',c.body).onclick=async()=>{
    const questions=await read('questions');
    const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>JD-Next Preparation</title>'+
      '<style>body{max-width:72ch;margin:auto;padding:1.25em;font:1.05rem/1.6 system-ui}summary{cursor:pointer}article{break-before:page}</style>'+
      '<h1>JD-Next Preparation</h1>'+scope+'<nav aria-label="Contents">'+list(chapters.map(x=>link(x.id,x.title)).concat(cases.map(x=>link(x.id,x.title))))+'</nav>'+
      chapters.map(ch=>'<article id="'+esc(ch.id)+'"><h2>'+esc(ch.title)+'</h2>'+lessonBody(ch)+references(ch,sources,cases,true)+
        staticQuestions(lessonQuestions(questions,ch.id))+'</article>').join('')+
      cases.map(item=>'<article id="'+esc(item.id)+'"><h2>'+esc(item.title)+'</h2>'+caseHeader(item)+caseReading(item)+facts(item)+summary(item)+
        disclosure('Fictional variation',paragraph(item.variation.prompt)+paragraph(item.variation.model))+
        staticQuestions(questions.filter(q=>q.kind==='case:'+item.id.slice(8)))+'</article>').join('');
    download('Law-School-Mastery-JD-Next.html',html,'text/html');
  };
}

function staticQuestions(items) {
  return items.map(q=>'<section>'+paragraph(q.stem)+list(q.choices.map((choice,i)=>esc(letter(i)+'. '+choice)))+
    disclosure('Show answer and reasoning',paragraph('Best answer '+letter(q.answer))+list(q.explanations.map((e,i)=>esc(letter(i)+'. '+e))))+'</section>').join('');
}
function references(ch,sources,cases,offline=false) {
  return '<h2>Authorities and reading</h2>'+list(ch.references.map(id=>{
    const item=keyed(cases,'jd-case-'+id);
    if(item)return offline?link(item.id,item.title):caseLink(item.id,item.title);
    return sourceLink(sources[id].title,sources[id].url);
  }));
}
function lessonBody(ch) {
  const instruction=ch.instruction;
  const exposition=instruction
    ? ch.paragraphs.map(paragraph).join('')+'<h3>Learning objectives</h3>'+paragraph(ch.objective)+
      instruction.sections.map(section=>'<h3>'+esc(section.title)+'</h3>'+section.paragraphs.map(paragraph).join('')+
        (section.check?paragraph(section.check.prompt)+disclosure('Read feedback',paragraph(section.check.feedback)):'')
      ).join('')+'<h3>What to take into the next case</h3>'+paragraph(instruction.takeaway)
    : '<h3>Learning objectives</h3>'+paragraph(ch.objective)+'<h3>Analysis and examples</h3>'+ch.paragraphs.map(paragraph).join('');
  return exposition+'<h3>Independent practice</h3>'+paragraph(ch.exercise.prompt)+disclosure('Review model analysis',
    paragraph(ch.exercise.model)+(ch.exercise.note?paragraph(ch.exercise.note):''));
}
async function lesson(c,id) {
  const [chapters,cases,sources,questions]=await Promise.all([jdChapters(),read('cases'),read('sources'),read('questions')]);
  if(!c.current())return;
  const ch=keyed(chapters,id);
  if(!ch){c.body.innerHTML='<p>Choose a lesson from '+link('jd-next','the curriculum')+'.</p>';return}
  c.state.viewed[ch.id]=Date.now();
  c.save();
  c.body.innerHTML='<p>'+link('jd-next','JD-Next curriculum')+' · Week '+ch.week+'</p><h2>'+esc(ch.title)+'</h2>'+
    '<button data-jd-mark>Bookmark lesson</button>'+lessonBody(ch)+references(ch,sources,cases)+
    '<p>'+link('jd-writing/jd-writing-'+id,'Draft a written analysis')+'</p>'+
    '<h2>Record a mastery check</h2><div data-jd-check></div>';
  const button=$('[data-jd-mark]',c.body);
  const refresh=()=>{const marked=c.state.marks.includes(id);button.setAttribute('aria-pressed',marked);button.textContent=marked?'Remove bookmark':'Bookmark lesson'};
  button.onclick=()=>{c.state.marks=toggle(c.state.marks,id);c.save();refresh()};
  refresh();
  for(const q of lessonQuestions(questions,id)) $('[data-jd-check]',c.body).append(entry(c,q,'JD'));
}

const caseHeader=item=>paragraph(item.cite+' · '+item.court+' · '+item.date)+'<p>'+opinion(item)+'</p>';
const caseReading=item=>item.readingGuide?'<h3>Read the opinion with a question in mind</h3>'+paragraph(item.readingGuide.prompt)+
  disclosure('Review the reading notes',paragraph(item.readingGuide.feedback)):'';
const facts=item=>'<h3>Material facts in the teaching summary</h3>'+list(item.facts.map(esc));
const summary=item=>summaryFields.map(([key,label])=>'<h3>'+esc(label)+'</h3>'+paragraph(item[key])).join('');
async function casebook(c,id) {
  const [cases,questions]=await Promise.all([read('cases'),read('questions')]);
  if(!c.current())return;
  const item=keyed(cases,id);
  if(!item){c.body.innerHTML=scope+list(cases.map(row=>caseLink(row.id,row.title)+' · '+esc(row.cite)));return}
  c.body.innerHTML='<p>'+link('jd-case','All cases')+' · '+chapterLink(item.chapter,'Related lesson')+'</p>'+
    '<h2>'+esc(item.title)+'</h2>'+caseHeader(item)+paragraph(item.context)+caseReading(item)+
    '<p>'+link('jd-brief/'+item.id,'Write your own case brief')+'</p>'+
    disclosure('Open the teaching summary',facts(item)+summary(item))+
    '<h3>Fictional variation</h3>'+paragraph(item.variation.prompt)+
    disclosure('Review the changed analysis',paragraph(item.variation.model))+
    '<h3>Check comprehension</h3><div data-jd-check></div>';
  const q=questions.find(row=>row.kind==='case:'+item.id.slice(8));
  $('[data-jd-check]',c.body).append(entry(c,q,'JD'));
}

function blankBrief() {
  return {...Object.fromEntries(briefFields.map(([id])=>[id,''])),at:0, annotations:{},materialFacts:[]};
}
async function brief(c,id) {
  const cases=await read('cases');
  if(!c.current())return;
  const item=keyed(cases,id);
  if(!item){c.body.innerHTML=list(cases.map(row=>link('jd-brief/'+row.id,row.title)));return}
  const record=c.state.jdBriefs[id]||blankBrief();
  c.body.innerHTML='<p>'+caseLink(id,'Back to casebook')+' · '+chapterLink(item.chapter,'Related chapter')+'</p>'+
    '<h2>'+esc(item.title)+'</h2>'+caseHeader(item)+
    '<p>Start with the court and its final order. In your brief, distinguish the facts the court assumed from facts it found, then connect each fact that matters to the rule it affects. Open the model after drafting your own answer.</p>'+
    '<p>'+chapterLink('jd-05','Learn how to write a FIRAC brief')+'</p><p>Use the numbered teaching facts to practice annotation. Record paragraph or reporter-page references alongside your notes.</p>'+
    '<details><summary>Annotate facts</summary><div class="detailbody">'+item.facts.map((fact,i)=>{
      const key='fact-'+(i+1);
      return '<section><h3>Teaching fact '+(i+1)+'</h3>'+paragraph(fact)+'<label><input data-fact="'+key+'" type="checkbox" '+(record.materialFacts.includes(key)?'checked':'')+'> Legally material for my issue</label>'+
        textarea(key,'Annotation for fact '+(i+1),record.annotations[key]||'',2)+'</section>';
    }).join('')+textarea('opinion-notes','Opinion paragraph and page annotations',record.annotations['opinion-notes']||'',4)+'</div></details>'+
    '<div class="reading-grid"><section class="course-panel"><h3>Your brief</h3><form data-firac>'+
    briefFields.map(([key,label])=>textarea(key,label,record[key],3)).join('')+'</form></section>'+
    '<section class="course-panel"><h3>Compare with model</h3><button data-reveal aria-controls="jd-brief-model" aria-expanded="false">Reveal model brief</button>'+
    '<div id="jd-brief-model" hidden>'+facts(item)+summary(item)+'</div></section></div>'+
    '<p role="status" data-brief-status></p><button data-brief-export>Export my brief</button>'+
    disclosure('Self-assessment rubric',list(['Record how the case reached this court and its disposition.','Explain why each selected fact matters.','Attribute the rule to an identifiable authority.','Separate the court’s conclusion from a hypothetical result.','State a serious counterargument and qualify the scope of the precedent.'].map(esc)));
  function save() {
    record.at=Date.now();
    c.state.jdBriefs[id]=record;
    $('[data-brief-status]',c.body).textContent=c.save()?'Brief saved on this device.':'Brief could not be saved. Export a copy.';
  }
  $$('textarea',c.body).forEach(input=>{
    input.maxLength=20000;
    input.oninput=()=>{
      if(input.closest('[data-firac]'))record[input.name]=input.value;
      else record.annotations[input.name]=input.value;
      save();
    };
  });
  $$('[data-fact]',c.body).forEach(input=>input.onchange=()=>{record.materialFacts=toggle(record.materialFacts,input.dataset.fact);save()});
  $('[data-reveal]',c.body).onclick=e=>{
    const model=$('#jd-brief-model',c.body);
    model.hidden=!model.hidden;
    e.currentTarget.textContent=model.hidden?'Reveal model brief':'Hide model brief';
    e.currentTarget.setAttribute('aria-expanded',!model.hidden);
  };
  $('[data-brief-export]',c.body).onclick=()=>download(id+'-brief.txt',
    item.title+'\n'+item.cite+'\n\n'+briefFields.map(([key,label])=>label+'\n'+record[key]).join('\n\n')+
    '\n\nMarked facts\n'+record.materialFacts.join(', ')+'\n\nAnnotations\n'+Object.entries(record.annotations).map(([k,v])=>k+': '+v).join('\n'));
}

async function practice(c,id) {
  const questions=(await read('questions')).filter(q=>['practice','application'].includes(q.kind)||isCase(q));
  if(!c.current())return;
  const families=[...new Set(questions.map(q=>q.family))];
  c.body.innerHTML='<p>Untimed original practice. Explanations distinguish the correct option from each distractor.</p>'+
    select('jd-skill','Skill',['All skills',...families])+select('jd-question','Question',[])+'<div data-jd-question></div>';
  const family=$('[name=jd-skill]',c.body), picker=$('[name=jd-question]',c.body);
  function show(){const q=keyed(questions,picker.value);if(q)$('[data-jd-question]',c.body).replaceChildren(entry(c,q,'JD'))}
  function filter(){
    const available=questions.filter(q=>family.value==='All skills'||q.family===family.value);
    picker.replaceChildren(...available.map(q=>new Option(q.family+' · '+q.stem,q.id)));
    show();
  }
  family.onchange=filter;
  picker.onchange=show;
  filter();
  if(questions.some(q=>q.id===id)){picker.value=id;show();}
}

async function socratic(c,id) {
  const variations=await read('variations');
  if(!c.current())return;
  const item=keyed(variations,id)||variations[0];
  c.body.innerHTML='<p>These are fictional disputes. A change in one material fact can strengthen or weaken an inference without establishing a universal outcome.</p>'+
    select('jd-variant','Scenario',variations.map(v=>[v.id,v.title]))+panel('<h2>'+esc(item.title)+'</h2>'+paragraph(item.facts)+
      '<p><strong>Question</strong> '+esc(item.question)+'</p>'+
      textarea('jd-prediction','State a preliminary answer and one opposing reason',c.state.notes[item.id]||'',4)+
      select('jd-branch','Change the key fact',item.options.map((opt,i)=>[i,opt.label]))+
      '<button data-jd-reason>Compare reasoning</button><div role="status" data-socratic-result></div>'+
      '<p>'+chapterLink(item.chapter,'Review the governing concept')+'</p>');
  const selector=$('[name=jd-variant]',c.body);
  selector.value=item.id;
  selector.onchange=()=>{location.hash='jd-socratic/'+selector.value};
  const prediction=$('[name=jd-prediction]',c.body);
  prediction.maxLength=20000;
  prediction.oninput=()=>{c.state.notes[item.id]=prediction.value;c.save()};
  $('[data-jd-reason]',c.body).onclick=()=>{
    const selected=Number($('[name=jd-branch]',c.body).value);
    $('[data-socratic-result]',c.body).innerHTML='<h3>Selected facts</h3>'+paragraph(item.options[selected].analysis)+
      disclosure('Explain the other branch',paragraph(item.options[1-selected].analysis))+
      paragraph('What change in the source of governing law would require you to qualify this answer?');
  };
  $('[name=jd-branch]',c.body).onchange=()=>{$('[data-socratic-result]',c.body).replaceChildren()};
}

export const jdRoutes={
  'jd-next':['JD-Next Preparation',overview],
  'jd-lesson':['JD-Next lesson',lesson],
  'jd-case':['JD-Next casebook',casebook],
  'jd-brief':['Case briefing laboratory',brief],
  'jd-socratic':['Socratic reasoning laboratory',socratic],
  'jd-practice':['Contract law practice',practice],
  'jd-writing':['Legal writing workshop',(c,id)=>writing(c,id,true)],
  'jd-flashcards':['JD-Next flashcards',c=>flashcards(c,true)],
  'jd-exam':['JD-Next practice drills',c=>exams(c,true)]
};
