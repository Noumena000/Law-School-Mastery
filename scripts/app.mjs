import { cumulativeReview, reviewLibrary } from './cumulative-review.mjs';
import { foundationsLibrary, lawFoundations } from './law-foundations.mjs';
import { predicateLab, predicateProofs } from './predicate.mjs';
import { initSectionChecks, sectionEvidence, retrievalSuggestions } from './section-checks.mjs';
import { initMobileSymbols } from './mobile-symbols.mjs';
import { $, $$, esc, link, field, select, paragraph, list, panel, disclosure, load, download, statusTag, developmentNotice } from './ui.mjs';
import { key, legacyKeys, freshState, readState, readLegacy, parseBackup, migrateLegacy, migrationKey, preferencesPrefix, backupFormat, confidenceOptions } from './state.mjs';
import { initTextbook } from './textbook.mjs';
import { entry, logical, logicalItems, reading, exams, readingSets } from './practice.mjs';
import { writing, flashcards, journal, planner } from './workshops.mjs';
import { exportGlossary, exportTextbook } from './export.mjs';
import { compareFormulas } from './logic.mjs';
import { tracks } from './tracks.mjs';
import { jdRoutes, jdChapters } from './jd-next.mjs';

const routes={
  platform:'Law School Mastery',
  continue:'Continue Learning',textbook:'Textbook',logical:'Logical Reasoning',reading:'Reading Comprehension',
  writing:'Argumentative Writing',laboratory:'Logic Laboratory',predicate:'Predicate Logic Laboratory',cumulative:'Cumulative Review',practice:'Practice Questions',exams:'Practice Examinations',
  flashcards:'Flashcards',errors:'Error Journal',planner:'Study Planner',progress:'Progress',
  resources:'Resources',settings:'Settings','law-foundations':'Law School Foundations'
};
const template=$('#course-page-template');
const pages=new Map();
function addPage(id,title) {
  const article=template.content.firstElementChild.cloneNode(true);
  article.id=id;
  $('h1',article).textContent=title;
  $('nav span',article).textContent=title;
  $('#main').append(article);
  pages.set(id,article);
  return article;
}
for(const [id,title] of Object.entries(routes))addPage(id,title);
for(const [id,[title]] of Object.entries(jdRoutes))addPage(id,title);
for(const track of tracks.filter(item=>!item.available))addPage(track.id,track.title);
$('#course-menu').innerHTML=Object.entries(routes).filter(([id])=>id!=='platform'&&!tracks.some(track=>track.id===id&&track.deferred)).map(([id,title])=>link(id,title)).join('')+link('jd-next','JD-Next Preparation');
const initialOld=$$('.chapter').map(a=>({id:a.id,title:$('h1',a).lastChild.textContent.trim(),part:Number(a.id.slice(2))<=4?1:Number(a.id.slice(2))<=12?2:Number(a.id.slice(2))<=19?3:Number(a.id.slice(2))<=29?4:5}));
let chapters=[...initialOld];
let state;
let warning='';
let migration='none';
try {migration=migrateLegacy(localStorage)} catch {migration='failed'}
const migrationMessage={
  none:'No compatible same-browser LSAT records were found. You can import an LSAT backup below.',
  copied:'Compatible LSAT records were copied to this platform. Original records remain available in the legacy course.',
  imported:'Backup imported into this platform. Legacy course data is separate.',
  partial:'An earlier study record could not be validated. Compatible textbook preferences were retained where available. Import a valid backup to recover progress.',
  failed:'The browser could not copy the LSAT records. Export progress from the legacy site and import it here.'
};
try {state=readState(localStorage)} catch {state=freshState();warning='Saved study data could not be read. Export before resetting or importing.'}
const storageStatus=document.createElement('p');
storageStatus.className='course-metadata';
storageStatus.setAttribute('role','status');
$('#main').prepend(storageStatus);
function save(){
  try {
    if(warning.startsWith('Saved study data could not be read'))throw new Error(warning);
    localStorage.setItem(key, JSON.stringify(state));
    storageStatus.textContent='';
    return true;
  } catch {
    storageStatus.textContent=warning||'Browser storage is unavailable or full. Export your progress before leaving.';
    return false;
  }
}
if(warning)storageStatus.textContent=warning;
function log(q,selected) {
  state.errors.unshift({id:'error-'+Date.now()+'-'+state.errors.length,question:q.id,selected:q.choices[selected],correct:q.choices[q.answer],
    type:'Other',reflection:'',revision:'',chapter:q.chapter,confidence:'Unrated',status:'Open'});
  save();
  location.hash='errors';
}
const sections=['Foundations of Logical Reasoning','LSAT logic and supplementary formal reference','Informal and Inductive Logic','LSAT Logical Reasoning','Integration and Advanced Critical Reasoning','Reading Comprehension','Argumentative Writing','Advanced LSAT Preparation'];
const indexReady=load('content/index.json').then(newChapters=>{
  chapters=[...initialOld,...newChapters];
  for(const ch of newChapters)addPage(ch.id,ch.title);
  const anchor=$('a[href="#ch30"]',$('#sidebar'));
  anchor.insertAdjacentHTML('afterend',sections.slice(5).map((title,i)=>'<div class="navpart">'+esc(title)+'</div>'+
    newChapters.filter(ch=>ch.part===i+6).map(ch=>link(ch.id,ch.id.slice(2)+' · '+ch.title)+statusTag(ch)).join('')).join(''));
  const end=$('#ch30 .nextprev');
  if(end&&newChapters.length)end.insertAdjacentHTML('beforeend',link(newChapters[0].id,'Next chapter →'));
  const requested=location.hash.slice(1).split('/')[0];
  if(newChapters.some(ch=>ch.id===requested))window.dispatchEvent(new HashChangeEvent('hashchange'));
  return chapters;
}).catch(error=>{storageStatus.textContent=error.message;return chapters});

const references={
  reading:['LSAC · Reading Comprehension skills and official drill sets','https://www.lsac.org/lsat/prepare/types-lsat-questions/reading-comprehension'],
  ambiguity:['Ambiguity · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/ambiguity/'],
  pragmatics:['Pragmatics · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/pragmatics/'],
  hermeneutics:['Hermeneutics · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/hermeneutics/'],
  compositionality:['Compositionality · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/compositionality/'],
  argument:['Argument and Argumentation · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/argument/'],
  abduction:['Abduction · Stanford Encyclopedia of Philosophy','https://plato.stanford.edu/entries/abduction/'],
  logic:['Open Logic Project','https://openlogicproject.org/'],
  lsat:['LSAC · Types of LSAT Questions','https://www.lsac.org/lsat/prepare/types-lsat-questions'],
  writing:['LSAC · Argumentative Writing','https://www.lsac.org/lsat/about/lsat-argumentative-writing'],
  formats:['LSAC · August 2027 format','https://www.lsac.org/lsat-will-look-little-different-starting-august-2027'],
  prep:['LSAC · Prepare for the LSAT','https://www.lsac.org/lsat/prepare'],
  lawhub:['Official LawHub preparation','https://lawhub.org/']
};
function reference(id) {const [title,url]=references[id];return '<a href="'+esc(url)+'">'+esc(title)+'</a>'}
async function textbook(c) {
  const [,jd]=await Promise.all([indexReady,jdChapters().catch(()=>[])]);
  if(!c.current())return;
  c.body.innerHTML='<p>Parts I–V develop the reasoning skills used in LSAT and legal analysis, with advanced formal material retained as supplementary reference. Parts VI–VIII cover reading, writing and optional examination practice.</p>'+
    field('search','Search chapter titles')+'<p>'+link('search','Search original textbook sections')+'</p><div class="course-actions"><button data-glossary>Download glossary</button><button data-export>Download standalone textbook</button></div><p role="status"></p><div data-index></div>';
  const input=$('input',c.body);
  function render() {
    const query=input.value.trim().toLowerCase();
    const jdMatches=jd.filter(ch=>query&&(ch.id+' '+ch.title).toLowerCase().includes(query));
    const lsat=sections.map((title,i)=>{
      const matches=chapters.filter(ch=>ch.part===i+1&&(ch.id+' '+ch.title).toLowerCase().includes(query));
      return matches.length?'<h2>'+esc(title)+'</h2>'+list(matches.map(ch=>link(ch.id,ch.id.slice(2)+'. '+ch.title)+statusTag(ch))):'';
    }).join('');
    const other=jdMatches.length?'<h2>JD-Next Preparation</h2>'+list(jdMatches.map(ch=>link('jd-lesson/'+ch.id,ch.title))):'';
    $('[data-index]',c.body).innerHTML=lsat+other||'<p>No results.</p>';
  }
  const output=$('[role=status]',c.body);
  $('[data-glossary]',c.body).onclick=async()=>{
    try {exportGlossary(await load('data/flashcards.json'));output.textContent='Glossary ready.'}
    catch(error){output.textContent=error.message}
  };
  $('[data-export]',c.body).onclick=async()=>{
    output.textContent='Preparing textbook…';
    try{await exportTextbook(references);output.textContent='Textbook ready.'}
    catch(error){output.textContent=error.message}
  };
  input.oninput=render;render();
}
function assessmentPanel(check) {
  const section=document.createElement('section');
  section.className='course-panel';
  section.dataset.assessment=check.id;
  section.innerHTML='<h2>Record a mastery check</h2>';
  const form=entry({state,save,log},check,'lesson');
  $('button[type="submit"]',form).textContent='Submit answer';
  section.append(form);
  return section;
}
async function addLegacyAssessment(id,token) {
  const article=document.getElementById(id);
  if(!article?.classList.contains('chapter')||$('[data-assessment]',article))return;
  const checks=await load('data/assessments.json');
  if(token!==active)return;
  const check=checks.find(item=>item.chapter===id);
  if(!check)return;
  const navigation=$('.nextprev',article);
  const panel=assessmentPanel(check);
  panel.classList.add('course-body');
  if(navigation)navigation.before(panel);
  else article.append(panel);
}
async function lesson(c,id,focusQuestion) {
  const [raw,assessments,examples]=await Promise.all([
    load('content/chapters/'+id.slice(2)+'.txt','text'),
    load('data/assessments.json'),
    load('data/lesson-practice.json'),
  ]);
  if(!c.current())return;
  const [metadata,...parts]=raw.trim().split(/\n## /);
  const [, , prerequisites, sources]=metadata.split(' | ');
  const titles=n=>chapters.find(ch=>ch.id==='ch'+n)?.title||'Chapter '+n;
  const previous=Number(id.slice(2))-1,next=previous+2;
  const check=assessments.find(a=>a.chapter===id);
  const chapter=chapters.find(ch=>ch.id===id)||{};
  const {readingPractice,writingPractice=[],officialPractice}=chapter;
  c.body.innerHTML=developmentNotice(chapter)+'<div class="course-actions print-exclude"><button data-mark>Bookmark chapter</button><button data-print>Print chapter</button></div>'+
    '<p>Related foundations · '+prerequisites.split(',').map(n=>link('ch'+n,titles(n))).join(' · ')+'</p>'+
    parts.map(block=>{
      const [head,...lines]=block.split('\n');
      const [content,answer]=lines.join('\n').split(/\n:: /);
      return '<section><h2>'+esc(head)+'</h2>'+content.split('\n').filter(Boolean).map(paragraph).join('')+
        (answer?disclosure('Review reasoning',paragraph(answer)):'')+'</section>';
    }).join('')+(readingPractice?'<p>'+link('reading/'+readingPractice,'Open the original reading practice')+'</p>':'')+
    (officialPractice?'<section class="official-card"><h2>Official LSAT practice</h2>'+paragraph(officialPractice)+'<p><a href="https://www.lsac.org/lsat/taking-lsat/test-format/reading-comprehension/reading-comprehension-sample-questions" target="_blank" rel="noopener noreferrer">Open authentic LSAC questions and official explanations</a>. Answer before revealing LSAC’s explanation; compare the decisive evidence and the strongest rejected option. Repeated assignments are review, not new questions.</p></section>':'')+
    (writingPractice.length?'<h2>Further model essays</h2>'+list(writingPractice.map(item=>link('writing/'+item.id,item.title))):'')+
    '<section data-lesson-practice><h2>Apply the method</h2></section><div data-assessment-slot></div>'+
    '<h2>References</h2>'+list(sources.trim().split(',').map(reference))+
    '<div class="nextprev">'+link('ch'+previous,'← '+titles(previous))+(next<=60&&chapters.some(ch=>ch.id==='ch'+next)?link('ch'+next,titles(next)+' →'):'')+'</div>';
  const marker=$('[data-mark]',c.body);
  function markState(){const marked=state.marks.includes(id);marker.textContent=marked?'Remove chapter bookmark':'Bookmark chapter';marker.setAttribute('aria-pressed',marked)}
  markState();
  marker.onclick=()=>{state.marks=state.marks.includes(id)?state.marks.filter(ch=>ch!==id):[...state.marks,id];save();markState()};
  $('[data-print]',c.body).onclick=()=>{document.body.classList.add('print-one');window.print();document.body.classList.remove('print-one')};
  const practice=$('[data-lesson-practice]',c.body);
  for(const question of examples.filter(item=>item.chapter===id)){
    const item=entry(c,question,'lesson');
    item.id=question.id;
    practice.append(item);
    if(focusQuestion===question.id){
      const legend=$('legend',item);
      legend.tabIndex=-1;
      legend.focus({preventScroll:true});
      item.scrollIntoView({block:'start'});
    }
  }
  if(check)$('[data-assessment-slot]',c.body).replaceWith(assessmentPanel(check));
}
async function progress(c, resume=false) {
  const [,jd,examples,foundations,reviewGroups,mastery,lr,rc,jdQuestions,derivations]=await Promise.all([
    indexReady,jdChapters().catch(()=>[]),load('data/lesson-practice.json'),
    foundationsLibrary().catch(()=>({chapters:[]})),reviewLibrary().catch(()=>[]),
    load('data/assessments.json').catch(()=>[]),logicalItems().catch(()=>[]),readingSets().catch(()=>[]),
    load('data/jd-next/questions.json').catch(()=>[]),predicateProofs().catch(()=>[]),
  ]);
  if(!c.current())return;
  for(const item of examples) sectionItems.set(item.id,{concept:item.concept,section:item.chapter+'/'+item.id});
  for(const chapter of foundations.chapters) for(const item of chapter.questions) {
    sectionItems.set(item.id,{concept:item.concept,section:'law-foundations/'+chapter.id});
  }
  for(const review of reviewGroups) for(const item of review.questions) {
    sectionItems.set(item.id,{concept:item.concept,section:'cumulative/'+review.id});
  }
  const tag=(item,area,section)=>{
    const concept=item.concept||String(item.family||"General practice").toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
    sectionItems.set(item.id,{concept,area,section});
  };
  for(const item of mastery)tag(item,'lesson',item.chapter);
  for(const item of derivations)tag(item,'lesson','predicate/proofs/'+item.id);
  for(const item of lr)tag(item,'LR','logical/'+item.id);
  for(const passage of rc)for(const item of passage.questions)tag(item,'RC','reading/'+passage.id+'/'+item.id);
  for(const item of jdQuestions)tag(item,'JD',item.kind==='mastery'||item.kind==='application'
    ?'jd-lesson/'+item.chapter:'jd-practice/'+item.id);
  const recent=Object.entries(state.viewed).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const legacy=readLegacy(localStorage);
  const marks=[...new Set([...state.marks,...(legacy.marks||[]).map(n=>'ch'+n)])];
  const byArea=area=>state.attempts.filter(a=>a.area===area);
  const summaries=['LR','RC','lesson','JD'].map(area=>{
    const attempts=byArea(area);
    const distinct=new Set(attempts.map(a=>a.id)).size;
    return esc(({LR:'Logical Reasoning',RC:'Reading Comprehension',lesson:'Chapter assessments',JD:'JD-Next practice'})[area])+
      ' · '+attempts.length+' attempts on '+distinct+' distinct items'+
      (state.settings.hideScores||!attempts.length?'':' · '+attempts.filter(a=>a.correct).length+' correct');
  });
  const {concepts, ratings} = sectionEvidence(sectionItems,state.attempts);
  const conceptName = concept => concept.replaceAll('-',' ');
  const due= retrievalSuggestions(sectionItems,state.attempts).slice(0,5)
    .map(plan=>link(plan.id.startsWith('section-check-')?plan.id:sectionItems.get(plan.id).section,conceptName(plan.concept))+' · '+(plan.unfamiliar?'new example':'retrieve a previously answered example'));

  const conceptRows = [...concepts].map(([concept,result]) => link(result.section,conceptName(concept))+
    ' · '+result.tried+' distinct '+(result.tried===1?'item':'items')+' tried'+
    (state.settings.hideScores?'':' · '+result.correct+' correct on first attempt'+
      (result.dates.size>1?' across '+result.dates.size+' dates':''))
  );
  const reviews = [...concepts].filter(([,result])=>result.review)
    .sort(([,a],[,b])=>b.review.at-a.review.at).slice(0,3)
    .map(([concept,result])=>link(result.review.section,'Review '+conceptName(concept)));
  const ratingRows = confidenceOptions.filter(([rating])=>ratings.get(rating).rated)
    .map(([rating,label])=>{
      const {rated,correct}=ratings.get(rating);
      return esc(label)+' · '+(state.settings.hideScores?rated+' rated':correct+' correct of '+rated+' rated');
    });
  const counts={};
  for(const error of state.errors)counts[error.type]=(counts[error.type]||0)+1;
  const firstUnread=chapters.find(ch=>!state.viewed[ch.id]);
  const titles=id=>[...chapters,...jd,...foundations.chapters].find(ch=>ch.id===id)?.title;
  const target=id=>{
    const title=titles(id);
    const route=id.startsWith('jd-')?'jd-lesson/'+id:id.startsWith('lf-')?'law-foundations/'+id:id;
    return title?link(route,title):link('reading/'+id,id);
  };
  const passageNames=new Map();
  if(marks.some(id=>!titles(id))){
    try {for(const p of await readingSets())passageNames.set(p.id,p.title)} catch {}
    if(!c.current())return;
  }
  c.body.innerHTML=(resume?'<p>'+(recent[0]?target(recent[0][0]):link('ch1','Begin the textbook'))+'</p>':'')+
    '<h2>Course activity</h2><p>'+chapters.filter(ch=>state.viewed[ch.id]).length+' of '+chapters.length+' chapters viewed since tracking began. Viewing, practice, and assessment completion are recorded separately.</p>'+
    list(summaries)+paragraph('JD-Next chapters viewed · '+jd.filter(ch=>state.viewed[ch.id]).length+' · Case briefs saved · '+Object.keys(state.jdBriefs).length)+'<p>'+link('jd-next','Return to JD-Next')+(state.jdSession&&state.jdSession.phase!=='done'?' · '+link('jd-exam','Resume JD-Next practice'):'')+'</p>'+paragraph('Writing drafts · '+Object.keys(state.drafts).length+' · Flashcard records · '+Object.keys(state.cards).length)+
    '<p>Repeated attempts contribute to these totals. Provisional mastery requires repeated success on unfamiliar material over time. This dashboard does not calculate a mastery score.</p>'+
    '<h2>Practice by concept</h2><p>Concept evidence includes textbook checks, cumulative reviews, and the Logical Reasoning, Reading Comprehension, and JD-Next banks. The first result for each question records your initial application. Review suggestions use the most recent answer to each question.</p>'+
    (conceptRows.length?list(conceptRows):'<p>Try an application question in '+link('ch5','Chapter 5')+' to begin.</p>')+
    (reviews.length?'<h3>Review topics</h3>'+list(reviews):'')+
    '<h3>Spaced retrieval</h3><p>Suggestions are based on your recent practice. A concept returns after one day following an answer to revisit, or seven days following a correct answer. New examples take priority when available.</p>'+
    (due.length?list(due):'<p>No concept reviews are due. You can keep studying at your own pace.</p>')+
    '<h2>Confidence and first attempts</h2><p>Rate your confidence before feedback whenever you want to compare your expectations with your results. Each question contributes only if its first attempt was rated.</p>'+
    (ratingRows.length?list(ratingRows):'<p>No confidence ratings on first attempts yet.</p>')+
    '<h2>Recent chapters</h2>'+(recent.length?list(recent.map(([id])=>target(id))):'<p>No chapter history yet.</p>')+
    '<h2>Bookmarks</h2>'+(marks.length?list(marks.map(id=>passageNames.has(id)?link('reading/'+id,passageNames.get(id)):target(id))):'<p>No bookmarks yet.</p>')+
    '<h2>Error patterns</h2>'+(state.errors.length?list(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([name,count])=>esc(name)+' · '+count)):'<p>No errors logged.</p>')+
    '<h2>Next activities</h2>'+list([firstUnread?link(firstUnread.id,'Read '+firstUnread.title):link('textbook','Revisit the textbook'),
      state.session&&state.session.phase!=='done'?link('exams','Resume practice examination'):link('reading','Practice reading comprehension'),
      state.errors.some(e=>e.status==='Open')?link('errors','Revisit an open error'):link('flashcards','Review flashcards')]);
}
function platform(c) {
  c.body.innerHTML='<p class="subtitle">LSAT preparation, JD-Next, and foundations for law school</p>'+
    '<ul class="platform-tracks">'+tracks.filter(track=>!track.deferred).map(track=>'<li><h2>'+link(track.id,track.title)+'</h2>'+paragraph(track.description)+
      (track.available?'':'<p class="course-metadata">Planned curriculum</p>')+'</li>').join('')+'</ul>'+
    '<p>Use '+link('settings','Settings')+' to review your local data or import a backup.</p>';
}
function plannedTrack(c,id) {
  const track=tracks.find(item=>item.id===id);
  c.body.innerHTML=paragraph(track.description)+paragraph(track.deferred?'This track is deferred to keep development focused on reasoning and LSAT preparation. The existing reasoning and reading library remains available.':'This track is planned. The Logic & Reasoning Mastery textbook and practice tools are available now.')+
    '<p>'+link('home','Open LSAT & Legal Reasoning Mastery')+'</p>';
}
function settings(c) {
  c.body.innerHTML='<p>Progress, notes, settings and drafts are saved in this browser. Use a backup to move them between devices or before clearing site data.</p>'+
    '<form class="course-panel"><label><input name="scores" type="checkbox" '+(state.settings.hideScores?'checked':'')+'> Hide score summaries</label>'+
    '<label><input name="timers" type="checkbox" '+(state.settings.hideTimers?'checked':'')+'> Hide exam clocks. Selected time limits still apply.</label>'+
    '<label><input name="defer" type="checkbox" '+(state.settings.deferFeedback?'checked':'')+'> Let me open answer feedback when ready</label>'+
    field('days','Flashcard interval multiplier in days',state.settings.reviewDays,'number')+'<button>Save preferences</button><p role="status"></p></form>'+
    '<h2>Local data</h2>'+paragraph(migrationMessage[migration]||migrationMessage.none)+'<div class="course-actions"><button data-export>Export progress</button><button data-reset>Reset platform progress</button></div>'+
    '<label>Import backup <input type="file" accept="application/json,.json"></label><p data-import role="status"></p>'+
    '<h2>Offline content</h2><p>The installed course attempts to cache its lessons and practice banks. Official external resources still require internet access. Use the standalone textbook for an independent copy.</p><button type="button" data-offline>Check offline coverage</button><p data-offline-status role="status"></p>';
  $('[data-offline]',c.body).onclick=()=>{
    const output=$('[data-offline-status]',c.body);const worker=navigator.serviceWorker?.controller;
    if(!worker){output.textContent='Offline worker is not controlling this page. Reopen the course after installation.';return;}
    output.textContent='Checking cached materials…';const channel=new MessageChannel();
    const timeout=setTimeout(()=>{channel.port1.close();output.textContent='Coverage check unavailable. Reopen the course to activate the latest update.'},5000);
    channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();const {available,total}=e.data;output.textContent=available+' of '+total+' course assets cached. External links are not included.';};
    worker.postMessage({type:'offline-status'},[channel.port2]);
  };
  const form=$('form',c.body);
  form.elements.days.min=1;form.elements.days.max=30;
  form.onsubmit=e=>{
    e.preventDefault();state.settings={hideScores:form.elements.scores.checked,hideTimers:form.elements.timers.checked,deferFeedback:form.elements.defer.checked,reviewDays:Number(form.elements.days.value)};
    $('[role=status]',form).textContent=save()?'Preferences saved.':'Preferences could not be saved.';
  };
  $('[data-export]',c.body).onclick=()=>download('law-school-mastery-progress.json',JSON.stringify({format:backupFormat,state,legacy:readLegacy(localStorage)},null,2),'application/json');
  $('[data-reset]',c.body).onclick=()=>{
    if(!confirm('Delete Law School Mastery progress, writing drafts, reviews, and any examination session? Legacy course data and textbook preferences remain.'))return;
    try {localStorage.setItem(migrationKey,'none');localStorage.removeItem(key);location.reload()}catch(error){$('[data-import]',c.body).textContent=error.message}
  };
  $('[type=file]',c.body).onchange=async e=>{
    const file=e.target.files[0];
    const status=$('[data-import]',c.body);
    if(!file)return;
    try{
      if(file.size>8000000)throw new Error('The backup exceeds the 8 MB import limit.');
      const backup=parseBackup(await file.text());
      if(!confirm('Replace Law School Mastery progress and matching textbook preferences with this backup?'))return;
      const replacements=[[migrationKey,'imported'],[key,JSON.stringify(backup.state)],...legacyKeys.filter(k=>Object.hasOwn(backup.legacy,k)).map(k=>[preferencesPrefix+k,JSON.stringify(backup.legacy[k])])];
      const previous=replacements.map(([k])=>[k,localStorage.getItem(k)]);
      try {for(const [k,value] of replacements)localStorage.setItem(k,value)}
      catch(error){for(const [k,value] of previous)value===null?localStorage.removeItem(k):localStorage.setItem(k,value);throw error}
      location.reload();
    }catch(error){status.textContent=error.message}
    finally{e.target.value=''}
  };
}
async function resources(c) {
  const formats=await load('data/exam-formats.json');
  if(!c.current())return;
  c.body.innerHTML='<p>Independent educational course. LSAC and LawHub do not sponsor or endorse it. Course practice is original and unofficial. Use LawHub PrepTests for official scaled results.</p>'+
    '<p class="course-metadata">Official examination information verified '+esc(formats.verified)+'</p><h2>Official LSAC resources</h2>'+
    list(['lsat','prep','formats','writing','lawhub'].map(reference).concat([
      '<a href="https://www.lsac.org/lsat/register-lsat">Registration and dates</a>',
      '<a href="https://www.lsac.org/lsat/frequently-asked-questions-about-lsat">Examination policies and FAQs</a>',
      '<a href="https://www.lsac.org/lsat/prepare/official-lsat-practice-tests">Official practice exams</a>',
      '<a href="https://www.lsac.org/lsat/taking-lsat/test-format/reading-comprehension/reading-comprehension-sample-questions">Official Reading Comprehension sample questions</a>',
      link('official','Original official practice guide')]))+
    '<p>For an untimed official reading exercise, try Reading Comprehension Question 1 on Lichtenstein. Mark evaluative language and distinguish the author’s attitude from attitudes ascribed to other artists. Then try the comparative set with one brief thesis statement per passage before answering the comparison questions.</p>'+
    '<p>The scored multiple-choice disciplines are Logical Reasoning and Reading Comprehension. Analytical Reasoning belongs to older test formats.</p>'+
    '<h2>Academic reading</h2>'+list(['logic','argument','ambiguity','pragmatics','hermeneutics','compositionality','abduction'].map(reference))+
    '<p>'+link('bibliography','Original textbook bibliography')+'</p>';
}
function laboratory(c) {
  c.body.innerHTML=list([link('predicate','Finite models and quantified arguments'),link('lab-truth','Truth tables and formula evaluation'),link('lab-proof','Guided inference rules'),
    link('lab-counter','Validity and countermodels'),link('lab-passages','Original laboratory passages'),
    link('ch11-s4','Categorical reasoning diagram'),link('ch16-s4','Causal reasoning visualization'),link('ch17-s4','Bayesian reasoning demonstration')])+
    '<h2>Propositional equivalence</h2><p>Compare classical truth conditions for up to five uppercase atoms using ¬, ∧, ∨, → and ↔.</p><form class="course-panel">'+
    field('left','First formula','P → Q')+field('right','Second formula','¬Q → ¬P')+'<button>Compare formulas</button><p role="status"></p></form>';
  $('form',c.body).onsubmit=e=>{
    e.preventDefault();const values=new FormData(e.currentTarget);
    const output=$('[role=status]',c.body);
    try {
      const result=compareFormulas(values.get('left'),values.get('right'));
      output.textContent=result.equivalent?'Equivalent under every valuation.':'They differ when '+Object.entries(result.witness).map(([a,v])=>a+' is '+(v?'true':'false')).join(', ')+'.';
    }catch(error){output.textContent=error.message}
  };
}

const renderers={continue:c=>progress(c,true),textbook,logical,practice:logical,reading,writing,laboratory,predicate:predicateLab,cumulative:cumulativeReview,exams,flashcards,errors:journal,planner,progress,resources,settings,'law-foundations':lawFoundations};
let active=0, timers=[];
let glossaryAdded=false;
function route() {
  timers.forEach(clearInterval);
  timers=[];
  const token=++active;
  const legacy=readLegacy(localStorage);
  const raw=location.hash.slice(1)||legacy.last||'platform';
  const [id,...path]=raw.split('/');
  const arg=path.join('/');
  if(/^ch[1-9][0-9]?(?:-s[0-9]+)?$/.test(id)){
    const chapter=id.split('-')[0];
    state.viewed[chapter]=Date.now();
    save();
    if(!pages.has(chapter))addLegacyAssessment(chapter,token).catch(()=>{});
  }
  if(id==='main')return;
  if(id==='glossary'&&!glossaryAdded){
    glossaryAdded=true;
    load('data/flashcards.json').then(cards=>{
      const existing=new Set($$('.glossentry strong').map(el=>el.textContent.toLowerCase()));
      const terms=cards.filter(card=>!existing.has(card.prompt.toLowerCase()));
      $('#glossary').insertAdjacentHTML('beforeend',terms.map(card=>'<div class="glossentry"><strong>'+esc(card.prompt)+'</strong><p>'+esc(card.answer)+' '+link(card.chapter,'Related chapter')+'</p></div>').join(''));
      $('#glosssearch').dispatchEvent(new Event('input'));
    }).catch(()=>{glossaryAdded=false});
  }
  if(!pages.has(id))return;
  const page=pages.get(id);
  $$('main > article').forEach(article=>article.hidden=article!==page);
  $$('#sidebar a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const title=$('h1',page);
  title.tabIndex=-1;title.focus({preventScroll:true});
  window.scrollTo(0,0);
  document.title=title.textContent+' | Law School Mastery';
  const body=$('.course-body',page);
  body.innerHTML='<p role="status">Loading course material…</p>';
  const context={body,state,save,log,current:()=>token===active,tick:fn=>timers.push(setInterval(fn,250))};
  const render=id==='platform'?platform:tracks.some(track=>track.id===id&&!track.available)?c=>plannedTrack(c,id):jdRoutes[id]?.[1]||renderers[id]||((c)=>lesson(c,id,arg));
  Promise.resolve().then(()=>render(context,arg)).catch(error=>{
    if(context.current())body.innerHTML='<p role="alert">'+esc(error.message)+'</p><button data-retry>Retry</button>';
    const retry=$('[data-retry]',body);if(retry)retry.onclick=route;
  });
}
initTextbook();
initMobileSymbols();
const sectionItems=initSectionChecks({getState:()=>state,save,log});
window.addEventListener('hashchange',route);
route();

if('serviceWorker' in navigator&&new URL('./',location.href).pathname.toLowerCase()==='/law-school-mastery/') {
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(registration=>{
    registration.addEventListener('updatefound',()=>{
      const worker=registration.installing;
      worker?.addEventListener('statechange',()=>{
        if(worker.state==='installed'&&navigator.serviceWorker.controller){
          storageStatus.textContent='A course update is available. Save your work and reopen all course tabs to use it.';
        }
      });
    });
  }).catch(()=>{});
}
