import { load } from './ui.mjs';
import { preferencesPrefix } from './state.mjs';
import { logicParse, logicEval, logicFormat, logicAtoms, logicRows, logicSame, logicRule, proofStep } from './logic.mjs';
export function initTextbook() {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storageOK=true; const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(preferencesPrefix+k))??f}catch(e){storageOK=false;return f}}, save=(k,v)=>{try{localStorage.setItem(preferencesPrefix+k,JSON.stringify(v));return true}catch(e){storageOK=false;return false}};
let marks=get('marks',[]);let size=get('size',18);const root=document.documentElement;
function theme(v){root.dataset.theme=v;$('#theme').textContent=v==='dark'?'Light mode':'Dark mode';save('theme',v)}theme(get('theme','light'));$('#theme').onclick=()=>theme(root.dataset.theme==='dark'?'light':'dark');
function resize(v){size=Math.max(14,Math.min(26,v));root.style.setProperty('--size',size+'px');save('size',size)}resize(size);$('#smaller').onclick=()=>resize(size-1);$('#larger').onclick=()=>resize(size+1);
function nav(open){document.body.classList.toggle('hidden-nav',!open);$('#navtoggle').setAttribute('aria-expanded',String(open))}nav(innerWidth>900);document.body.classList.add('navigation-ready');$('#navtoggle').onclick=()=>nav(document.body.classList.contains('hidden-nav'));
function show(){
let id=location.hash.slice(1)||get('last','platform');
if(id==='main'){$('#main').focus();return;}
let dest=document.getElementById(id)||(id.startsWith('section-check-')?$('[data-practice="'+CSS.escape(id)+'"]'):null)||$('#home');
let art=dest.closest('article')||$('#home');
if(!art.id)art=$('#home');
$$('main > article').forEach(a=>a.hidden=a!==art);
initDemos(art);
$$('#sidebar a').forEach(a=>a.getAttribute('href')==='#'+art.id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const lab=$('#reasoning-lab');
const labSections=$$('.lab-section',lab);
const activeLab=art===lab?dest.closest('.lab-section'):null;
labSections.forEach(a=>a.hidden=!!activeLab&&a!==activeLab);
const labIntro=$('#lab-overview');
if(labIntro)labIntro.hidden=!!activeLab;
save('last',art.id);
if(innerWidth<=900)nav(false);
let focus=dest===art?$('h1',art):$('h2',dest)||dest;
if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true});}
if(dest===art||activeLab)window.scrollTo(0,0);else dest.scrollIntoView({block:'start'});
document.title=($('h1',art)?.textContent||'Logic')+' | LSAT Mastery';
}
window.addEventListener('hashchange',show);
const navMedia=matchMedia('(max-width:900px)');
if(navMedia.addEventListener)navMedia.addEventListener('change',e=>nav(!e.matches));else if(navMedia.addListener)navMedia.addListener(e=>nav(!e.matches));
$$('#sidebar a').forEach(a=>a.addEventListener('click',()=>{if(innerWidth<=900)nav(false);if(a.hash===location.hash)show()}));
function bookmarks(){ $$('.bookmark').forEach(b=>{let on=marks.includes(+b.dataset.ch);b.textContent=on?'★ Bookmarked — remove':'☆ Bookmark chapter';b.setAttribute('aria-pressed',String(on))});$('#bookmarklist').innerHTML=marks.length?marks.slice().sort((a,b)=>a-b).map(n=>`<p><a href="#ch${n}">${esc($('#ch'+n+' h1').textContent)}</a> <button data-remove="${n}">Remove</button></p>`).join(''):'<p>No bookmarked chapters yet.</p>';$$('[data-remove]').forEach(b=>b.onclick=()=>{marks=marks.filter(n=>n!==+b.dataset.remove);save('marks',marks);bookmarks()})}$$('.bookmark').forEach(b=>b.onclick=()=>{let n=+b.dataset.ch;marks=marks.includes(n)?marks.filter(x=>x!==n):[...marks,n];save('marks',marks);bookmarks()});bookmarks();
$('#glosssearch').oninput=e=>{$$('.glossentry').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(e.target.value.toLowerCase()))};let journal=$('#journaltext');journal.value=get('journal','');journal.oninput=()=>{$('#savestatus').textContent=save('journal',journal.value)?'Saved locally.':'Local storage unavailable; export your journal to keep it.'};$('#savestatus').textContent=storageOK?'Local storage enabled if permitted by your browser.':'Local storage unavailable.';$('#export').onclick=()=>{let url=URL.createObjectURL(new Blob([journal.value],{type:'text/plain'}));let a=document.createElement('a');a.href=url;a.download='LSAT-learning-journal.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};$('#clearjournal').onclick=()=>{if(confirm('Clear the journal stored in this browser?')){journal.value='';journal.oninput()}};
const bool=x=>x?'T':'F';const valuations=[[true,true],[true,false],[false,true],[false,false]];
function truth(el,d){let [kind,a,b,title,mode]=d;let columns,calc;let implication=(p,q)=>!p||q;
if(mode==='mp'){columns=[`${a} → ${b}`,'Premises true?','Conclusion','Countermodel?'];calc=(p,q)=>[implication(p,q),implication(p,q)&&p,q,implication(p,q)&&p&&!q]}
else if(mode==='ac'){columns=[`${a} → ${b}`,'Premises true?','Conclusion','Countermodel?'];calc=(p,q)=>[implication(p,q),implication(p,q)&&q,p,implication(p,q)&&q&&!p]}
else if(mode==='gap'){columns=['Descriptive premise','Normative conclusion','Countermodel?'];calc=(p,q)=>[p,q,p&&!q]}
else if(mode==='scope'){columns=[`¬(${a} ∧ ${b})`,`¬${a} ∧ ¬${b}`];calc=(p,q)=>[!(p&&q),!p&&!q]}
else if(mode==='demorgan'){columns=[`¬(${a} ∧ ${b})`,`¬${a} ∨ ¬${b}`];calc=(p,q)=>[!(p&&q),!p||!q]}
else{columns=[`¬${a}`,`${a} ∧ ${b}`,`${a} ∨ ${b}`,`${a} → ${b}`,`${a} ↔ ${b}`];calc=(p,q)=>[!p,p&&q,p||q,implication(p,q),p===q]}
el.innerHTML=`<p><strong>${esc(title)}</strong></p><label><input type="checkbox" class="p" checked> ${esc(a)} is true</label><label><input type="checkbox" class="q" checked> ${esc(b)} is true</label><div class="lab-tablewrap" tabindex="0" role="region" aria-label="Truth-table valuations"><table><caption class="small">Classical valuations; selected row highlighted</caption><thead><tr>${[a,b,...columns].map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody></tbody></table></div><p class="result" aria-live="polite"></p>`;
function update(){let p=$('.p',el).checked,q=$('.q',el).checked;let result=calc(p,q);$('tbody',el).innerHTML=valuations.map(([x,y])=>`<tr class="${x===p&&y===q?'active':''}">${[x,y,...calc(x,y)].map((z,i)=>`<td${i===columns.length+1&&columns.at(-1)==='Countermodel?'&&z?' class="counter"':''}>${bool(z)}</td>`).join('')}</tr>`).join('');$('.result',el).textContent=mode==='gap'?(result.at(-1)?'Countermodel: the descriptive premise is true and the normative conclusion false. A bridge is needed.':'This valuation does not refute the inference.') : columns.at(-1)==='Countermodel?'?(result.at(-1)?'Countermodel: every premise is true and the conclusion is false.':result[1]?'Premises and conclusion are true in this valuation.':'At least one premise is false; this row does not test validity.'):'Selected: '+columns.map((c,i)=>c+' = '+bool(result[i])).join('; ')}$$('input',el).forEach(x=>x.onchange=update);update()}
function venn(el,d){let [,a,b,title,mode]=d;el.innerHTML=`<p><strong>${esc(title)}</strong></p><label>Statement <select><option value="all">All ${esc(a)} are ${esc(b)}</option><option value="none">No ${esc(a)} are ${esc(b)}</option><option value="some">Some ${esc(a)} are ${esc(b)}</option><option value="notall">Some ${esc(a)} are not ${esc(b)}</option></select></label><svg viewBox="0 0 360 210" role="img" aria-label="Two overlapping sets; shaded regions empty and X witnesses existence"><defs><clipPath id="a${el.closest('article').id}"><circle cx="135" cy="105" r="75"/></clipPath><mask id="m${el.closest('article').id}"><rect width="360" height="210" fill="white"/><circle cx="225" cy="105" r="75" fill="black"/></mask></defs><rect x="10" y="10" width="340" height="190" rx="7" fill="var(--paper)" stroke="var(--line)"/><g class="shade"></g><circle cx="135" cy="105" r="75" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="225" cy="105" r="75" fill="none" stroke="var(--accent)" stroke-width="2"/><text x="95" y="53" text-anchor="middle" fill="var(--ink)" font-size="14">${esc(a)}</text><text x="265" y="53" text-anchor="middle" fill="var(--ink)" font-size="14">${esc(b)}</text><text class="witness" y="113" text-anchor="middle" fill="var(--ink)" font-size="24" font-weight="bold"></text></svg><p class="result" aria-live="polite"></p>`;let select=$('select',el);select.value=mode==='some'?'some':'all';let id=el.closest('article').id;function update(){let v=select.value;$('.shade',el).innerHTML=v==='all'?`<circle cx="135" cy="105" r="75" fill="#9baca4" mask="url(#m${id})"/>`:v==='none'?`<circle cx="225" cy="105" r="75" fill="#9baca4" clip-path="url(#a${id})"/>`:'';let w=$('.witness',el);w.textContent=['some','notall'].includes(v)?'×':'';w.setAttribute('x',v==='some'?180:105);$('.result',el).textContent={all:'The A-only region is empty. No existence is asserted.',none:'The intersection is empty. No existence is asserted.',some:'At least one witness is in the intersection.',notall:'At least one witness is in A outside B.'}[v]}select.onchange=update;update()}
function argument(el,d){let [,a,b,c,e]=d;el.innerHTML=`<p>Reveal the intended inferential structure, one layer at a time. Arrows indicate proposed support, not proof.</p><div class="diagram"><div class="nodes"><div class="node">${esc(a)}</div><div class="node">${esc(b)}</div></div><div class="arr">↓</div><div class="node stage1" hidden>${esc(c)}</div><div class="arr stage2" hidden>↓</div><div class="node stage2" hidden>${esc(e)}</div></div><button class="step">Reveal intermediate claim</button> <button class="reset">Reset</button><p class="result" aria-live="polite">Identify the grounds before revealing the conclusions.</p>`;let step=0;function update(){ $$('.stage1',el).forEach(x=>x.hidden=step<1);$$('.stage2',el).forEach(x=>x.hidden=step<2);$('.step',el).disabled=step===2;$('.step',el).textContent=step===0?'Reveal intermediate claim':step===1?'Reveal final claim':'All layers visible';$('.result',el).textContent=['Identify the grounds before revealing the conclusions.','What additional bridge would support the final claim?','Does the proposed support succeed? Check the chapter analysis.'][step]}$('.step',el).onclick=()=>{step=Math.min(2,step+1);update()};$('.reset',el).onclick=()=>{step=0;update()};update()}
function range(el,labels,values,update){el.innerHTML=labels.map((s,i)=>`<label style="display:block">${esc(s)}: <output class="v${i}">${values[i]}%</output><input type="range" min="0" max="100" step="0.01" value="${values[i]}" aria-label="${esc(s)}"></label>`).join('')+'<div class="result" aria-live="polite"></div>';let inputs=$$('input',el);function run(){let v=inputs.map((x,i)=>{let n=+x.value;$('.v'+i,el).textContent=n+'%';return n});$('.result',el).innerHTML=update(v)}inputs.forEach(x=>x.oninput=run);run()}
function other(el,d){let [kind,a,b,c,m]=d;if(kind==='bayes'){range(el,[a,b,c],[1,90,10],([p,t,f])=>{let tp=p*t/10000,fp=(100-p)*f/10000;return `<p>Expected true flags per 1,000: ${(1000*tp).toFixed(1)}; false flags: ${(1000*fp).toFixed(1)}.</p><p>Probability of hypothesis given flag: ${tp+fp?((tp/(tp+fp))*100).toFixed(1)+'%':'undefined (no flags)'}.</p>`});return}
if(kind==='mixture'){range(el,['Complex cases before','Complex cases after'],[10,90],([x,y])=>`<p>Before: ${(2*(1-x/100)+20*x/100).toFixed(2)} days. After: ${(1*(1-y/100)+19*y/100).toFixed(2)} days.</p><p>Each type is one day faster; the overall comparison depends on the mix.</p>`);return}
if(kind==='sample'){range(el,['Realists among conference respondents','Realists in hypothetical wider population'],[90,50],([x,y])=>`<p>Sample: ${x}%; population: ${y}%.</p><div class="bar" style="width:${x}%"></div><p></p><div class="bar" style="width:${y}%"></div><p>The difference is ${Math.abs(x-y)} percentage points. A selected sample can differ from its target even when large. This is a hypothetical comparison, not survey data.</p>`);return}
let text={causal:['Show possible confounding',`<div class="diagram"><div class="node">${esc(c)}</div><div class="arr">↙　↘</div><div class="nodes"><div class="node">${esc(a)}</div><div class="node">${esc(b)}</div></div></div><p>A common cause can generate association without a direct effect. Compare groups or interventions that address this alternative.</p>`],analogy:['Remove the relevant similarity',`<p>Source: ${esc(a)}. Target: ${esc(b)}. If the target lacks ${esc(c)}, the specific bridge supporting the comparison is undermined, though other reasons might remain.</p>`],abduction:['Introduce a competing explanation',`<p>${esc(a)} and ${esc(b)} both could explain ${esc(c)}. Seek evidence expected under one but not the other.</p>`],assumption:['Negate the proposed dependency',`<p>Grounds: ${esc(a)}. Denial: it is not the case that ${esc(b)}. This undermines the stated route; ${esc(c)}.</p>`],evidence:['Add a possible defeater',`<p>Hypothesis: ${esc(a)}. Observation: ${esc(b)}. New fact: ${esc(c)}. The observation may reflect pressure instead of fairness.</p>`],positions:['Compare commitments',`<p>${esc(a)}.</p><p>${esc(b)}.</p><p>Point at issue: ${esc(c)}. A denies it and B affirms it.</p>`]}[kind];el.innerHTML=`<p>${esc(a)} · ${esc(b)} · ${esc(c)}</p><button class="reveal" aria-expanded="false">${esc(text[0])}</button><div class="result" hidden>${text[1]}</div>`;$('.reveal',el).onclick=()=>{let r=$('.result',el);r.hidden=!r.hidden;$('.reveal',el).setAttribute('aria-expanded',String(!r.hidden))}}
function initDemos(article){
  $$('.demo:not([data-ready])',article).forEach(el=>{
    const d=JSON.parse(el.dataset.demo);
    if(['truth','conditional'].includes(d[0]))truth(el,d);
    else if(d[0]==='venn')venn(el,d);
    else if(d[0]==='argument')argument(el,d);
    else other(el,d);
    el.dataset.ready='true';
  });
}

const fontButton=$('#readingfont');function readingFont(v){root.dataset.readingFont=v;fontButton.textContent=v==='serif'?'Sans':'Serif';fontButton.setAttribute('aria-label',v==='serif'?'Use sans-serif font':'Use serif font');save('readingfont',v)}readingFont(get('readingfont','sans'));fontButton.onclick=()=>readingFont(root.dataset.readingFont==='serif'?'sans':'serif');
$$('.practice-reveal').forEach(b=>{b.setAttribute('aria-expanded','false');b.onclick=()=>{let f=$('.practice-feedback',b.parentElement);f.hidden=!f.hidden;b.setAttribute('aria-expanded',String(!f.hidden));b.textContent=f.hidden?'Reveal reasoning':'Hide reasoning';}});
const searchInput=$('#fullsearch');
const searchOutput=$('#searchresults');
const searchStatus=$('#searchstatus');
let searchIndex;
let searchRequest=0;

function originalSections() {
  return $$('.chapter section[id]').filter(section=>
    !['Guided exercise','An LSAT-style puzzle','Additional independent practice'].includes($('h2',section)?.textContent)
  ).map(section=>{
    const clone=section.cloneNode(true);
    $$('[data-practice],.section-check,details',clone).forEach(node=>node.remove());
    return {id:section.id,title:$('h1',section.closest('article')).textContent,
      section:$('h2',section)?.textContent||'',body:clone.textContent};
  });
}

async function expandedSections() {
  const [manifest,jd,foundation]=await Promise.all([
    load('content/index.json'),load('data/jd-next/chapters.json'),load('data/law-foundations/lessons.json'),
  ]);
  const extended=await Promise.all(manifest.map(async chapter=>{
    const content=await load('content/chapters/'+chapter.id.slice(2)+'.txt','text');
    return content.trim().split(/\n## /).slice(1).map(block=>{
      const [heading,...lines]=block.split('\n');
      return {id:chapter.id,title:chapter.title,section:heading,
        body:lines.filter(line=>!line.startsWith(':: ')).join(' ')};
    });
  }));
  const legal=jd.flatMap(chapter=>[
    {id:'jd-lesson/'+chapter.id,title:chapter.title,section:'Overview',body:chapter.paragraphs.join(' ')},
    ...(chapter.instruction?.sections||[]).map(section=>({
      id:'jd-lesson/'+chapter.id,title:chapter.title,section:section.title,body:section.paragraphs.join(' '),
    })),
  ]);
  const foundations=foundation.chapters.flatMap(chapter=>chapter.sections.map(section=>({
    id:'law-foundations/'+chapter.id,title:chapter.title,section:section.title,body:section.paragraphs.join(' '),
  })));
  return [...extended.flat(),...legal,...foundations];
}

searchInput.oninput=async()=>{
  const request=++searchRequest;
  const query=searchInput.value.trim().toLowerCase();
  searchOutput.replaceChildren();
  searchStatus.textContent=query?'Searching the textbook…':'';
  if(!query)return;
  let partial=false;
  searchIndex??=expandedSections().then(sections=>[...originalSections(),...sections]).catch(()=>{
    searchIndex=null;
    return null;
  });
  const loaded=await searchIndex;
  if(request!==searchRequest)return;
  const sections=loaded||originalSections();
  if(!loaded)partial=true;
  const hits=sections.filter(item=>(item.title+' '+item.section+' '+item.body).toLowerCase().includes(query));
  searchStatus.textContent=(hits.length?hits.length+' matching sections':'No matching sections')+
    (partial?' · Only the core chapters are available to search.':'');
  for(const item of hits.slice(0,60)){
    const row=document.createElement('div');
    row.className='search-row';
    const anchor=document.createElement('a');
    anchor.href='#'+item.id;
    anchor.textContent=item.title+' · '+item.section;
    const excerpt=document.createElement('p');
    const position=item.body.toLowerCase().indexOf(query);
    const start=Math.max(0,position-50);
    const end=Math.min(item.body.length,Math.max(0,position-50)+160);
    excerpt.textContent=(start?'…':'')+item.body.slice(start,end)+(end<item.body.length?'…':'');
    row.append(anchor,excerpt);
    searchOutput.append(row);
  }
};

const labProofs=[{"title":"Conditional chain","premises":["P → Q","Q → R","P"],"goal":"R","context":"P: a policy meets a stated condition; Q: it qualifies for review; R: it receives review. Treat the conditionals as stipulated.","hint":"First derive Q from lines 1 and 3. Then combine Q with line 2.","solution":[["Q","MP",[1,3]],["R","MP",[2,4]]]},{"title":"Working backward","premises":["L → T","T → J","¬J"],"goal":"¬L","context":"L: a claim is legally enforceable; T: it is recorded; J: it is available to a judge. These are hypothetical rules.","hint":"Use modus tollens twice, starting from the negated final consequent.","solution":[["¬T","MT",[2,3]],["¬L","MT",[1,4]]]},{"title":"Alternative explanations","premises":["P ∨ Q","¬P","Q → R"],"goal":"R","context":"P and Q are stipulated as exhaustive explanations, not necessarily mutually exclusive. Evidence rules out P.","hint":"Use disjunctive syllogism, then modus ponens.","solution":[["Q","DS",[1,2]],["R","MP",[3,4]]]},{"title":"Combining evidence","premises":["A ∧ B","B → C"],"goal":"A ∧ C","context":"A and B are established facts. B suffices for C.","hint":"Extract A and B separately; derive C; conjoin the results.","solution":[["A","ANDE",[1]],["B","ANDE",[1]],["C","MP",[2,4]],["A ∧ C","ANDI",[3,5]]]},{"title":"Prove a new conditional","premises":["P → Q","Q → R"],"goal":"P → R","context":"This exercise uses hypothetical syllogism as a derived rule. It does not require opening a temporary assumption.","hint":"Chain the two conditionals.","solution":[["P → R","HS",[1,2]]]},{"title":"Conditional proof with a temporary assumption","premises":["P → Q","Q → R"],"goal":"P → R","context":"Use a temporary assumption to demonstrate the conditional rather than hypothetical syllogism.","hint":"Assume P; derive Q and then R. Discharge P by citing the assumption and the final line.","solution":[["P","AS",[]],["Q","MP",[1,3]],["R","MP",[2,4]],["P → R","CP",[3,5]]]}],labCounterCases=[{"title":"Affirming the consequent","premises":"P → Q\nQ","conclusion":"P","hint":"Make Q true without making P true."},{"title":"Denying the antecedent","premises":"P → Q\n¬P","conclusion":"¬Q","hint":"P false and Q true is permitted by the conditional."},{"title":"A missing bridge","premises":"P → Q\nR → Q","conclusion":"P → R","hint":"To falsify the conclusion, set P true and R false; decide Q."},{"title":"An actual entailment","premises":"P ∨ Q\n¬P","conclusion":"Q","hint":"A countermodel would need P false and Q false, which would falsify the first premise."},{"title":"An inconsistent premise set","premises":"P\n¬P","conclusion":"Q","hint":"No valuation satisfies both premises. Classical entailment is vacuous here, not evidence that Q is actually true."}],labRuleLabels={"MP":"Modus ponens (→ elimination)","MT":"Modus tollens","HS":"Hypothetical syllogism","ANDI":"Conjunction introduction (∧I)","ANDE":"Conjunction elimination (∧E)","ORI":"Disjunction introduction (∨I)","DS":"Disjunctive syllogism","DN":"Double negation","AS":"Temporary assumption","CP":"Conditional proof"};
(function initLab(){
const by=id=>document.getElementById(id), tf=v=>v?"T":"F", set=(id,s)=>{by(id).textContent=s}, error=e=>e instanceof Error?e.message:String(e);
document.querySelectorAll("[data-lab-insert]").forEach(b=>b.onclick=()=>{let f=by(b.dataset.labTarget),a=f.selectionStart??f.value.length,z=f.selectionEnd??a;f.setRangeText(b.dataset.labInsert,a,z,"end");f.focus();f.dispatchEvent(new Event("input",{bubbles:true}))});
function tableFormula(){const out=by("lab-truth-output");out.replaceChildren();try{let a=logicParse(by("lab-formula").value),atoms=logicAtoms([a]),vals=logicRows(atoms),results=vals.map(v=>logicEval(a,v));let status=results.every(Boolean)?"Tautology — true under every valuation.":results.every(v=>!v)?"Contradiction — false under every valuation.":"Contingent — true under some valuations and false under others.";let table=document.createElement("div");table.className="lab-tablewrap";table.tabIndex=0;table.setAttribute("role","region");table.setAttribute("aria-label","Formula truth table");table.innerHTML='<table class="lab-table"><caption>'+esc(logicFormat(a))+'</caption><thead><tr>'+[...atoms,"Formula"].map(v=>'<th scope="col">'+esc(v)+'</th>').join("")+'</tr></thead><tbody>'+vals.map((v,i)=>'<tr>'+atoms.map(x=>'<td>'+tf(v[x])+'</td>').join("")+'<td class="'+(results[i]?"lab-true":"")+'">'+tf(results[i])+'</td></tr>').join("")+'</tbody></table>';let p=document.createElement("p");p.textContent=status;out.append(p,table)}catch(e){out.textContent=error(e)}}
by("lab-truth-run").onclick=tableFormula;by("lab-truth-example").onchange=()=>{by("lab-formula").value=by("lab-truth-example").value;tableFormula()};tableFormula();
let proofLines=[],activeProof;
function renderProof(){let box=by("lab-proof-lines");box.innerHTML='<p class="lab-goal"><strong>Goal:</strong> '+esc(activeProof.goal)+'</p>'+proofLines.map((x,i)=>'<div class="lab-line" style="border-inline-start:'+((x.scope||[]).length?"3px solid var(--accent)":"0")+';padding-inline-start:'+Math.min(3,(x.scope||[]).length)*.5+'em"><span>'+ (i+1)+'.</span><div><strong>'+esc(logicFormat(x.a))+'</strong><small>'+esc(x.why)+'</small></div></div>').join("");by("lab-proof-undo").disabled=proofLines.length===activeProof.premises.length}
function loadProof(){activeProof=labProofs[+by("lab-proof-example").value];proofLines=activeProof.premises.map(s=>({a:logicParse(s),why:"Premise",scope:[]}));set("lab-proof-context",activeProof.context);set("lab-proof-message","");by("lab-proof-formula").value="";by("lab-proof-refs").value="";set("lab-proof-hint",activeProof.hint);by("lab-proof-solution").textContent=activeProof.solution.map(([f,r,refs],i)=>(activeProof.premises.length+i+1)+". "+f+" — "+labRuleLabels[r]+", "+refs.join(", ")).join("\n");by("lab-proof-solution").style.whiteSpace="pre-line";by("lab-proof-hint").closest("details").open=false;by("lab-proof-solution").closest("details").open=false;renderProof()}
by("lab-proof-example").onchange=loadProof;by("lab-proof-reset").onclick=loadProof;by("lab-proof-undo").onclick=()=>{if(proofLines.length>activeProof.premises.length){proofLines.pop();renderProof();set("lab-proof-message","Last derived line removed.")}};
by("lab-proof-add").onclick=()=>{try{let r=by("lab-proof-rule").value,raw=by("lab-proof-refs").value.trim();if(raw&&!/^\d+(\s*,\s*\d+)*$/.test(raw))throw Error("Cite earlier line numbers separated by commas.");let nums=raw?raw.split(",").map(Number):[],line=proofStep(proofLines,by("lab-proof-formula").value,r,nums);proofLines.push(line);renderProof();set("lab-proof-message",!line.scope.length&&logicSame(line.a,logicParse(activeProof.goal))?"The goal has been derived from the premises using justified rules.":r==="AS"?"Temporary assumption opened.":r==="CP"?"Assumption discharged.":"This step follows by "+labRuleLabels[r]+".");by("lab-proof-formula").value="";by("lab-proof-refs").value=""}catch(e){set("lab-proof-message",error(e))}};loadProof();
let argument=null;
function showCounter(){if(!argument)return;let v=Object.fromEntries(argument.atoms.map(x=>[x,by("lab-val-"+x).checked]));let ps=argument.premises.map(a=>logicEval(a,v)),c=logicEval(argument.conclusion,v),is=ps.every(Boolean)&&!c;by("lab-counter-output").innerHTML=argument.premises.map((a,i)=>'<p>Premise '+(i+1)+': '+esc(logicFormat(a))+' — <strong>'+tf(ps[i])+'</strong></p>').join("")+'<p>Conclusion: '+esc(logicFormat(argument.conclusion))+' — <strong>'+tf(c)+'</strong></p><p class="lab-goal">'+(is?"Countermodel: all premises are true and the conclusion is false. This demonstrates invalidity.":ps.every(Boolean)?"The premises and conclusion are true here. This valuation is not a countermodel.":"At least one premise is false, so this valuation cannot refute validity.")+'</p>'}
function prepareCounter(){try{let lines=by("lab-premises").value.split("\n").map(x=>x.trim()).filter(Boolean);if(!lines.length||lines.length>8)throw Error("Enter between one and eight premises.");let ps=lines.map(logicParse),c=logicParse(by("lab-conclusion").value),atoms=logicAtoms([...ps,c]);argument={premises:ps,conclusion:c,atoms};by("lab-counter-controls").innerHTML='<div class="lab-assignment">'+atoms.map(x=>'<label><input type="checkbox" id="lab-val-'+x+'" checked> '+x+' is true</label>').join("")+'</div>';atoms.forEach(x=>by("lab-val-"+x).onchange=()=>{set("lab-counter-result","");showCounter()});set("lab-counter-result","");showCounter();return true}catch(e){argument=null;by("lab-counter-controls").replaceChildren();set("lab-counter-output",error(e));set("lab-counter-result","");return false}}
function loadCounter(){let e=labCounterCases[+by("lab-counter-example").value];by("lab-premises").value=e.premises;by("lab-conclusion").value=e.conclusion;set("lab-counter-hint",e.hint);by("lab-counter-hint").closest("details").open=false;prepareCounter()}
by("lab-counter-example").onchange=loadCounter;by("lab-counter-prepare").onclick=prepareCounter;for(const id of ["lab-premises","lab-conclusion"])by(id).oninput=()=>{argument=null;by("lab-counter-controls").replaceChildren();set("lab-counter-output","Argument edited. Prepare it to explore the new truth assignments.");set("lab-counter-result","")};
by("lab-counter-search").onclick=()=>{if(!argument&&!prepareCounter())return;let vals=logicRows(argument.atoms),models=vals.filter(v=>argument.premises.every(a=>logicEval(a,v))),v=models.find(v=>!logicEval(argument.conclusion,v));if(v){argument.atoms.forEach(x=>by("lab-val-"+x).checked=v[x]);showCounter();set("lab-counter-result","A countermodel was found and loaded: "+argument.atoms.map(x=>x+" = "+tf(v[x])).join(", ")+".")}else set("lab-counter-result",models.length?"No countermodel exists across all valuations. The argument is deductively valid in classical propositional logic.":"The premises have no joint model. The argument is vacuously valid in classical logic; this does not establish the conclusion’s actual truth.")};loadCounter()
})();
$$('.chapter .bookmark').forEach(bookmark=>{
  const button=document.createElement('button');
  button.className='print-exclude chapter-print';
  button.textContent='Print chapter';
  button.onclick=()=>{
    document.body.classList.add('print-one');
    window.print();
    document.body.classList.remove('print-one');
  };
  bookmark.after(button);
});
show();
}
